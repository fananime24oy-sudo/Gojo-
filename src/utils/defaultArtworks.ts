import type { MemoryPhoto } from '../types/birthday';

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const ARTWORK_GOLDEN_HOUR = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2c1654"/>
      <stop offset="42%" stop-color="#8b3372"/>
      <stop offset="76%" stop-color="#ee7c7a"/>
      <stop offset="100%" stop-color="#ffd18a"/>
    </linearGradient>
    <radialGradient id="sun1" cx="50%" cy="62%" r="36%">
      <stop offset="0%" stop-color="#fff9db"/>
      <stop offset="45%" stop-color="#ffbf69" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#ee7c7a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6c2d5e"/>
      <stop offset="100%" stop-color="#1f1135"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#sky1)"/>
  <circle cx="300" cy="368" r="200" fill="url(#sun1)"/>
  <circle cx="300" cy="368" r="68" fill="#fff4c4"/>
  <path d="M0 370 Q150 342 300 366 T600 362 L600 600 L0 600 Z" fill="url(#sea1)"/>
  <ellipse cx="300" cy="392" rx="76" ry="5" fill="#ffd993" opacity="0.7"/>
  <ellipse cx="300" cy="414" rx="108" ry="4" fill="#ffbe76" opacity="0.5"/>
  <ellipse cx="300" cy="442" rx="135" ry="4" fill="#ff9f80" opacity="0.35"/>
  <ellipse cx="300" cy="476" rx="95" ry="3.5" fill="#ff8fa3" opacity="0.26"/>
  <path d="M0 440 Q90 385 180 450 T370 480 L0 600 Z" fill="#180d29" opacity="0.55"/>
  <g fill="#fff6d6" opacity="0.85">
    <circle cx="96" cy="112" r="2.5"/><circle cx="192" cy="78" r="1.8"/>
    <circle cx="424" cy="96" r="2.6"/><circle cx="512" cy="148" r="2"/>
    <circle cx="348" cy="128" r="1.5"/><circle cx="144" cy="196" r="1.6"/>
  </g>
  <path d="M236 330 Q268 308 300 330 Q332 308 364 330" fill="none" stroke="#fff4d6" stroke-width="2" opacity="0.4"/>
  <g transform="translate(260, 212)" fill="#2a113b">
    <path d="M-90 -10 q10 -9 20 0 q10 -9 20 0" fill="none" stroke="#31164a" stroke-width="3" stroke-linecap="round"/>
    <path d="M130 -34 q8 -7 16 0 q8 -7 16 0" fill="none" stroke="#31164a" stroke-width="2.5" stroke-linecap="round"/>
  </g>
</svg>
`);

const ARTWORK_CAKE_WISH = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#19162e"/>
      <stop offset="55%" stop-color="#3a1e47"/>
      <stop offset="100%" stop-color="#61284f"/>
    </linearGradient>
    <radialGradient id="glow2" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#ffd97d" stop-opacity="0.52"/>
      <stop offset="55%" stop-color="#ff6ca8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#19162e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg2)"/>
  <circle cx="300" cy="276" r="245" fill="url(#glow2)"/>
  <ellipse cx="300" cy="468" rx="192" ry="30" fill="#130d20" opacity="0.55"/>
  <ellipse cx="300" cy="456" rx="172" ry="24" fill="#ffe7d6"/>
  <rect x="176" y="346" width="248" height="106" rx="22" fill="#f8a5c2"/>
  <path d="M176 376 Q207 408 238 378 T300 378 T362 378 T424 376 L424 358 Q424 342 408 342 L192 342 Q176 342 176 358 Z" fill="#fff4eb"/>
  <rect x="210" y="274" width="180" height="82" rx="18" fill="#ff7eb3"/>
  <path d="M210 302 Q235 326 260 302 T310 302 T360 302 T390 296 L390 286 Q390 272 376 272 L224 272 Q210 272 210 286 Z" fill="#fff8f0"/>
  <g fill="#fff099">
    <circle cx="232" cy="404" r="5"/><circle cx="272" cy="422" r="4"/>
    <circle cx="328" cy="410" r="5"/><circle cx="378" cy="418" r="4.5"/>
    <circle cx="255" cy="336" r="4"/><circle cx="348" cy="332" r="4"/>
  </g>
  <g>
    <rect x="256" y="220" width="12" height="56" rx="4" fill="#ffd166"/>
    <rect x="294" y="210" width="12" height="66" rx="4" fill="#ff8fab"/>
    <rect x="332" y="220" width="12" height="56" rx="4" fill="#a0e8ff"/>
    <path d="M262 190 Q273 206 262 218 Q251 206 262 190 Z" fill="#ffe169"/>
    <path d="M300 176 Q312 196 300 208 Q288 196 300 176 Z" fill="#ffec8a"/>
    <path d="M338 190 Q349 206 338 218 Q327 206 338 190 Z" fill="#ffe169"/>
  </g>
  <g fill="#ffd6e8" opacity="0.8">
    <circle cx="118" cy="142" r="3"/><circle cx="484" cy="164" r="3.5"/>
    <circle cx="144" cy="284" r="2.2"/><circle cx="456" cy="256" r="2.8"/>
    <circle cx="212" cy="116" r="2.4"/><circle cx="394" cy="108" r="2"/>
  </g>
</svg>
`);

const ARTWORK_LANTERNS = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="night3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b1026"/>
      <stop offset="56%" stop-color="#1e2349"/>
      <stop offset="100%" stop-color="#3c264a"/>
    </linearGradient>
    <radialGradient id="lglow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe8a3" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="#ff9b54" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#ff9b54" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#night3)"/>
  <g fill="#ffffff" opacity="0.72">
    <circle cx="80" cy="90" r="1.8"/><circle cx="160" cy="52" r="2.2"/>
    <circle cx="268" cy="84" r="1.5"/><circle cx="410" cy="64" r="2.4"/>
    <circle cx="520" cy="110" r="1.9"/><circle cx="468" cy="186" r="1.4"/>
    <circle cx="106" cy="202" r="1.6"/><circle cx="312" cy="150" r="1.2"/>
  </g>
  <path d="M0 456 Q150 438 300 456 T600 452 L600 600 L0 600 Z" fill="#131630"/>
  <g>
    <circle cx="184" cy="212" r="64" fill="url(#lglow)"/>
    <rect x="160" y="182" width="48" height="58" rx="14" fill="#ffbe6b"/>
    <rect x="168" y="196" width="32" height="32" rx="8" fill="#fff0b8" opacity="0.8"/>

    <circle cx="318" cy="152" r="78" fill="url(#lglow)"/>
    <rect x="288" y="114" width="60" height="72" rx="18" fill="#ffa959"/>
    <rect x="298" y="132" width="40" height="40" rx="10" fill="#fff5c9" opacity="0.85"/>

    <circle cx="442" cy="264" r="56" fill="url(#lglow)"/>
    <rect x="422" y="238" width="40" height="48" rx="12" fill="#ffc470"/>
    <rect x="429" y="249" width="26" height="26" rx="7" fill="#fff3c4" opacity="0.82"/>

    <circle cx="268" cy="316" r="66" fill="url(#lglow)"/>
    <rect x="242" y="286" width="52" height="60" rx="15" fill="#ff9e68"/>
    <rect x="251" y="301" width="34" height="32" rx="8" fill="#fff2be" opacity="0.85"/>

    <circle cx="118" cy="336" r="44" fill="url(#lglow)"/>
    <rect x="102" y="318" width="32" height="38" rx="10" fill="#ffd07b"/>
  </g>
  <g fill="#ffb76b" opacity="0.28">
    <ellipse cx="184" cy="492" rx="28" ry="4"/>
    <ellipse cx="318" cy="516" rx="40" ry="5"/>
    <ellipse cx="268" cy="476" rx="30" ry="4"/>
    <ellipse cx="442" cy="500" rx="26" ry="4"/>
  </g>
</svg>
`);

const ARTWORK_BLOSSOM = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffdce9"/>
      <stop offset="58%" stop-color="#ffeef4"/>
      <stop offset="100%" stop-color="#fff8ea"/>
    </linearGradient>
    <linearGradient id="hill4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ff8fb7"/>
      <stop offset="100%" stop-color="#a54079"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#sky4)"/>
  <circle cx="436" cy="184" r="76" fill="#fffdf0"/>
  <path d="M0 442 Q180 392 340 446 T600 420 L600 600 L0 600 Z" fill="url(#hill4)" opacity="0.88"/>
  <path d="M-20 492 Q190 452 380 510 T620 478 L620 600 L-20 600 Z" fill="#6b2b59" opacity="0.88"/>
  <path d="M0 160 Q140 172 252 126 T430 88" fill="none" stroke="#5b2f3d" stroke-width="14" stroke-linecap="round"/>
  <path d="M126 156 Q168 206 232 232" fill="none" stroke="#5b2f3d" stroke-width="9" stroke-linecap="round"/>
  <g fill="#ff6ca8">
    <circle cx="88" cy="146" r="24"/><circle cx="122" cy="128" r="20"/>
    <circle cx="158" cy="144" r="22"/><circle cx="204" cy="116" r="24"/>
    <circle cx="242" cy="134" r="19"/><circle cx="282" cy="108" r="22"/>
    <circle cx="322" cy="92" r="18"/><circle cx="208" cy="218" r="20"/>
    <circle cx="238" cy="236" r="16"/>
  </g>
  <g fill="#ffd4e5" opacity="0.92">
    <circle cx="96" cy="140" r="12"/><circle cx="164" cy="138" r="11"/>
    <circle cx="212" cy="110" r="12"/><circle cx="286" cy="104" r="11"/>
    <circle cx="214" cy="214" r="10"/><circle cx="364" cy="264" r="6"/>
    <circle cx="426" cy="316" r="5"/><circle cx="136" cy="312" r="5.5"/>
    <circle cx="310" cy="358" r="4.5"/><circle cx="486" cy="242" r="4"/>
  </g>
</svg>
`);

export const DEFAULT_MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'photo-1',
    caption: 'Golden hour by the water',
    src: ARTWORK_GOLDEN_HOUR,
  },
  {
    id: 'photo-2',
    caption: 'Make the sweetest birthday wish',
    src: ARTWORK_CAKE_WISH,
  },
  {
    id: 'photo-3',
    caption: 'Lanterns drifting into the night sky',
    src: ARTWORK_LANTERNS,
  },
  {
    id: 'photo-4',
    caption: 'Every season blooms brighter with you',
    src: ARTWORK_BLOSSOM,
  },
];
