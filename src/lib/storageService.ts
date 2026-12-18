import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

export function validateImageFile(file: File, kind: 'cover' | 'avatar'): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Only JPG, PNG, and WebP images are supported.';
  }
  const maxBytes = kind === 'cover' ? MAX_COVER_BYTES : MAX_AVATAR_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    return kind === 'cover'
      ? 'Book cover image must be under 5 MB.'
      : 'Avatar image must be under 2 MB.';
  }
  return null;
}

async function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  maxHeight: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing failed.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 240_000) {
          resolve(canvas.toDataURL('image/jpeg', 0.55));
        } else {
          resolve(dataUrl);
        }
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to read image file.'));
    };
    img.src = objectUrl;
  });
}

async function uploadWithTimeout(
  storagePath: string,
  file: File,
  timeoutMs = 8000
): Promise<string> {
  const storageRef = ref(storage, storagePath);
  const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type }).then(() =>
    getDownloadURL(storageRef)
  );
  const timeoutPromise = new Promise<never>((_, reject) => {
    window.setTimeout(() => reject(new Error('Storage upload timed out')), timeoutMs);
  });
  return Promise.race([uploadPromise, timeoutPromise]);
}

export async function uploadBookCoverImage(bookId: string, file: File): Promise<string> {
  const err = validateImageFile(file, 'cover');
  if (err) throw new Error(err);

  const safeId = bookId.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `books/${safeId}/${Date.now()}_${sanitizeFilename(file.name)}`;

  try {
    return await uploadWithTimeout(path, file);
  } catch {
    // Seamless fallback if Storage bucket is not yet initialized in Firebase Console
    return compressImageToDataUrl(file, 480, 720);
  }
}

export async function uploadUserAvatarImage(userId: string, file: File): Promise<string> {
  const err = validateImageFile(file, 'avatar');
  if (err) throw new Error(err);

  const safeId = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `avatars/${safeId}/${Date.now()}_${sanitizeFilename(file.name)}`;

  try {
    return await uploadWithTimeout(path, file);
  } catch {
    // Seamless fallback if Storage bucket is not yet initialized in Firebase Console
    return compressImageToDataUrl(file, 256, 256);
  }
}
