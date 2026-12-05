import { createRequire } from 'module';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const require = createRequire(import.meta.url);

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'wedvibe-test-secret-key-do-not-use-in-prod';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_123456';

const http = require('http');
const crypto = require('crypto');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { io: ioClient } = require('socket.io-client');

const app = require('../app');
const { initSocketIO } = require('../sockets');
const User = require('../models/User');
const MatrimonyProfile = require('../models/MatrimonyProfile');
const Payment = require('../models/Payment');
const { buildDemoProfiles, removeRamProfile } = require('../seed/seedProfiles');

let mongod;
let httpServer;
let baseUrl;

describe('WedVibe Full-Stack Backend & Real-Time Chat Integration Suite', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri, { dbName: 'wedvibe' });

    httpServer = http.createServer(app);
    initSocketIO(httpServer);
    await new Promise((resolve) => httpServer.listen(0, resolve));
    const { port } = httpServer.address();
    baseUrl = `http://localhost:${port}`;
  }, 60000);

  afterAll(async () => {
    if (httpServer) {
      httpServer.closeAllConnections?.();
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  }, 60000);

  it('validates registration fields, rejects duplicate accounts, hashes passwords, verifies login, and allows CORS', async () => {
    expect(mongoose.connection.name).toBe('wedvibe');

    // Verify CORS headers for localhost:5173
    const corsRes = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');
    expect(corsRes.status).toBe(204);
    expect(corsRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    // Weak password rejected
    const badRes = await request(app).post('/api/auth/register').send({
      fullName: 'Test User',
      email: 'bad@example.com',
      mobile: '9876543210',
      password: '123',
      confirmPassword: '123',
    });
    expect(badRes.status).toBe(400);

    // Valid registration using standard fields
    const res1 = await request(app).post('/api/auth/register').send({
      fullName: 'Karthik Hegde',
      email: 'karthik@example.com',
      mobile: '9876543210',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    expect(res1.status).toBe(201);
    expect(res1.body.token).toBeTruthy();

    const dbUser = await User.findOne({ email: 'karthik@example.com' }).select('+passwordHash');
    expect(dbUser.passwordHash).toBeTruthy();
    expect(dbUser.passwordHash).not.toBe('Password123!');
    expect(res1.body.user.passwordHash).toBeUndefined();

    // Duplicate email rejected
    const dupRes = await request(app).post('/api/auth/register').send({
      fullName: 'Karthik Duplicate',
      email: 'karthik@example.com',
      mobile: '9876543211',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    expect(dupRes.status).toBe(409);

    // Wrong password rejected
    const wrongPwdRes = await request(app).post('/api/auth/login').send({
      email: 'karthik@example.com',
      password: 'WrongPassword!',
    });
    expect(wrongPwdRes.status).toBe(401);

    // Valid login succeeds and directs to /dashboard
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'karthik@example.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.body.redirectTo).toBe('/dashboard');
  });

  it('completes Scenarios 1, 2, 3 & 4 end-to-end (Register -> Profile -> Interest -> Accept -> Mutual Match -> Real-time Socket.IO Chat -> Unauthorized User C Denied)', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      fullName: 'Rohan Deshpande',
      email: 'usera@example.com',
      mobile: '9880011223',
      password: 'UserAPass!123',
      confirmPassword: 'UserAPass!123',
      gender: 'Male',
      dateOfBirth: '1994-06-15',
      accountType: 'Self',
    });
    expect(regA.status).toBe(201);
    const tokenA = regA.body.token;
    const userAId = regA.body.user._id;

    const profA = await request(app)
      .post('/api/profiles')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        basicInfo: {
          profileCreatedBy: 'Self',
          gender: 'Male',
          dateOfBirth: '1994-06-15',
          heightCm: 178,
          maritalStatus: 'Never Married',
        },
        religionInfo: { religion: 'Hindu', caste: 'Brahmin', motherTongue: 'Kannada' },
        careerInfo: {
          highestQualification: 'M.Tech',
          occupation: 'Architect',
          annualIncomeLakhs: 24,
        },
        locationInfo: { state: 'Karnataka', city: 'Bengaluru' },
        lifestyleInfo: { diet: 'Vegetarian', aboutMe: 'Grounded architect from Bengaluru.' },
        markCompleted: true,
      });
    expect(profA.status).toBe(200);
    expect(profA.body.profileCompleted).toBe(true);

    const regB = await request(app).post('/api/auth/register').send({
      fullName: 'Ananya Kulkarni',
      email: 'userb@example.com',
      mobile: '9880044556',
      password: 'UserBPass!123',
      confirmPassword: 'UserBPass!123',
      gender: 'Female',
      dateOfBirth: '1997-08-22',
      accountType: 'Self',
    });
    expect(regB.status).toBe(201);
    const tokenB = regB.body.token;
    const userBId = regB.body.user._id;

    await request(app)
      .post('/api/profiles')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        basicInfo: {
          profileCreatedBy: 'Self',
          gender: 'Female',
          dateOfBirth: '1997-08-22',
          heightCm: 164,
          maritalStatus: 'Never Married',
        },
        religionInfo: { religion: 'Hindu', caste: 'Brahmin', motherTongue: 'Kannada' },
        careerInfo: {
          highestQualification: 'MBA',
          occupation: 'Product Manager',
          annualIncomeLakhs: 20,
        },
        locationInfo: { state: 'Karnataka', city: 'Sirsi' },
        lifestyleInfo: { diet: 'Vegetarian', aboutMe: 'Love Malnad rains and music.' },
        markCompleted: true,
      });

    const browseRes = await request(app)
      .get('/api/profiles?city=Sirsi')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(browseRes.status).toBe(200);
    expect(browseRes.body.profiles.some((p) => String(p.user._id) === String(userBId))).toBe(true);
    expect(browseRes.body.profiles.some((p) => String(p.user._id) === String(userAId))).toBe(false);

    const slRes = await request(app)
      .post(`/api/shortlist/${userBId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(slRes.status).toBe(201);

    const imgUploadRes = await request(app)
      .post('/api/profiles/photos')
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('photos', Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'avatar.jpg');
    expect(imgUploadRes.status).toBe(200);
    expect(imgUploadRes.body.photos.length).toBe(1);

    // Scenario 1: User A sends interest to User B
    const sendIntRes = await request(app)
      .post(`/api/interests/${userBId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(sendIntRes.status).toBe(201);
    const interestId = sendIntRes.body.interest._id;

    // Duplicate interest blocked
    const dupIntRes = await request(app)
      .post(`/api/interests/${userBId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(dupIntRes.status).toBe(409);

    // Scenario 2: User B receives notification & accepts interest
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.notifications.some((n) => n.type === 'interest_received')).toBe(true);

    const acceptRes = await request(app)
      .put(`/api/interests/${interestId}/accept`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(acceptRes.status).toBe(200);
    const conversationId = acceptRes.body.conversation._id;
    expect(conversationId).toBeTruthy();

    // Scenario 3: Both see mutual match & communicate in real time via Socket.IO
    const matchesA = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(matchesA.body.matches.length).toBe(1);

    const socketA = ioClient(baseUrl, { auth: { token: tokenA }, transports: ['websocket'] });
    const socketB = ioClient(baseUrl, { auth: { token: tokenB }, transports: ['websocket'] });

    await Promise.all([
      new Promise((res) => socketA.on('connect', res)),
      new Promise((res) => socketB.on('connect', res)),
    ]);

    await new Promise((res) => socketA.emit('conversation:join', { conversationId }, res));
    await new Promise((res) => socketB.emit('conversation:join', { conversationId }, res));

    const bReceivedPromise = new Promise((resolve) => {
      socketB.on('message:new', ({ message }) => {
        if (message.text === 'Namaskara Ananya!') resolve(message);
      });
    });

    socketA.emit('message:send', { conversationId, text: 'Namaskara Ananya!' });
    const msgFromA = await bReceivedPromise;
    expect(msgFromA.text).toBe('Namaskara Ananya!');

    const aReceivedReplyPromise = new Promise((resolve) => {
      socketA.on('message:new', ({ message }) => {
        if (message.text === 'Namaskara Rohan!') resolve(message);
      });
    });

    socketB.emit('message:send', { conversationId, text: 'Namaskara Rohan!' });
    const msgFromB = await aReceivedReplyPromise;
    expect(msgFromB.text).toBe('Namaskara Rohan!');

    const historyRes = await request(app)
      .get(`/api/messages/${conversationId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.messages.length).toBe(2);

    // Scenario 4: User C tries to access User A & User B's conversation -> DENIED
    const regC = await request(app).post('/api/auth/register').send({
      fullName: 'Intruder User C',
      email: 'userc@example.com',
      mobile: '9998887776',
      password: 'UserCPass!123',
      confirmPassword: 'UserCPass!123',
      gender: 'Male',
      dateOfBirth: '1993-01-10',
    });
    const tokenC = regC.body.token;

    const hijackRest = await request(app)
      .get(`/api/messages/${conversationId}`)
      .set('Authorization', `Bearer ${tokenC}`);
    expect(hijackRest.status).toBe(403);

    const hijackPost = await request(app)
      .post('/api/messages')
      .set('Authorization', `Bearer ${tokenC}`)
      .send({ conversationId, text: 'Sneaking in' });
    expect(hijackPost.status).toBe(403);

    const socketC = ioClient(baseUrl, { auth: { token: tokenC }, transports: ['websocket'] });
    await new Promise((res) => socketC.on('connect', res));
    const socketJoinAck = await new Promise((res) =>
      socketC.emit('conversation:join', { conversationId }, res)
    );
    expect(socketJoinAck.ok).toBe(false);

    socketA.disconnect();
    socketB.disconnect();
    socketC.disconnect();
  }, 60000);

  it('enforces admin role authorization and verifies Razorpay HMAC payment signatures', async () => {
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'usera@example.com',
      password: 'UserAPass!123',
    });
    const userToken = userLogin.body.token;

    const forbiddenAdmin = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbiddenAdmin.status).toBe(403);

    const adminHash = await bcrypt.hash('StrongAdminPass!99', 10);
    await User.create({
      fullName: 'Admin Tester',
      email: 'admin.test@wedvibe.com',
      passwordHash: adminHash,
      role: 'admin',
      isEmailVerified: true,
    });

    const adminLogin = await request(app).post('/api/admin/login').send({
      email: 'admin.test@wedvibe.com',
      password: 'StrongAdminPass!99',
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.token;

    const adminStats = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminStats.status).toBe(200);
    expect(adminStats.body.stats.totalMatches).toBeGreaterThanOrEqual(1);

    const orderId = 'order_test_999';
    const paymentId = 'pay_test_888';
    await Payment.create({
      user: userLogin.body.user._id,
      plan: 'gold',
      amountINR: 2499,
      razorpayOrderId: orderId,
      status: 'created',
    });

    const badVerify = await request(app)
      .post('/api/memberships/verify-payment')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: 'tampered_signature',
      });
    expect(badVerify.status).toBe(400);

    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const goodVerify = await request(app)
      .post('/api/memberships/verify-payment')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: validSig,
      });
    expect(goodVerify.status).toBe(200);
    expect(goodVerify.body.membership.plan).toBe('gold');
  });

  it('generates 25 groom and 25 bride Karnataka demo profiles with isDemo: true and removes Ram profile safely', async () => {
    const demoProfiles = await buildDemoProfiles();
    expect(demoProfiles.length).toBe(50);
    const brides = demoProfiles.filter((d) => d.profile.basicInfo.gender === 'Female');
    const grooms = demoProfiles.filter((d) => d.profile.basicInfo.gender === 'Male');
    expect(brides.length).toBe(25);
    expect(grooms.length).toBe(25);
    expect(demoProfiles.every((d) => d.profile.isDemo === true && d.profile.isDemoProfile === true)).toBe(true);
    expect(demoProfiles.every((d) => d.profile.verificationStatus !== 'verified')).toBe(true);
    expect(demoProfiles.some((d) => /^ram$/i.test(d.profile.fullName))).toBe(false);
    expect(
      demoProfiles.some((d) => d.profile.locationInfo.city === 'Sirsi') &&
        demoProfiles.some((d) => d.profile.locationInfo.city === 'Hubballi') &&
        demoProfiles.some((d) => d.profile.locationInfo.city === 'Bengaluru')
    ).toBe(true);

    // Verify removeRamProfile removes Ram without deleting genuine registered users
    const ramUser = await User.create({
      fullName: 'Ram',
      email: 'ram.demo@demo.wedvibe.local',
      passwordHash: 'hashed',
      isDemo: true,
      isDemoAccount: true,
    });
    await MatrimonyProfile.create({
      user: ramUser._id,
      fullName: 'Ram',
      basicInfo: { gender: 'Male', dateOfBirth: new Date('1995-01-01'), age: 31 },
      isDemo: true,
      isDemoProfile: true,
    });

    const removed = await removeRamProfile();
    expect(removed).toBe(1);
    expect(await MatrimonyProfile.findOne({ fullName: /^ram$/i })).toBeNull();
    expect(await User.findOne({ email: 'usera@example.com' })).not.toBeNull();
  });

  it('enforces gender-based default matching and excludes own profile', async () => {
    const loginA = await request(app).post('/api/auth/login').send({
      email: 'usera@example.com',
      password: 'UserAPass!123',
    });
    const tokenA = loginA.body.token;
    const userAId = loginA.body.user._id;

    // Male User A defaults to Female profiles on /api/profiles and /api/profiles/recommended
    const browseA = await request(app)
      .get('/api/profiles')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(browseA.status).toBe(200);
    expect(browseA.body.appliedGender).toBe('Female');
    expect(browseA.body.profiles.every((p) => p.basicInfo.gender === 'Female')).toBe(true);
    expect(browseA.body.profiles.some((p) => String(p.user._id) === String(userAId))).toBe(false);

    const recA = await request(app)
      .get('/api/profiles/recommended')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(recA.status).toBe(200);
    expect(recA.body.preferredGender).toBe('Female');
    expect(recA.body.bestMatches.every((p) => p.basicInfo.gender === 'Female')).toBe(true);
  });
});
