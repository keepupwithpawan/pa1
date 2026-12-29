// Every dock icon is redrawn to these proportions, so logos of any shape look
// about the same size next to each other.
const SIZE = 512;
const MAX_WIDTH = 0.8;
const MAX_HEIGHT = 0.62;
/** Pixels fainter than this count as empty space around the logo. */
const VISIBLE = 20;

/** Trims the empty space around a logo and centres it on a square, transparent canvas. */
export async function fitIcon(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // An SVG may not say how large it is.
    const width = image.naturalWidth || SIZE;
    const height = image.naturalHeight || SIZE;
    // Work on a large copy, so a small SVG stays sharp.
    const zoom = (SIZE * 2) / Math.max(width, height);
    const source = draw(Math.round(width * zoom), Math.round(height * zoom), (context, w, h) =>
      context.drawImage(image, 0, 0, w, h),
    );
    const { x, y, w, h } = visibleArea(source);
    const scale = Math.min((SIZE * MAX_WIDTH) / w, (SIZE * MAX_HEIGHT) / h);
    const icon = draw(SIZE, SIZE, (context) =>
      context.drawImage(source, x, y, w, h, (SIZE - w * scale) / 2, (SIZE - h * scale) / 2, w * scale, h * scale),
    );
    const blob = await new Promise<Blob | null>((resolve) => icon.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Couldn’t resize the icon. Try another image.");
    return new File([blob], file.name, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function draw(width: number, height: number, paint: (context: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  paint(context, width, height);
  return canvas;
}

function visibleArea(canvas: HTMLCanvasElement) {
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] <= VISIBLE) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) throw new Error("That image is empty. Try another one.");
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}
