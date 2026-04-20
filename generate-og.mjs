import sharp from 'sharp';
import { writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const WIDTH = 1200;
const HEIGHT = 630;
const OUTPUT = resolve('/tmp/cc-agent/65662497/project/public/og-image.png');

// Colors
const BG = '#0a0b0f';
const GOLD = '#C9A84C';
const GOLD_LIGHT = '#E8C97A';
const GOLD_DARK = '#8B6914';
const WHITE = '#FFFFFF';
const WHITE_DIM = 'rgba(255,255,255,0.55)';
const WHITE_FAINT = 'rgba(255,255,255,0.08)';
const GOLD_FAINT = 'rgba(201,168,76,0.12)';
const GOLD_BORDER = 'rgba(201,168,76,0.35)';

// Build a full SVG for the OG image
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <!-- Background gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0d0e14;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#0a0b0f;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#07080c;stop-opacity:1" />
    </linearGradient>

    <!-- Gold radial glow behind logo -->
    <radialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" style="stop-color:rgba(201,168,76,0.22);stop-opacity:1" />
      <stop offset="100%" style="stop-color:rgba(201,168,76,0);stop-opacity:1" />
    </radialGradient>

    <!-- Gold gradient for CN letters -->
    <linearGradient id="cnGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${GOLD_LIGHT};stop-opacity:1" />
      <stop offset="45%" style="stop-color:${GOLD};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${GOLD_DARK};stop-opacity:1" />
    </linearGradient>

    <!-- Gold gradient for top accent bar -->
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:rgba(201,168,76,0);stop-opacity:1" />
      <stop offset="20%" style="stop-color:${GOLD};stop-opacity:1" />
      <stop offset="80%" style="stop-color:${GOLD};stop-opacity:1" />
      <stop offset="100%" style="stop-color:rgba(201,168,76,0);stop-opacity:1" />
    </linearGradient>

    <!-- Subtle grid pattern -->
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(201,168,76,0.04)" stroke-width="0.5"/>
    </pattern>

    <!-- Circle clip for logo medallion -->
    <clipPath id="circleClip">
      <circle cx="600" cy="272" r="110"/>
    </clipPath>
  </defs>

  <!-- ── Background ── -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgGrad)"/>

  <!-- Subtle grid overlay -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)" opacity="1"/>

  <!-- Large decorative circle (top-left) -->
  <circle cx="-40" cy="-40" r="300" fill="none" stroke="rgba(201,168,76,0.05)" stroke-width="1"/>
  <circle cx="-40" cy="-40" r="420" fill="none" stroke="rgba(201,168,76,0.03)" stroke-width="0.5"/>

  <!-- Large decorative circle (bottom-right) -->
  <circle cx="1240" cy="670" r="320" fill="none" stroke="rgba(201,168,76,0.05)" stroke-width="1"/>
  <circle cx="1240" cy="670" r="440" fill="none" stroke="rgba(201,168,76,0.03)" stroke-width="0.5"/>

  <!-- Top accent line -->
  <rect x="0" y="0" width="${WIDTH}" height="3" fill="url(#accentBar)"/>

  <!-- Bottom accent line -->
  <rect x="0" y="${HEIGHT - 3}" width="${WIDTH}" height="3" fill="url(#accentBar)"/>

  <!-- ── Central layout container ── -->
  <!-- Glow behind logo circle -->
  <ellipse cx="600" cy="272" rx="180" ry="170" fill="url(#logoGlow)"/>

  <!-- Logo medallion ring (outer) -->
  <circle cx="600" cy="272" r="114" fill="none" stroke="${GOLD_BORDER}" stroke-width="1.5"/>

  <!-- Logo medallion ring (inner subtle) -->
  <circle cx="600" cy="272" r="107" fill="none" stroke="rgba(201,168,76,0.15)" stroke-width="0.5"/>

  <!-- Logo medallion background -->
  <circle cx="600" cy="272" r="110" fill="rgba(201,168,76,0.07)"/>

  <!-- CN Letters -->
  <text
    x="600"
    y="310"
    font-family="Georgia, 'Times New Roman', serif"
    font-size="108"
    font-weight="bold"
    text-anchor="middle"
    letter-spacing="-2"
    fill="url(#cnGrad)"
  >CN</text>

  <!-- Small decorative dots on the ring -->
  <circle cx="600" cy="158" r="3" fill="${GOLD}" opacity="0.7"/>
  <circle cx="600" cy="386" r="3" fill="${GOLD}" opacity="0.7"/>
  <circle cx="486" cy="272" r="3" fill="${GOLD}" opacity="0.7"/>
  <circle cx="714" cy="272" r="3" fill="${GOLD}" opacity="0.7"/>

  <!-- ── Bank Name ── -->
  <!-- Decorative rule left of bank name -->
  <rect x="120" y="432" width="80" height="1" fill="${GOLD}" opacity="0.5"/>
  <!-- Decorative rule right of bank name -->
  <rect x="1000" y="432" width="80" height="1" fill="${GOLD}" opacity="0.5"/>

  <text
    x="600"
    y="450"
    font-family="Georgia, 'Times New Roman', serif"
    font-size="46"
    font-weight="bold"
    text-anchor="middle"
    letter-spacing="10"
    fill="${WHITE}"
  >CHAIN NORD BANK</text>

  <!-- ── Divider ── -->
  <rect x="530" y="468" width="140" height="1.5" fill="${GOLD}" opacity="0.65"/>

  <!-- ── Subtitle ── -->
  <text
    x="600"
    y="510"
    font-family="'Helvetica Neue', Helvetica, Arial, sans-serif"
    font-size="18"
    font-weight="400"
    text-anchor="middle"
    letter-spacing="4"
    fill="rgba(201,168,76,0.85)"
  >PRIVATE BANKING · FIAT &amp; CRYPTO</text>

  <!-- ── Bottom tagline ── -->
  <text
    x="600"
    y="590"
    font-family="'Helvetica Neue', Helvetica, Arial, sans-serif"
    font-size="13"
    font-weight="300"
    text-anchor="middle"
    letter-spacing="3"
    fill="rgba(255,255,255,0.28)"
  >ESTABLISHED · TRUSTED · SECURE</text>
</svg>`;

// Convert SVG buffer to PNG via sharp
const svgBuffer = Buffer.from(svg, 'utf-8');

try {
  await sharp(svgBuffer)
    .resize(WIDTH, HEIGHT)
    .png({ compressionLevel: 9, quality: 100 })
    .toFile(OUTPUT);

  console.log(`SUCCESS: OG image written to ${OUTPUT}`);

  // Quick sanity check
  const { size } = await import('fs');
  const stats = await import('fs/promises').then(m => m.stat(OUTPUT));
  console.log(`File size: ${(stats.size / 1024).toFixed(1)} KB`);
} catch (err) {
  console.error('FAILED:', err.message);
  process.exit(1);
}
