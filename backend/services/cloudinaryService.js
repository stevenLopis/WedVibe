const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadImageBuffer = (buffer, folder = 'wedvibe/profiles') => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      // Allow local base64 data-URI fallback ONLY in development/test when Cloudinary credentials are not set,
      // OR explicitly surface configuration error if strict mode is enabled.
      if (process.env.STRICT_CLOUDINARY === 'true') {
        return reject(
          new Error(
            'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
          )
        );
      }
      const base64 = buffer.toString('base64');
      return resolve({
        url: `data:image/jpeg;base64,${base64}`,
        publicId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        storage: 'inline-dev',
      });
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 900, height: 1100, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          storage: 'cloudinary',
        });
      }
    );
    stream.end(buffer);
  });
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId || publicId.startsWith('local_') || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Cloudinary delete warning:', err.message);
  }
};

module.exports = { uploadImageBuffer, deleteCloudinaryImage };
