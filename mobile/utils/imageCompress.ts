// Shrink photos before upload so weak networks can send them quickly.
import { Image } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';

const MAX_PHOTO_SIDE = 1024;
const PHOTO_QUALITY = 0.65;
const CLEANED_QUALITY = 0.75;

function getImageSize(uri: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    try {
      Image.getSize(
        uri,
        (width, height) => resolve({ width, height }),
        () => resolve(null),
      );
    } catch {
      resolve(null);
    }
  });
}

// Resize the longest side to maxSide (when larger) and save as JPEG base64.
async function resizeToJpegBase64(uri: string, quality: number): Promise<string | null> {
  try {
    const size = await getImageSize(uri);
    const actions: ImageManipulator.Action[] = [];
    if (size && Math.max(size.width, size.height) > MAX_PHOTO_SIDE) {
      actions.push(
        size.width >= size.height
          ? { resize: { width: MAX_PHOTO_SIDE } }
          : { resize: { height: MAX_PHOTO_SIDE } },
      );
    }
    const result = await ImageManipulator.manipulateAsync(uri, actions, {
      compress: quality,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    });
    return result.base64 || null;
  } catch (error) {
    console.log('Photo compress failed', error);
    return null;
  }
}

// Return a small JPEG base64 for the photo. Falls back to the given bytes.
export async function compressPhotoBase64(uri?: string, fallbackBase64 = ''): Promise<string> {
  if (!uri) return fallbackBase64;
  const compressed = await resizeToJpegBase64(uri, PHOTO_QUALITY);
  return compressed || fallbackBase64;
}

// Compress a data URL (for example the cleaned photo) and return a small JPEG data URL.
export async function compressDataUrl(dataUrl: string): Promise<string> {
  const compressed = await resizeToJpegBase64(dataUrl, CLEANED_QUALITY);
  return compressed ? `data:image/jpeg;base64,${compressed}` : dataUrl;
}
