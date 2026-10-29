import sharp from "sharp";
export async function validateImage(bytes: Buffer, contentType: string) {
  const mime =
    bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      ? "image/jpeg"
      : bytes
            .subarray(0, 8)
            .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        ? "image/png"
        : bytes.toString("ascii", 0, 4) === "RIFF" &&
            bytes.toString("ascii", 8, 12) === "WEBP"
          ? "image/webp"
          : "";
  if (!mime || mime !== contentType)
    throw Error("Only valid JPEG, PNG and WebP images are allowed");
  try {
    const decoded = await sharp(bytes, {
      limitInputPixels: 20000000,
      failOn: "warning",
    })
      .rotate()
      .toBuffer();
    if (decoded.length > 4 * 1024 * 1024) throw Error();
    return { mime, bytes: decoded };
  } catch {
    throw Error(
      "Image could not be decoded. Choose a valid image under 4 MB and 20 megapixels.",
    );
  }
}
