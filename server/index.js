// Moments server: create + fetch surprises, store photos.
// Storage: MongoDB if MONGODB_URI is set, otherwise a local JSON file (good for dev).
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const { customAlphabet } = require("nanoid");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const newId = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 8);
const newToken = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 20);

// keep in sync with client/src/lib/config.js
const OCCASION_IDS = ["birthday", "anniversary", "congrats", "farewell", "diwali", "eid", "valentine", "justbecause"];
const THEME_IDS = ["midnight", "rose", "sunrise", "pastel", "neon", "royal", "retro", "kawaii", "romantic"];
const MAX_PHOTOS = 6;

// ---------- storage layer ----------
let store;
async function initStore() {
  if (process.env.MONGODB_URI) {
    const { MongoClient } = require("mongodb");
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "moments");
    const col = db.collection("surprises");
    const photos = db.collection("photos"); // photo bytes live in Mongo, so they survive Render restarts/redeploys
    await col.createIndex({ id: 1 }, { unique: true });
    await photos.createIndex({ name: 1 }, { unique: true });
    store = {
      kind: "mongodb",
      insert: (doc) => col.insertOne(doc),
      find: (id) => col.findOne({ id }, { projection: { _id: 0 } }),
      bumpViews: (id) => col.updateOne({ id }, { $inc: { views: 1 } }),
      remove: (id) => col.deleteOne({ id }),
      savePhoto: (name, data) => photos.insertOne({ name, data, createdAt: new Date() }),
      getPhoto: (name) => photos.findOne({ name }, { projection: { _id: 0 }, promoteBuffers: true }),
      removePhoto: (name) => photos.deleteOne({ name }),
    };
  } else {
    if (process.env.RENDER || process.env.NODE_ENV === "production") {
      console.warn("[warn] MONGODB_URI is not set: surprises and photos are stored on local disk and will be LOST on redeploy/restart.");
    }
    const file = path.join(DATA_DIR, "surprises.json");
    const read = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {});
    const write = (d) => fs.writeFileSync(file, JSON.stringify(d, null, 2));
    store = {
      kind: "json-file",
      insert: async (doc) => { const d = read(); d[doc.id] = doc; write(d); },
      find: async (id) => read()[id] || null,
      bumpViews: async (id) => { const d = read(); if (d[id]) { d[id].views = (d[id].views || 0) + 1; write(d); } },
      remove: async (id) => { const d = read(); delete d[id]; write(d); },
    };
  }
}

// ---------- helpers ----------
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const cleanBlock = (s, max) => String(s ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").replace(/\r/g, "").trim().slice(0, max);

const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.get("/uploads/:name", async (req, res, next) => {
  try {
    if (!store?.getPhoto || !/^[\w.-]+\.jpg$/.test(req.params.name)) return next();
    const d = await store.getPhoto(req.params.name);
    if (!d) return next();
    const raw = d.data;
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw.buffer.subarray(0, raw.position ?? raw.buffer.length));
    res.set({ "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=2592000, immutable" }).send(buf);
  } catch (e) {
    next(e);
  }
});
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true }));

const createLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: "Too many surprises created. Try again in a bit." } });

// Photos: each file max 6MB, image types only. Client already compresses to ~1600px JPEG.
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${newId()}.jpg`),
  }),
  limits: { fileSize: 6 * 1024 * 1024, files: MAX_PHOTOS },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
    const e = new Error("bad type");
    e.publicMessage = "Only JPG, PNG or WebP photos are allowed.";
    cb(e);
  },
});

// ---------- routes ----------
const removeFiles = (urls) =>
  (urls || []).forEach((u) => {
    const m = /^\/uploads\/([\w.-]+\.jpg)$/.exec(u);
    if (!m) return;
    fs.unlink(path.join(UPLOAD_DIR, m[1]), () => {});
    if (store?.removePhoto) store.removePhoto(m[1]).catch(() => {});
  });

const tokenOk = (given, real) => {
  const a = Buffer.from(String(given || ""));
  const b = Buffer.from(String(real || ""));
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
};

app.get("/api/health", (_req, res) => res.json({ ok: true, store: store?.kind }));

// Create: ONE multipart request = JSON in "payload" + up to 6 files in "photos".
// If validation fails, the uploaded files are deleted again (no orphans).
app.post("/api/surprises", createLimiter, upload.array("photos", MAX_PHOTOS), async (req, res) => {
  const uploaded = (req.files || []).map((f) => `/uploads/${f.filename}`);
  const fail = (code, error) => { removeFiles(uploaded); return res.status(code).json({ error }); };
  try {
    let b;
    try { b = JSON.parse(req.body?.payload || "{}"); } catch { return fail(400, "Bad request."); }

    const receiver = clean(b.receiverName, 30);
    const sender = clean(b.senderName, 30);
    if (!receiver || !sender) return fail(400, "Both names are required.");

    let age = null;
    if (b.age !== null && b.age !== undefined && b.age !== "") {
      age = Number.parseInt(b.age, 10);
      if (!Number.isInteger(age) || age < 1 || age > 120) return fail(400, "Number must be between 1 and 120.");
    }

    let unlockAt = null;
    if (b.unlockAt) {
      const t = new Date(b.unlockAt).getTime();
      const now = Date.now();
      if (Number.isNaN(t)) return fail(400, "Invalid unlock time.");
      if (t > now + 366 * 24 * 3600 * 1000) return fail(400, "Unlock time can be at most 1 year ahead.");
      if (t > now + 60 * 1000) unlockAt = new Date(t).toISOString(); // in the past/now = open immediately
    }

    const doc = {
      id: newId(),
      manageToken: newToken(),
      occasion: OCCASION_IDS.includes(b.occasion) ? b.occasion : "birthday",
      receiverName: receiver,
      senderName: sender,
      age,
      message: cleanBlock(b.message, 600),
      reasons: (Array.isArray(b.reasons) ? b.reasons : []).map((r) => clean(r, 120)).filter(Boolean).slice(0, 4),
      secret: clean(b.secret, 100),
      photos: uploaded,
      theme: THEME_IDS.includes(b.theme) ? b.theme : "midnight",
      unlockAt,
      createdAt: new Date().toISOString(),
      views: 0,
    };
    if (store.savePhoto) {
      for (const u of uploaded) {
        const name = u.slice("/uploads/".length);
        const file = path.join(UPLOAD_DIR, name);
        await store.savePhoto(name, fs.readFileSync(file));
        fs.unlink(file, () => {});
      }
    }
    await store.insert(doc);
    res.status(201).json({ id: doc.id, manageToken: doc.manageToken });
  } catch (e) {
    console.error(e);
    fail(500, "Could not create the surprise.");
  }
});

// Receiver. While locked, ONLY a stub is returned, so the content can't be peeked at early.
app.get("/api/surprises/:id", async (req, res) => {
  try {
    const id = clean(req.params.id, 16);
    const doc = await store.find(id);
    if (!doc) return res.status(404).json({ error: "This surprise doesn't exist or has been deleted." });
    if (doc.unlockAt && Date.now() < new Date(doc.unlockAt).getTime()) {
      const { receiverName, senderName, theme, occasion, unlockAt } = doc;
      return res.json({ locked: true, receiverName, senderName, theme, occasion, unlockAt });
    }
    store.bumpViews(id).catch(() => {});
    const { views, manageToken, ...publicDoc } = doc;
    res.json(publicDoc);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong." });
  }
});

// Sender-only: view stats / delete. Needs the secret manage token from the share page.
app.get("/api/manage/:id", async (req, res) => {
  try {
    const doc = await store.find(clean(req.params.id, 16));
    if (!doc || !tokenOk(req.query.token, doc.manageToken)) return res.status(404).json({ error: "Not found." });
    const { receiverName, views = 0, createdAt, unlockAt = null, occasion } = doc;
    res.json({ id: doc.id, receiverName, views, createdAt, unlockAt, occasion });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong." });
  }
});

app.delete("/api/manage/:id", async (req, res) => {
  try {
    const doc = await store.find(clean(req.params.id, 16));
    if (!doc || !tokenOk(req.get("x-manage-token"), doc.manageToken)) return res.status(404).json({ error: "Not found." });
    await store.remove(doc.id);
    removeFiles(doc.photos);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Something went wrong." });
  }
});

// Multer / generic error handler
app.use((err, _req, res, _next) => {
  const msg = err.code === "LIMIT_FILE_SIZE" ? "Photo is too large (max 6 MB)." : err.code === "LIMIT_UNEXPECTED_FILE" ? `Max ${MAX_PHOTOS} photos.` : err.publicMessage || "Request failed.";
  res.status(400).json({ error: msg });
});

// Serve built client in production
const dist = path.join(__dirname, "..", "client", "dist");
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

if (fs.existsSync(dist)) {
  // WhatsApp/Telegram crawlers don't run JS, so inject a per-link preview (spoiler-free) into index.html.
  app.get("/s/:id", async (req, res, next) => {
    try {
      const doc = await store.find(clean(req.params.id, 16));
      let html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
      if (doc) {
        const title = esc(`A surprise for ${doc.receiverName} 🎁`);
        const desc = esc(`${doc.senderName} made something just for you. Open it when you're ready.`);
        const url = esc(`${req.protocol}://${req.get("host")}/s/${doc.id}`);
        html = html
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`)
          .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${desc}" />\n    <meta property="og:url" content="${url}" />`);
      }
      res.set("Cache-Control", "no-store").type("html").send(html);
    } catch (e) {
      next(e);
    }
  });
  app.use(express.static(dist));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

initStore()
  .then(() => app.listen(PORT, () => console.log(`Moments server on :${PORT} (${store.kind})`)))
  .catch((e) => { console.error("Failed to start server:", e.message); process.exit(1); });
