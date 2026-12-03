# Wishly को Render पर डिप्लॉय करना (हर छोटा स्टेप)

## पहले समझ लो: क्या बनेगा

| चीज़ | कहाँ | कीमत |
|---|---|---|
| कोड | GitHub | फ्री |
| डेटाबेस + फोटो | MongoDB Atlas (M0) | फ्री (512 MB) |
| Frontend + Backend (दोनों एक साथ) | Render Web Service | फ्री / $7 महीना |

**Frontend और Backend एक ही Render सर्विस पर क्यों?**
तुम्हारा कोड `/api/...` और `/uploads/...` को *relative* तरीके से बुलाता है, और सर्वर ही बना हुआ React ऐप serve करता है।
WhatsApp पर लिंक का प्रीव्यू ("A surprise for Riya 🎁") भी सर्वर ही बनाता है। इसलिए एक ही सर्विस सबसे सही और सबसे सुरक्षित है।
Frontend को अलग (जैसे Vercel पर) रखने से प्रीव्यू टूटता है और गलती की जगहें बढ़ती हैं। इसे मत करो।

---

## स्टेप 0 — कंप्यूटर पर एक बार जाँच (5 मिनट)

ये ज़रूरी है, क्योंकि `client/package.json` में नया `qrcode` पैकेज जुड़ा है और `package-lock.json` में अभी नहीं है।

```bash
cd moments/client
npm install          # package-lock.json अपडेट हो जाएगा
npm run build        # error नहीं आना चाहिए, client/dist बनेगा
cd ../server
npm install
```

अगर `npm run build` पास हो गया, तो आगे बढ़ो। `package-lock.json` (client वाली) को ज़रूर commit करना।

---

## स्टेप 1 — कोड GitHub पर डालो

1. github.com पर अकाउंट बनाओ → **New repository** → नाम `wishly` → **Private** चुनो → README / .gitignore / license वाले बॉक्स **टिक मत करो** → Create.
2. कंप्यूटर पर Git इंस्टॉल करो (git-scm.com)।
3. `moments` फोल्डर के **अंदर** टर्मिनल खोलो (जहाँ `client`, `server`, `README.md` दिखते हैं) और चलाओ:

```bash
git init
git add .
git commit -m "Wishly first deploy"
git branch -M main
git remote add origin https://github.com/<तुम्हारा-username>/wishly.git
git push -u origin main
```

4. अगर push पर पासवर्ड माँगे: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate → `repo` टिक करो → वही टोकन पासवर्ड की जगह डालो।
5. **जाँचो:** GitHub पेज खोलो। सीधे रूट में `client` और `server` फोल्डर दिखने चाहिए। `node_modules` नहीं दिखना चाहिए (`.gitignore` इसे रोकता है)।

> अगर तुमने एक ऊपर वाला फोल्डर push कर दिया और रूट में `moments/` दिखता है, तो Render में **Root Directory = `moments`** लिखना होगा (स्टेप 3 देखो)।

---

## स्टेप 2 — MongoDB Atlas (फ्री डेटाबेस)

1. mongodb.com/atlas → Sign up।
2. **Create** → **M0 (Free)** → Provider: AWS → Region: **Mumbai (ap-south-1)** → Create Deployment।
3. **Database Access** (बाएँ मेन्यू) → **Add New Database User**
   - Username: `wishly`
   - Password: Autogenerate → **कॉपी करके कहीं सेव करो**
   - Role: *Read and write to any database* → Add User।
   - ⚠️ पासवर्ड में `@ : / ? #` जैसे special अक्षर हों तो नया पासवर्ड बना लो जिसमें सिर्फ अक्षर और अंक हों। नहीं तो कनेक्शन फेल होगा।
4. **Network Access** → **Add IP Address** → **Allow Access From Anywhere** (`0.0.0.0/0`) → Confirm।
   (Render फ्री प्लान का IP फिक्स नहीं होता, इसलिए ये ज़रूरी है।)
5. **Database** → तुम्हारे cluster पर **Connect** → **Drivers** → Node.js → लंबा लिंक कॉपी करो:
   `mongodb+srv://wishly:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. उसमें `<db_password>` की जगह (`<` `>` हटाकर) असली पासवर्ड डालो। यही तुम्हारा `MONGODB_URI` है।

---

## स्टेप 3 — Render पर सर्विस बनाओ

1. render.com → **Get Started** → **GitHub से Sign in**।
2. **New +** → **Web Service** → अपना `wishly` रेपो चुनो (पहली बार "Configure account" से रेपो को access दो)।
3. ये फील्ड भरो (बाकी जैसे हैं वैसे छोड़ दो):

| फील्ड | क्या लिखना है |
|---|---|
| Name | `wishly` (लिंक `wishly.onrender.com` बनेगा; नाम लिया हुआ हो तो कुछ और) |
| Region | **Singapore** (भारत के सबसे नज़दीक) |
| Branch | `main` |
| Root Directory | खाली छोड़ो (या `moments` अगर ऊपर वाली स्थिति है) |
| Runtime | **Node** |
| Build Command | `cd client && npm install && npm run build && cd ../server && npm install` |
| Start Command | `cd server && npm start` |
| Instance Type | **Free** |

4. नीचे **Advanced** खोलो:
   - **Add Environment Variable** दो बार:
     - `MONGODB_URI` = स्टेप 2 वाला पूरा लिंक
     - `NODE_VERSION` = `22.12.0`  (Vite को नया Node चाहिए; इसके बिना build फेल हो सकता है)
   - **Health Check Path** = `/api/health`
   - `PORT` मत डालो, Render खुद देता है।
5. **Create Web Service** दबाओ।
6. Logs में 3–6 मिनट रुको। आख़िर में ये लाइन दिखनी चाहिए:
   `Moments server on :10000 (mongodb)` और ऊपर "Your service is live 🎉"।
   अगर `(json-file)` दिखे तो `MONGODB_URI` नहीं पहुँचा; Environment टैब में दोबारा देखो।

---

## स्टेप 4 — पूरी जाँच (फोन पर, मोबाइल डेटा से)

1. `https://<तुम्हारा-नाम>.onrender.com/api/health` खोलो → दिखना चाहिए `{"ok":true,"store":"mongodb"}`।
2. मुख्य पेज खोलो → **Create** → नाम भरो, 1–2 फोटो डालो → Preview देखो → Publish।
3. Share पेज पर लिंक कॉपी करो और **Incognito/दूसरे फोन** में खोलो → गेट पर टैप करो → म्यूजिक, केक, गुब्बारे, फोटो सब देखो।
4. Share पेज पर दिया **Manage लिंक** सेव करो (इसी से डिलीट/व्यू-काउंट होगा)।
5. **सबसे ज़रूरी टेस्ट:** Render डैशबोर्ड → **Manual Deploy → Clear build cache & deploy** (या Restart)। पूरा होने के बाद वही लिंक फिर खोलो। **फोटो अभी भी दिखनी चाहिए।** अगर दिखें, तो स्टोरेज सही काम कर रहा है।
6. WhatsApp में लिंक भेजकर प्रीव्यू कार्ड देखो।

---

## फ्री प्लान की असली दिक्कत (ज़रूर पढ़ो)

फ्री सर्विस **15 मिनट बिना विज़िट के सो जाती है**। अगला पहला खुलना **30–60 सेकंड** लेता है। किसी के जन्मदिन पर लिंक देर तक लोड होता रहे तो मज़ा खराब होता है। दो उपाय:

- **फ्री:** uptimerobot.com → Add New Monitor → HTTP(s) → URL `https://<तुम्हारा-नाम>.onrender.com/api/health` → Interval **5 minutes**। इससे सर्विस जागी रहती है।
- **पक्का:** Render में Instance Type को **Starter ($7/महीना)** कर दो। फिर कभी नहीं सोएगी।

**MongoDB फ्री की सीमा:** 512 MB। हर सरप्राइज़ में फोटो मिलाकर लगभग 1–2 MB लगता है, यानी लगभग 250 सरप्राइज़। ज़्यादा बढ़ने पर फोटो Cloudinary/S3 पर ले जाना।

---

## बाद में अपडेट कैसे डालें

```bash
git add .
git commit -m "क्या बदला"
git push
```
Render अपने आप नया वर्ज़न build करके चढ़ा देगा।

---

## कुछ गड़बड़ हो तो

| लक्षण | वजह / इलाज |
|---|---|
| Build में `vite` / Node version का error | `NODE_VERSION=22.12.0` डालो और फिर deploy |
| Build में `npm ci` / lock file का error | स्टेप 0 वाला `npm install` चलाकर `package-lock.json` push करो |
| Logs में `MongoServerSelectionError` | Atlas में Network Access `0.0.0.0/0` नहीं है, या URI गलत |
| Logs में `bad auth` | पासवर्ड गलत या उसमें special अक्षर हैं |
| Logs में `[warn] MONGODB_URI is not set` | Environment Variable जुड़ा नहीं; फोटो/डेटा खो जाएँगे |
| `store` में `json-file` दिखता है | ऊपर वाली ही बात |
| लिंक पहली बार बहुत देर लगाता है | फ्री प्लान की नींद; UptimeRobot लगाओ |
| फूँक मारने (mic) वाला ऑप्शन नहीं चलता | माइक की परमिशन देनी होगी; ऐप HTTPS पर ही माइक देता है (Render पर ठीक है) |
