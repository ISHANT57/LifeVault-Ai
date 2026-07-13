/**
 * Downscales and re-compresses a photo before upload. Phone cameras
 * routinely produce 8-12MB images at resolutions far beyond what OCR needs
 * — shrinking client-side cuts both the upload time and the payload sent
 * on to Gemini, without a meaningful accuracy cost (mediaResolution HIGH
 * tokenization caps out well below this size anyway).
 */
export async function compressImage(
  file: File,
  maxDimension = 1600,
  quality = 0.85,
): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob) return file;

    return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
      type: "image/jpeg",
    });
  } catch {
    // If compression fails for any reason (unsupported format, etc.),
    // fall back to the original file rather than blocking the scan.
    return file;
  }
}
