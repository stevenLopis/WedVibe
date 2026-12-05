import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Ban,
  Check,
  CheckCheck,
  Flag,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Send,
  Smile,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiError } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { FALLBACK_AVATAR } from '../utils/constants';
import ReportModal from '../components/ReportModal';

const EMOJIS = ['🙏', '😊', '❤️', '✨', '🌸', '☕', '🎉', '💐', '👍', '🤝'];

export default function Messages() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialConvId = searchParams.get('conversation') || '';

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(initialConvId);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      const list = data.conversations || [];
      setConversations(list);
      if (!selectedId && list.length > 0) {
        setSelectedId(list[0]._id);
      }
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedConv = useMemo(
    () => conversations.find((c) => c._id === selectedId) || null,
    [conversations, selectedId]
  );

  // Load messages & join Socket.IO room when conversation changes
  useEffect(() => {
    if (!selectedId) return;
    setSearchParams({ conversation: selectedId }, { replace: true });
    setLoadingMsgs(true);

    api
      .get(`/messages/${selectedId}`)
      .then(({ data }) => {
        setMessages(data.messages || []);
        setConversations((prev) =>
          prev.map((c) => (c._id === selectedId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch((err) => {
        toast.error(getApiError(err));
        setMessages([]);
      })
      .finally(() => setLoadingMsgs(false));

    if (socket) {
      socket.emit('conversation:join', { conversationId: selectedId });
      socket.emit('messages:markRead', { conversationId: selectedId });
    }

    return () => {
      if (socket) {
        socket.emit('conversation:leave', { conversationId: selectedId });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, socket]);

  // Listen for real-time socket events
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = ({ message }) => {
      if (String(message.conversation) === String(selectedId)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
        if (String(message.sender) !== String(user?._id)) {
          socket.emit('messages:markRead', { conversationId: selectedId });
        }
      }
      setConversations((prev) =>
        prev.map((c) =>
          String(c._id) === String(message.conversation)
            ? {
                ...c,
                lastMessageText: message.text || 'Sent an image',
                lastMessageAt: message.createdAt,
                unreadCount:
                  String(c._id) === String(selectedId) ? 0 : (c.unreadCount || 0) + 1,
              }
            : c
        )
      );
    };

    const onMessagesRead = ({ conversationId, readerId }) => {
      if (String(conversationId) === String(selectedId) && String(readerId) !== String(user?._id)) {
        setMessages((prev) => prev.map((m) => ({ ...m, status: 'read' })));
      }
    };

    const onTypingStart = ({ conversationId, userId, fullName }) => {
      if (String(conversationId) === String(selectedId) && String(userId) !== String(user?._id)) {
        setTypingUser(fullName);
      }
    };

    const onTypingStop = ({ conversationId }) => {
      if (String(conversationId) === String(selectedId)) {
        setTypingUser(null);
      }
    };

    socket.on('message:new', onNewMessage);
    socket.on('messages:read', onMessagesRead);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('messages:read', onMessagesRead);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
    };
  }, [socket, selectedId, user?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleTyping = (val) => {
    setText(val);
    if (!socket || !selectedId) return;
    socket.emit('typing:start', { conversationId: selectedId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { conversationId: selectedId });
    }, 1200);
  };

  const sendTextOrImage = async ({ attachmentUrl = '' } = {}) => {
    const trimmed = text.trim();
    if (!selectedId || (!trimmed && !attachmentUrl)) return;

    setText('');
    setShowEmojis(false);
    if (socket) socket.emit('typing:stop', { conversationId: selectedId });

    if (socket && socket.connected) {
      socket.emit(
        'message:send',
        { conversationId: selectedId, text: trimmed, attachmentUrl },
        (ack) => {
          if (!ack?.ok) {
            toast.error(ack?.message || 'Failed to send message.');
          }
        }
      );
    } else {
      try {
        const { data } = await api.post('/messages', {
          conversationId: selectedId,
          text: trimmed,
          attachmentUrl,
        });
        setMessages((prev) => [...prev, data.message]);
      } catch (err) {
        toast.error(getApiError(err));
      }
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploadingImg(true);
    try {
      const { data } = await api.post('/messages/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await sendTextOrImage({ attachmentUrl: data.url });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleBlockPartner = async () => {
    if (!selectedConv?.partner?._id) return;
    try {
      await api.post(`/safety/block/${selectedConv.partner._id}`);
      toast.success('Member blocked and chat closed.');
      setSelectedId('');
      setMessages([]);
      loadConversations();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const partner = selectedConv?.partner;
  const partnerPresence = partner ? onlineUsers[partner._id] : null;
  const isPartnerOnline = partnerPresence ? partnerPresence.isOnline : partner?.isOnline;
  const lastSeen = partnerPresence?.lastSeen || partner?.lastSeen;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-charcoal">Private Messages</h1>
        <p className="text-xs text-charcoal-muted">
          End-to-end access controlled: only mutually matched partners can message each other.
        </p>
      </div>

      <div className="card-elegant grid h-[calc(100vh-14rem)] min-h-[520px] overflow-hidden md:grid-cols-12">
        {/* Left Panel: Conversations */}
        <div className="flex flex-col border-r border-blush-border/70 bg-white md:col-span-4">
          <div className="border-b border-blush-border/70 px-4 py-3">
            <h2 className="text-sm font-bold text-burgundy">Connected Matches</h2>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
            {loadingConvs ? (
              <p className="p-6 text-center text-xs text-charcoal-muted">Loading chats...</p>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-charcoal-muted">
                <Lock className="mx-auto h-7 w-7 text-burgundy/40" />
                <p className="mt-2 font-semibold text-charcoal">No unlocked conversations yet</p>
                <p className="mt-1">
                  Send or accept an interest request to unlock real-time private chat.
                </p>
                <Link to="/browse" className="btn-primary mt-4 text-xs">
                  Browse Matches
                </Link>
              </div>
            ) : (
              conversations.map((conv) => {
                const p = conv.partner;
                const photo = conv.partnerProfile?.primaryPhoto || p?.avatarUrl || FALLBACK_AVATAR;
                const active = conv._id === selectedId;
                const online = onlineUsers[p?._id]?.isOnline ?? p?.isOnline;
                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => setSelectedId(conv._id)}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition ${
                      active ? 'bg-blush' : 'hover:bg-blush/35'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={photo}
                        alt={p?.fullName}
                        className="h-11 w-11 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_AVATAR;
                        }}
                      />
                      {online && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-charcoal">{p?.fullName}</p>
                        <span className="shrink-0 text-[10px] text-stone-400">
                          {conv.lastMessageAt
                            ? new Date(conv.lastMessageAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-charcoal-muted">
                          {conv.lastMessageText || 'Say hello to start chatting'}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-burgundy px-1.5 text-[10px] font-bold text-white">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Active Chat */}
        <div className="flex flex-col bg-ivory-warm/70 md:col-span-8">
          {!selectedConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-charcoal-muted">
              <MessageCircle className="h-12 w-12 text-burgundy/35" />
              <p className="mt-3 font-display text-xl font-bold text-charcoal">
                Select a Match to Chat
              </p>
              <p className="mt-1 text-xs">
                Real-time Socket.IO messaging with read receipts and image sharing.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-blush-border/70 bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      selectedConv.partnerProfile?.primaryPhoto ||
                      partner?.avatarUrl ||
                      FALLBACK_AVATAR
                    }
                    alt={partner?.fullName}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <Link
                      to={`/profiles/${selectedConv.partnerProfile?._id || partner?._id}`}
                      className="text-sm font-bold text-charcoal hover:text-burgundy"
                    >
                      {partner?.fullName}
                    </Link>
                    <p className="text-[11px] text-charcoal-muted">
                      {typingUser
                        ? 'Typing...'
                        : isPartnerOnline
                          ? 'Online'
                          : lastSeen
                            ? `Last seen ${new Date(lastSeen).toLocaleString('en-IN', {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}`
                            : 'Offline'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setReportTarget({
                        reportedUserId: partner?._id,
                        reportedName: partner?.fullName,
                        targetType: 'profile',
                        conversationId: selectedId,
                      })
                    }
                    className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-charcoal-muted hover:bg-blush"
                    title="Report member"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleBlockPartner}
                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    title="Block member"
                  >
                    <Ban className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {loadingMsgs ? (
                  <p className="text-center text-xs text-charcoal-muted">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p className="py-10 text-center text-xs text-charcoal-muted">
                    You matched with {partner?.fullName}! Send a respectful greeting to begin.
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = String(msg.sender) === String(user?._id);
                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`group relative max-w-[78%] rounded-2xl px-4 py-2.5 shadow-sm ${
                            isMine
                              ? 'rounded-br-sm bg-burgundy text-white'
                              : 'rounded-bl-sm bg-white text-charcoal'
                          }`}
                        >
                          {msg.attachmentUrl && (
                            <img
                              src={msg.attachmentUrl}
                              alt="Attachment"
                              className="mb-2 max-h-60 rounded-xl object-cover"
                            />
                          )}
                          {msg.text && <p className="text-sm whitespace-pre-wrap">{msg.text}</p>}

                          <div
                            className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                              isMine ? 'text-blush-soft/80' : 'text-stone-400'
                            }`}
                          >
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMine &&
                              (msg.status === 'read' ? (
                                <CheckCheck className="h-3.5 w-3.5 text-champagne-light" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              ))}
                            {!isMine && (
                              <button
                                type="button"
                                onClick={() =>
                                  setReportTarget({
                                    reportedUserId: partner?._id,
                                    reportedName: partner?.fullName,
                                    targetType: 'message',
                                    messageId: msg._id,
                                    conversationId: selectedId,
                                  })
                                }
                                className="opacity-0 transition group-hover:opacity-100 text-rose-500"
                                title="Report message"
                              >
                                <Flag className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {typingUser && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-white px-4 py-2 text-xs italic text-charcoal-muted shadow-sm">
                      {typingUser} is typing...
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input Area */}
              <div className="relative border-t border-blush-border/70 bg-white p-3">
                {showEmojis && (
                  <div className="absolute bottom-16 left-4 flex gap-1.5 rounded-xl border border-blush-border bg-white p-2 shadow-card">
                    {EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setText((t) => t + em)}
                        className="rounded-lg p-1 text-lg hover:bg-blush"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendTextOrImage();
                  }}
                  className="flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setShowEmojis(!showEmojis)}
                    className="rounded-xl p-2 text-charcoal-muted hover:bg-blush hover:text-burgundy"
                    title="Emojis"
                  >
                    <Smile className="h-5 w-5" />
                  </button>

                  <label
                    className="cursor-pointer rounded-xl p-2 text-charcoal-muted hover:bg-blush hover:text-burgundy"
                    title="Attach Image"
                  >
                    <ImageIcon className={`h-5 w-5 ${uploadingImg ? 'animate-pulse' : ''}`} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploadingImg}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    value={text}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder="Type a message..."
                    className="input-field flex-1"
                  />

                  <button type="submit" className="btn-primary px-4 py-2.5">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        {...(reportTarget || {})}
      />
    </div>
  );
}
