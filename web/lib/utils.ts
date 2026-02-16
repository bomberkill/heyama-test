import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Extract filename from Cloudinary URL
 * Example: https://res.cloudinary.com/.../upload/v123456/heyama-objects/abc123.pdf
 * Returns: abc123.pdf
 */
export function getFileNameFromUrl(url: string): string {
  try {
    // Get the last segment of the URL path
    const urlParts = url.split('/');
    const lastPart = urlParts[urlParts.length - 1];

    // Remove query parameters if any
    const fileName = lastPart.split('?')[0];

    // Decode URI component to handle special characters
    return decodeURIComponent(fileName);
  } catch (error) {
    console.error('Error extracting filename from URL:', error);
    return 'file';
  }
}

/**
 * Get a human-readable media type label
 */
export function getMediaTypeLabel(mediaType: string, mimeType: string): string {
  const typeMap: Record<string, string> = {
    image: 'Image',
    video: 'Video',
    audio: 'Audio',
    document: 'Document',
  };

  const label = typeMap[mediaType] || 'File';

  // Add file extension for documents
  if (mediaType === 'document' && mimeType) {
    const ext = mimeType.split('/')[1]?.toUpperCase();
    if (ext) {
      return `${ext} ${label}`;
    }
  }

  return label;
}
