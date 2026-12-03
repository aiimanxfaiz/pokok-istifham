# Pokok Istifham — Peta Minda Balaghah

Nota interaktif Balaghah Arab: peta minda **الاستفهام** yang "tumbuh" secara bertahap.
Klik nod untuk membuka dahan **أغراض** (tujuan) dan **أدوات** (kata tanya), dengan
ilustrasi, contoh ayat, sebutan Arab (TTS), serta melodi latar.

## Ciri

- Kanvas peta minda boleh pan & zoom (tetikus, wheel, pinch)
- Dahan SVG melengkung yang "tumbuh" selepas nod muncul
- 13 tujuan Balaghah + adawat تصديق / تصور
- Modal contoh ayat dengan sebutan Arab (Web Speech API `ar-SA`)
- Butang 🔊 pada setiap kad untuk sebut perkataan
- Muzik latar maqam (Web Audio API) + muat naik MP3 sendiri

## Pembangunan

```bash
npm install
npm run dev      # http://localhost:5173/pokok-istifham/
npm run build    # output ke dist/
npm run lint
```

## Deploy

Auto-deploy ke GitHub Pages melalui `.github/workflows/deploy.yml` pada setiap push
ke `main`. `base` Vite ditetapkan kepada `/pokok-istifham/` dalam `vite.config.js`.

Live: https://<username>.github.io/pokok-istifham/
