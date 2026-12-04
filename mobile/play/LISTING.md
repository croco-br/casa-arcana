# Google Play — Casa Arcana (app.casaarcana.mobile)

## Listing (pt-BR default)
- **App name**: Casa Arcana: Tarot, Céu e Som  (≤30 chars: "Casa Arcana: Tarot e Céu" = 24)
- **Short description** (≤80):
  > Tarô, sons e mapa natal em um só lugar — funciona offline, no seu aparelho.
- **Full description**:
  > Um espaço para explorar símbolos, céu e som.
  >
  > CASA ARCANA reúne quatro práticas em um app único, que funciona sem internet:
  >
  > 🜂 TAROT — Tiragens guiadas (de 1 a 12 cartas), do "resposta para uma pergunta" à Mandala Astrológica, sobre o baralho clássico de setenta e oito lâminas.
  >
  > ☉ ORÁCULO ASTROLÓGICO — Três roda-globos (planeta, signo, número) respondem à sua situação com uma sentença simbólica.
  >
  > ✧ MAPA NATAL — O céu exato de um momento: planetas, casas, aspectos, decanatos, correspondências herméticas, anjos e sephiroth. Efemérides Swiss Ephemeris calculadas no próprio aparelho.
  >
  > ◐ SONS & FREQUÊNCIAS — Tons puros, batimentos binaurais e os sete chakras, sintetizados em tempo real.
  >
  > Sem conta, sem rastreamento, sem internet necessária.
- **Category**: Lifestyle. **Content rating**: Everyone (questionnaire: astrology/entertainment, no user-generated content).
- [x] App icon 512×512 (Play) — from design/ui-options/icon-1024.png
- [x] Feature graphic 1024×500 — mobile/play/assets/feature-1024x500.png
- [x] 4 phone screenshots 1080×1920 — mobile/play/assets/shot-*.png
- [x] Privacy policy page — mobile/play/privacy-policy.html (needs GitHub Pages URL)
- [x] AAB built + release-signed — android/app/build/outputs/bundle/release/app-release.aab (10.4 MB, upload key CN=Casa Arcana)

## Wizard steps (human)
1. Create Google Play developer account ($25 one-time, needs identity verification ~48h).
2. Enable GitHub Pages for privacy policy URL.
3. Create app in Play Console (name, default language pt-BR, app not game, free).
4. Upload AAB → internal testing → production after review.
5. Complete Data safety form (answers above), content rating questionnaire, target audience (18+ recommended — astrology).

## Signing
- Release signed with upload key generated in this repo; keep `mobile/android/*.keystore` OUT of git (add to .gitignore, store password in local env).
