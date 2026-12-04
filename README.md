# Casa Arcana

Casa Arcana reúne quatro ferramentas esotéricas numa única aplicação mobile (Capacitor + Android): sons e frequências, oráculo astrológico, mapa natal e Tarot. O cálculo do mapa natal e a síntese de áudio acontecem no próprio aparelho — sem backend.

## Estrutura

- `mobile/` — a aplicação (SPA estática empacotada pelo Capacitor)
  - `js/` — código da interface, i18n e engines (natal, som, tarot, oráculo)
  - `data/` — conteúdo canônico em pt-BR (`content/manifest.json`) e pacotes de tradução (`content/en.json`, `content/es.json`)
  - `tests/` — suíte Node (`npm test`) e fixtures
  - `android/`, `vendor/swisseph-wasm/` — build e engine astronômica
- `design/ui-options/` — mockups das telas

## Desenvolvimento

```bash
cd mobile
npm ci
npm run lint
npm test
sh scripts/make-www.sh   # monta mobile/www (bundle do Capacitor)
```

## Idiomas

pt-BR é o idioma canônico (todo o conteúdo nasce em `data/` em português). Inglês e espanhol traduzem 1:1 os identificadores de `data/content/manifest.json`; o idioma é escolhido apenas em Configurações, detectado do aparelho e lembrado no `localStorage`.

Para regenerar o manifest: `node tests/fixtures/build_content_manifest.mjs` (em `mobile/`).
