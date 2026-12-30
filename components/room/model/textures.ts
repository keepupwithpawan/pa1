import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** Everything in the room is drawn in code, so there are no image files to load. */
export function paint(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Repeatable randomness, so the room looks the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Teal laminate with streaky grain. */
export const tealWood = () =>
  paint(1024, 1024, (c) => {
    c.scale(0.5, 0.5);
    const w = 2048;
    const h = 2048;
    const rnd = seeded(7);
    c.fillStyle = "#1a7f7c";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(60,150,145,.10)" : "rgba(0,30,34,.13)";
      c.fillRect(rnd() * w - 320, rnd() * h, 240 + rnd() * 1200, 4 + rnd() * 8);
    }
    // Fine grain, for when the camera is close
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(90,180,172,.10)" : "rgba(0,24,28,.13)";
      c.fillRect(rnd() * w - 120, rnd() * h, 60 + rnd() * 420, 1 + rnd() * 1.4);
    }
  });

/** Off-white wardrobe laminate with a soft vertical ripple. */
export const whiteWood = () =>
  paint(1024, 1024, (c) => {
    c.scale(0.5, 0.5);
    const w = 2048;
    const h = 2048;
    const rnd = seeded(11);
    c.fillStyle = "#e8e4dc";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.12)" : "rgba(120,110,95,.06)";
      c.fillRect(rnd() * w, rnd() * h - 240, 4 + rnd() * 8, 160 + rnd() * 800);
    }
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.12)" : "rgba(110,98,80,.07)";
      c.fillRect(rnd() * w, rnd() * h - 120, 1 + rnd() * 1.2, 60 + rnd() * 420);
    }
  });

export const marble = () =>
  paint(1024, 512, (c, w, h) => {
    const rnd = seeded(23);
    c.fillStyle = "#dcd9d1";
    c.fillRect(0, 0, w, h);
    c.filter = "blur(18px)";
    for (let i = 0; i < 90; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(235,234,228,.5)" : "rgba(150,152,148,.14)";
      c.beginPath();
      c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 90, 10 + rnd() * 40, rnd() * 3, 0, 7);
      c.fill();
    }
    c.filter = "blur(1.5px)";
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = `rgba(120,132,126,${0.1 + rnd() * 0.22})`;
      c.lineWidth = 1 + rnd() * 2;
      let x = rnd() * w;
      let y = rnd() * h;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 8; j++) c.lineTo((x += rnd() * 70 - 20), (y += rnd() * 60 - 30));
      c.stroke();
    }
  });

/** Dark green panelling with fine horizontal grooves, 32 to the tile. */
export const fluted = () => {
  const t = paint(64, 2048, (c, w, h) => {
    c.scale(1, 4);
    h /= 4;
    for (let y = 0; y < h; y += 16) {
      const g = c.createLinearGradient(0, y, 0, y + 16);
      g.addColorStop(0, "#3c4f49");
      g.addColorStop(0.25, "#63796f");
      g.addColorStop(0.75, "#5a7067");
      g.addColorStop(1, "#33443f");
      c.fillStyle = g;
      c.fillRect(0, y, w, 16);
    }
  });
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
};

export const floorTile = () => {
  const t = paint(512, 512, (c, w, h) => {
    const rnd = seeded(5);
    c.fillStyle = "#cdbfa6";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(255,245,225,.08)" : "rgba(90,70,45,.06)";
      c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1 + rnd() * 3);
    }
    c.strokeStyle = "rgba(90,75,55,.4)";
    c.lineWidth = 2;
    c.strokeRect(0, 0, w, h);
  });
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
};

/** The maroon rug: striped borders, corner fans and a big oval medallion. */
export const rug = () =>
  paint(1024, 1900, (c, w, h) => {
    const [maroon, navy, cream, tan, red] = ["#5d0f1e", "#141427", "#e0cfb2", "#a98a62", "#8e1c30"];
    const cx = w / 2;
    const cy = h / 2;
    const dot = (x: number, y: number, r: number, color: string) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    };
    const oval = (rx: number, ry: number, fill?: string, stroke?: string, line = 4) => {
      c.beginPath();
      c.ellipse(cx, cy, rx, ry, 0, 0, 7);
      if (fill) (c.fillStyle = fill), c.fill();
      if (stroke) (c.strokeStyle = stroke), (c.lineWidth = line), c.stroke();
    };
    const band = (inset: number, size: number, base: string, a: string, b: string) => {
      c.fillStyle = base;
      c.fillRect(inset, inset, w - 2 * inset, h - 2 * inset);
      const mid = inset + size / 2;
      const flower = (x: number, y: number, i: number) => {
        for (let k = 0; k < 6; k++)
          dot(x + Math.cos(k * 1.047) * size * 0.2, y + Math.sin(k * 1.047) * size * 0.2, size * 0.12, i % 2 ? a : b);
        dot(x, y, size * 0.1, base);
      };
      const nx = Math.round((w - 2 * mid) / (size * 0.95));
      const ny = Math.round((h - 2 * mid) / (size * 0.95));
      for (let i = 0; i <= nx; i++) {
        const x = mid + ((w - 2 * mid) * i) / nx;
        flower(x, mid, i);
        flower(x, h - mid, i);
      }
      for (let i = 1; i < ny; i++) {
        const y = mid + ((h - 2 * mid) * i) / ny;
        flower(mid, y, i);
        flower(w - mid, y, i);
      }
      c.strokeStyle = cream;
      c.lineWidth = 4;
      c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
    };

    c.fillStyle = maroon;
    c.fillRect(0, 0, w, h);
    band(16, 34, navy, cream, tan);
    band(50, 78, maroon, cream, tan);
    band(128, 34, navy, red, cream);

    // Field: a fine diamond lattice.
    c.save();
    c.beginPath();
    c.rect(162, 162, w - 324, h - 324);
    c.fillStyle = maroon;
    c.fill();
    c.stroke();
    c.clip();
    for (let y = 162, row = 0; y < h - 150; y += 24, row++)
      for (let x = 162 + (row % 2) * 20; x < w - 150; x += 40) dot(x, y, 4.5, row % 3 ? red : tan);

    // Corner fans.
    for (const [x, y] of [[162, 162], [w - 162, 162], [162, h - 162], [w - 162, h - 162]]) {
      [230, 205, 150, 95, 45].forEach((r, i) => {
        dot(x, y, r, [cream, navy, maroon, navy, tan][i]);
      });
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * Math.PI * 2;
        dot(x + Math.cos(a) * 178, y + Math.sin(a) * 178, 13, k % 2 ? cream : tan);
        dot(x + Math.cos(a) * 122, y + Math.sin(a) * 122, 9, cream);
      }
    }
    c.restore();

    // Medallion.
    oval(322, 560, navy, cream, 7);
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * Math.PI * 2;
      const x = cx + Math.cos(a) * 280;
      const y = cy + Math.sin(a) * 512;
      dot(x, y, 29, k % 2 ? tan : cream);
      dot(x, y, 18, maroon);
      dot(x, y, 8, cream);
    }
    oval(236, 462, navy, cream, 6);
    // Scalloped star.
    c.beginPath();
    for (let k = 0; k <= 160; k++) {
      const a = (k / 160) * Math.PI * 2;
      const r = 0.8 + 0.18 * Math.abs(Math.cos(a * 4));
      c.lineTo(cx + Math.cos(a) * 226 * r, cy + Math.sin(a) * 448 * r);
    }
    c.fillStyle = maroon;
    c.fill();
    c.strokeStyle = tan;
    c.lineWidth = 6;
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      for (const [r, s, color] of [[0.62, 15, tan], [0.76, 8, cream], [0.5, 7, red]] as const)
        dot(cx + Math.cos(a) * 226 * r, cy + Math.sin(a) * 448 * r, s, color);
    }
    [118, 106, 82, 56, 44, 20].forEach((r, i) =>
      dot(cx, cy, r, [cream, navy, tan, cream, navy, cream][i]),
    );
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      dot(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94, 7, cream);
      dot(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, 3, cream);
    }

    // Woven noise.
    const rnd = seeded(3);
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(255,240,220,.05)" : "rgba(0,0,0,.09)";
      c.fillRect(rnd() * w, rnd() * h, 2, 5);
    }
  });

/** Chunky maroon knit with a pair of darker stripes. */
export const knit = () =>
  paint(512, 512, (c, w, h) => {
    c.fillStyle = "#8a1a2f";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#5e0f20";
    c.fillRect(0, h * 0.8, w, 22);
    c.fillRect(0, h * 0.87, w, 22);
    c.lineWidth = 2;
    for (let y = 0; y < h; y += 8)
      for (let x = 0; x < w; x += 10) {
        c.strokeStyle = (x + y) % 3 ? "rgba(255,170,170,.13)" : "rgba(20,0,4,.35)";
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 5, y + 6);
        c.lineTo(x + 10, y);
        c.stroke();
      }
  });

/** The framed picture hanging on the side of the cabinet. */
export const picture: Draw = (c, w, h) => {
    c.fillStyle = "#8a4a1d";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d08a34";
    c.fillRect(14, 14, w - 28, h - 28);
    c.fillStyle = "#1d3a2c";
    c.beginPath();
    c.moveTo(36, h - 60);
    c.lineTo(36, 170);
    c.quadraticCurveTo(36, 60, w / 2, 40);
    c.quadraticCurveTo(w - 36, 60, w - 36, 170);
    c.lineTo(w - 36, h - 60);
    c.fill();
    const rnd = seeded(17);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = ["#4f8a4a", "#7fae5a", "#e9d9a8", "#c45a3a"][i % 4];
      c.beginPath();
      c.ellipse(50 + rnd() * 156, 110 + rnd() * 210, 5 + rnd() * 9, 3 + rnd() * 4, rnd() * 3, 0, 7);
      c.fill();
    }
    c.fillStyle = "#f3ead6";
    c.beginPath();
    c.ellipse(w / 2, 235, 26, 52, 0.25, 0, 7);
    c.fill();
  };
