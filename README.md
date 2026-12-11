# binahexconverter7ystlmtpqs

Binahex Converter: a fast, offline-first text to binary, hex, decimal, octal and Base64 converter (and back), built with React + Vite 6.

## Features
- Live encode and decode, auto-detect, UTF-8 safe, bit width 7/8/16/32, endianness, grouping, separators, prefixes
- Tools: ASCII table, character inspector, bit grid, number bases, hex colors, bitwise ops, XOR, checksum and parity, diff, batch, find and replace
- History with search and date filter, favorites with pin and rename, presets, stats, streaks, achievements, quiz
- Backup and restore as JSON, installable PWA, works offline
- All data stays in localStorage on your device

## Develop
npm install
npm run dev
npm run icons   # regenerate PWA icons

## Build
npm run build

## Deploy (Cloudflare Workers)
Build command: npm run build
Deploy command: npx wrangler deploy
Assets directory: dist (set in wrangler.jsonc)
