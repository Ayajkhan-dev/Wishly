// Draft survives route changes (create -> preview -> back) and page refresh (text fields only;
// photos are blobs, so they are kept in memory only).
const KEY = "wishly:draft:v2";

const blank = () => ({
  occasion: "birthday",
  receiverName: "",
  senderName: "",
  showNumber: true,
  age: 21,
  message: "",
  reasons: ["", "", "", ""],
  secret: "",
  theme: "midnight",
  unlockAt: "", // value of <input type="datetime-local"> (local time), "" = open right away
  receiverPhone: "", // only used to open the WhatsApp chat, never sent to the server
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object") {
      const d = { ...blank(), ...raw };
      d.reasons = Array.from({ length: 4 }, (_, i) => String(raw.reasons?.[i] ?? ""));
      return d;
    }
  } catch { /* ignore */ }
  return blank();
}

export const draft = {
  data: load(),
  // [{ blob, url }]  url is an object URL for previewing
  photos: [],
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* storage full / private mode */ }
  },
  reset() {
    this.data = blank();
    this.photos = [];
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  },
};

// Resize + compress to a crisp-but-light JPEG (max 1600px on the long edge).
export async function compressImage(file, max = 1600, quality = 0.86) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not read image"))), "image/jpeg", quality));
}
