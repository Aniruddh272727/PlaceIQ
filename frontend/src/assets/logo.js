// PlaceIQ Logo — single <text> with two <tspan> so "Place" and "IQ" are always joined
const svgLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 175 40" fill="none">
  <rect x="3" y="11" width="18" height="18" rx="3.5" transform="rotate(45 12 20)" fill="none" stroke="#00d4ff" stroke-width="2.4"/>
  <rect x="7.5" y="14.5" width="11" height="11" rx="2.2" transform="rotate(45 13 20)" fill="#00d4ff" opacity="0.2"/>
  <circle cx="20" cy="20" r="3" fill="#00d4ff"/>
  <circle cx="20" cy="20" r="1.2" fill="#0a0b0f"/>
  <text x="33" y="27" font-family="Sora,system-ui,sans-serif" font-size="20" font-weight="700" letter-spacing="-0.5">
    <tspan fill="white">Place</tspan><tspan fill="#00d4ff">IQ</tspan>
  </text>
</svg>`;

export const LOGO_BASE64 = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgLogo);
