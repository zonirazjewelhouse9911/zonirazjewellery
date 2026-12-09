const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const MEDIA_UPLOAD_URL = process.env.MEDIA_UPLOAD_URL || 'https://media.zoniraz.com/api/upload-asset';
const MEDIA_BASE_URL = process.env.MEDIA_BASE_URL || 'https://media.zoniraz.com';
const MEDIA_UPLOAD_SECRET = process.env.MEDIA_UPLOAD_SECRET || '64d763bd8c5e8fb4f96a99a33e48e0a84675e4205329fc2702e838468fdc38a2';

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Verifies that an uploaded asset on media.zoniraz.com is immediately readable
 * and non-empty before removing the local Hostinger copy.
 */
async function verifyRemoteMediaUrl(url) {
  const delays = [0, 400, 900];
  let lastError;

  for (const delay of delays) {
    if (delay > 0) await wait(delay);
    try {
      const headRes = await axios.head(url, { timeout: 5000 });
      const contentLength = headRes.headers?.['content-length'];
      const contentType = String(headRes.headers?.['content-type'] || '').toLowerCase();
      const hasValidSize = contentLength === undefined || Number(contentLength) > 0;
      const isValidMedia = !contentType || contentType.startsWith('image/') || contentType.startsWith('video/') || contentType.includes('octet-stream');

      if (headRes.status >= 200 && headRes.status < 300 && hasValidSize && isValidMedia) {
        return true;
      }
      lastError = new Error(`Verification failed (status=${headRes.status}, length=${contentLength}, type=${contentType})`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Uploaded file could not be verified on media server');
}

/**
 * Upload a file from Multer to the media VPS server.
 * Retries transient errors once and verifies remote availability before returning.
 * @param {Object} file - Multer file object (has .path, .filename, .originalname, .mimetype, etc.)
 * @param {string} subfolder - Target subfolder (e.g. 'zoniraz' or 'zoniraz/pendant_previews')
 * @returns {Promise<{ url: string, filename: string }>}
 */
async function uploadToMediaServer(file, subfolder = 'zoniraz') {
  const sendOnce = async () => {
    const formData = new FormData();
    formData.append('subfolder', subfolder);
    formData.append('filename', file.filename);

    if (file.path && fs.existsSync(file.path)) {
      const stats = fs.statSync(file.path);
      if (!stats.size) {
        throw new Error('Uploaded file is 0 bytes on disk');
      }
      formData.append('file', fs.createReadStream(file.path), {
        filename: file.filename,
        contentType: file.mimetype
      });
    } else if (file.buffer && file.buffer.length > 0) {
      formData.append('file', file.buffer, {
        filename: file.filename,
        contentType: file.mimetype
      });
    } else {
      throw new Error('File has no accessible non-empty path or buffer');
    }

    const response = await axios.post(MEDIA_UPLOAD_URL, formData, {
      headers: {
        ...formData.getHeaders(),
        'x-media-token': MEDIA_UPLOAD_SECRET
      },
      timeout: 30000,
      maxContentLength: 50 * 1024 * 1024,
      maxBodyLength: 50 * 1024 * 1024
    });

    if (response.data && response.data.success && response.data.data && response.data.data.length > 0) {
      return {
        url: response.data.data[0].url,
        filename: response.data.data[0].filename
      };
    }

    throw new Error(response.data?.error || 'Unknown response from media server');
  };

  try {
    let uploaded;
    try {
      uploaded = await sendOnce();
    } catch (firstErr) {
      await wait(800);
      uploaded = await sendOnce();
    }

    await verifyRemoteMediaUrl(uploaded.url);
    return uploaded;
  } catch (error) {
    const errMessage = error.response?.data?.error || error.message;
    console.error(`[MediaStorageService] Upload failed for ${file.filename}:`, errMessage);
    throw new Error(`Media server upload failed: ${errMessage}`);
  }
}

/**
 * Upload base64 image data directly to media VPS server.
 * @param {string} base64String - Base64 encoded image
 * @param {string} filename - Target filename
 * @param {string} subfolder - Target subfolder (e.g. 'zoniraz/uploads')
 * @returns {Promise<{ url: string, filename: string }>}
 */
async function uploadBase64ToMediaServer(base64String, filename, subfolder = 'zoniraz/uploads') {
  try {
    const base64Url = MEDIA_UPLOAD_URL.replace(/\/upload-asset$/, '/upload-base64');
    const response = await axios.post(base64Url, {
      imageBase64: base64String,
      filename,
      subfolder
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-media-token': MEDIA_UPLOAD_SECRET
      },
      timeout: 30000,
      maxContentLength: 50 * 1024 * 1024,
      maxBodyLength: 50 * 1024 * 1024
    });

    if (response.data && response.data.success) {
      return {
        url: response.data.url,
        filename: response.data.filename
      };
    }

    throw new Error(response.data?.error || 'Unknown response from media server');
  } catch (error) {
    const errMessage = error.response?.data?.error || error.message;
    console.error(`[MediaStorageService] Base64 upload failed for ${filename}:`, errMessage);
    throw new Error(`Media server base64 upload failed: ${errMessage}`);
  }
}

module.exports = {
  uploadToMediaServer,
  uploadBase64ToMediaServer,
  verifyRemoteMediaUrl,
  MEDIA_BASE_URL
};
