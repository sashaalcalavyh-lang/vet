import gsap from 'gsap';

export const PET_SPECIES_META = [
  { key: 'perro',   label: 'Perro',   speciesHint: 'Canino' },
  { key: 'gato',    label: 'Gato',    speciesHint: 'Felino' },
  { key: 'conejo',  label: 'Conejo',  speciesHint: 'Lagomorfo' },
  { key: 'cuy',     label: 'Cuy',     speciesHint: 'Cobayo' },
  { key: 'hamster', label: 'Hámster', speciesHint: 'Roedor' },
  { key: 'erizo',   label: 'Erizo',   speciesHint: 'Exótico' },
  { key: 'pato',    label: 'Pato',    speciesHint: 'Ave' },
  { key: 'tortuga', label: 'Tortuga', speciesHint: 'Reptil' },
];

const VALID_SPECIES = new Set(PET_SPECIES_META.map((item) => item.key));

// Vite detecta automáticamente cualquier .webp o .png que pongas en frontend/assets/mascots/
const ASSET_MODULES = import.meta.glob('./assets/mascots/*.{webp,png}', {
  eager: true,
  import: 'default',
});

export function get3DMascotUrl(species = 'gato') {
  const key = normalizeSpeciesKey(species);
  const webpKey = `./assets/mascots/${key}.webp`;
  const pngKey = `./assets/mascots/${key}.png`;
  return ASSET_MODULES[webpKey] || ASSET_MODULES[pngKey] || null;
}

const PIVOTS = {
  gato:    { head: '110 86', ears: '110 56', tail: '142 132', eyes: '110 70', pawL: '86 112', pawR: '134 112' },
  perro:   { head: '110 86', ears: '110 62', tail: '142 130', eyes: '110 68', pawL: '84 112', pawR: '136 112' },
  conejo:  { head: '110 92', ears: '110 62', tail: '144 134', eyes: '110 78', pawL: '86 116', pawR: '134 116' },
  cuy:     { head: '110 98', ears: '110 76', tail: '110 124', eyes: '110 86', pawL: '82 124', pawR: '138 124' },
  hamster: { head: '110 90', ears: '110 60', tail: '142 136', eyes: '110 74', pawL: '84 116', pawR: '136 116' },
  erizo:   { head: '110 98', ears: '110 78', tail: '110 124', eyes: '110 90', pawL: '82 122', pawR: '138 122' },
  pato:    { head: '110 84', ears: '110 42', tail: '74 128',  eyes: '110 64', pawL: '80 112', pawR: '140 112' },
  tortuga: { head: '110 78', ears: '110 78', tail: '110 144', eyes: '110 60', pawL: '76 108', pawR: '144 108' },
};

export function normalizeSpeciesKey(species) {
  const clean = String(species || 'gato').toLowerCase().trim();
  return VALID_SPECIES.has(clean) ? clean : 'gato';
}

const INK = '#1e293b';
const FILL_MAIN = 'var(--teal-primary, #0F766E)';
const FILL_ALT = 'var(--teal-hover, #0D9488)';
const FILL_SOFT = 'color-mix(in srgb, var(--teal-primary, #0F766E) 16%, #ffffff)';
const CHEEK = '#fb7185';

// Respaldo SVG orgánico para especies que aún no tengan ilustración 3D
const SVG_SPECIES_BODY = {
  gato: `
    <g data-part="tail">
      <path d="M138 138 C166 136 178 106 164 88 C158 80 149 86 154 95 C162 108 154 124 136 127 Z"
            fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="body">
      <path d="M76 148 C72 114 84 90 110 90 C136 90 148 114 144 148 C142 156 78 156 76 148 Z"
            fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
      <ellipse cx="110" cy="126" rx="18" ry="20" fill="${FILL_SOFT}" />
      <ellipse cx="94" cy="150" rx="11" ry="6.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="126" cy="150" rx="11" ry="6.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M84 108 C67 110 56 120 55 130 C54 137 64 140 72 135 C80 130 87 122 92 115 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
      <circle cx="62" cy="130" r="2.6" fill="${CHEEK}" opacity="0.85" />
    </g>
    <g data-part="paw-right">
      <path d="M136 108 C153 110 164 120 165 130 C166 137 156 140 148 135 C140 130 133 122 128 115 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
      <circle cx="158" cy="130" r="2.6" fill="${CHEEK}" opacity="0.85" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <path d="M84 62 L78 32 L102 48 Z" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
        <path d="M86 56 L83 41 L97 50 Z" fill="${FILL_SOFT}" />
        <path d="M136 62 L142 32 L118 48 Z" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
        <path d="M134 56 L137 41 L123 50 Z" fill="${FILL_SOFT}" />
      </g>
      <ellipse cx="110" cy="70" rx="30" ry="26" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="77" rx="15" ry="10" fill="${FILL_SOFT}" />
      <circle cx="89" cy="77" r="4.2" fill="${CHEEK}" opacity="0.45" />
      <circle cx="131" cy="77" r="4.2" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <ellipse cx="99" cy="68" rx="4.4" ry="5.2" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <ellipse cx="121" cy="68" rx="4.4" ry="5.2" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="99.8" cy="68.5" r="2.3" fill="${INK}" />
        <circle cx="121.8" cy="68.5" r="2.3" fill="${INK}" />
        <circle cx="98.6" cy="66.8" r="0.9" fill="#ffffff" />
        <circle cx="120.6" cy="66.8" r="0.9" fill="#ffffff" />
      </g>
      <polygon points="107,75 113,75 110,79" fill="${CHEEK}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M104 82 Q107 85 110 81 Q113 85 116 82" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
      <path d="M84 74 L70 72 M84 79 L71 81 M136 74 L150 72 M136 79 L149 81"
            stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity="0.7" />
    </g>
  `,

  perro: `
    <g data-part="tail">
      <path d="M138 134 C162 128 174 110 168 96 C164 89 155 93 157 101 C159 112 151 122 135 125 Z"
            fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="body">
      <path d="M74 148 C71 112 83 88 110 88 C137 88 149 112 146 148 C144 156 76 156 74 148 Z"
            fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
      <ellipse cx="110" cy="124" rx="19" ry="21" fill="${FILL_SOFT}" />
      <ellipse cx="92" cy="150" rx="12" ry="6.8" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="128" cy="150" rx="12" ry="6.8" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M82 108 C65 110 53 121 53 131 C53 138 63 141 72 135 C80 130 86 122 91 115 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M138 108 C155 110 167 121 167 131 C167 138 157 141 148 135 C140 130 134 122 129 115 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <path d="M82 58 C64 62 60 88 71 96 C78 100 86 90 86 73 Z"
              fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
        <path d="M138 58 C156 62 160 88 149 96 C142 100 134 90 134 73 Z"
              fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
      </g>
      <ellipse cx="110" cy="68" rx="30" ry="27" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="78" rx="17" ry="12" fill="${FILL_SOFT}" stroke="${INK}" stroke-width="2.2" />
      <g data-part="eyes">
        <circle cx="98" cy="64" r="4.6" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="122" cy="64" r="4.6" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="98.8" cy="64.5" r="2.4" fill="${INK}" />
        <circle cx="122.8" cy="64.5" r="2.4" fill="${INK}" />
        <circle cx="97.5" cy="63" r="0.9" fill="#ffffff" />
        <circle cx="121.5" cy="63" r="0.9" fill="#ffffff" />
      </g>
      <ellipse cx="110" cy="74" rx="5.5" ry="4" fill="${INK}" />
      <path d="M103 82 Q110 88 117 82" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
      <path d="M107 85 Q110 92 113 85" fill="${CHEEK}" stroke="${INK}" stroke-width="1.6" />
    </g>
  `,

  conejo: `
    <g data-part="tail">
      <circle cx="148" cy="134" r="11" fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" />
    </g>
    <g data-part="body">
      <ellipse cx="110" cy="124" rx="33" ry="28" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="128" rx="18" ry="18" fill="${FILL_SOFT}" />
      <ellipse cx="93" cy="150" rx="12" ry="6.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="127" cy="150" rx="12" ry="6.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M83 114 C66 116 56 126 57 135 C58 141 68 143 75 137 C82 132 87 125 91 119 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M137 114 C154 116 164 126 163 135 C162 141 152 143 145 137 C138 132 133 125 129 119 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <ellipse cx="96" cy="40" rx="9" ry="25" transform="rotate(-11 96 40)"
                 fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
        <ellipse cx="96" cy="41" rx="4.4" ry="15" transform="rotate(-11 96 41)" fill="${FILL_SOFT}" />
        <ellipse cx="124" cy="40" rx="9" ry="25" transform="rotate(11 124 40)"
                 fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
        <ellipse cx="124" cy="41" rx="4.4" ry="15" transform="rotate(11 124 41)" fill="${FILL_SOFT}" />
      </g>
      <ellipse cx="110" cy="80" rx="28" ry="25" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <circle cx="90" cy="86" r="4.5" fill="${CHEEK}" opacity="0.45" />
      <circle cx="130" cy="86" r="4.5" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <circle cx="99" cy="77" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="121" cy="77" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="99.7" cy="77.4" r="2.3" fill="${INK}" />
        <circle cx="121.7" cy="77.4" r="2.3" fill="${INK}" />
      </g>
      <ellipse cx="110" cy="85" rx="4" ry="2.8" fill="${CHEEK}" stroke="${INK}" stroke-width="1.6" />
      <path d="M105 90 Q110 94 115 90" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
    </g>
  `,

  cuy: `
    <g data-part="body">
      <ellipse cx="110" cy="122" rx="46" ry="31" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="128" rx="28" ry="19" fill="${FILL_SOFT}" />
      <ellipse cx="90" cy="150" rx="10" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="130" cy="150" rx="10" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M80 120 C64 122 54 130 56 138 C58 144 68 144 75 138 C81 134 85 129 88 124 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M140 120 C156 122 166 130 164 138 C162 144 152 144 145 138 C139 134 135 129 132 124 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <ellipse cx="78" cy="76" rx="10" ry="7.5" transform="rotate(-24 78 76)"
                 fill="${FILL_ALT}" stroke="${INK}" stroke-width="3" />
        <ellipse cx="142" cy="76" rx="10" ry="7.5" transform="rotate(24 142 76)"
                 fill="${FILL_ALT}" stroke="${INK}" stroke-width="3" />
      </g>
      <ellipse cx="110" cy="90" rx="33" ry="25" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="97" rx="18" ry="12" fill="${FILL_SOFT}" />
      <circle cx="88" cy="96" r="4.6" fill="${CHEEK}" opacity="0.45" />
      <circle cx="132" cy="96" r="4.6" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <circle cx="96" cy="86" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="124" cy="86" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="96.6" cy="86.4" r="2.3" fill="${INK}" />
        <circle cx="124.6" cy="86.4" r="2.3" fill="${INK}" />
      </g>
      <ellipse cx="110" cy="95" rx="4.2" ry="3" fill="${CHEEK}" stroke="${INK}" stroke-width="1.6" />
      <path d="M105 101 Q110 105 115 101" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
    </g>
  `,

  hamster: `
    <g data-part="tail">
      <circle cx="144" cy="136" r="6.5" fill="${FILL_SOFT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="body">
      <ellipse cx="110" cy="122" rx="35" ry="30" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="126" rx="20" ry="20" fill="${FILL_SOFT}" />
      <ellipse cx="94" cy="150" rx="10" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="126" cy="150" rx="10" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M84 114 C67 115 57 124 58 133 C59 139 68 140 75 135 C82 130 87 124 91 118 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M136 114 C153 115 163 124 162 133 C161 139 152 140 145 135 C138 130 133 124 129 118 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <circle cx="84" cy="56" r="10.5" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
        <circle cx="84" cy="56" r="5" fill="${FILL_SOFT}" />
        <circle cx="136" cy="56" r="10.5" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
        <circle cx="136" cy="56" r="5" fill="${FILL_SOFT}" />
      </g>
      <circle cx="110" cy="76" r="27" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="89" cy="84" rx="13" ry="10.5" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="131" cy="84" rx="13" ry="10.5" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="90" cy="85" rx="7" ry="5.5" fill="${CHEEK}" opacity="0.45" />
      <ellipse cx="130" cy="85" rx="7" ry="5.5" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <circle cx="99" cy="73" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="121" cy="73" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="99.6" cy="73.4" r="2.3" fill="${INK}" />
        <circle cx="121.6" cy="73.4" r="2.3" fill="${INK}" />
      </g>
      <circle cx="110" cy="81" r="3" fill="${CHEEK}" stroke="${INK}" stroke-width="1.6" />
      <path d="M105 86 Q110 89 115 86" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" />
    </g>
  `,

  erizo: `
    <g data-part="body">
      <path d="M58 128 L50 112 L62 100 L56 83 L72 75 L74 58 L91 58 L100 44 L110 53 L120 44 L129 58 L146 58 L148 75 L164 83 L158 100 L170 112 L162 128 C158 144 138 152 110 152 C82 152 62 144 58 128 Z"
            fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
      <ellipse cx="110" cy="118" rx="38" ry="30" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3" />
      <ellipse cx="110" cy="126" rx="24" ry="19" fill="${FILL_SOFT}" />
      <ellipse cx="94" cy="150" rx="9.5" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="126" cy="150" rx="9.5" ry="5.5" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M81 118 C65 120 55 129 57 137 C59 143 68 144 75 138 C81 133 85 128 89 122 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M139 118 C155 120 165 129 163 137 C161 143 152 144 145 138 C139 133 135 128 131 122 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <circle cx="84" cy="78" r="8" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3" />
        <circle cx="84" cy="78" r="3.6" fill="${FILL_SOFT}" />
        <circle cx="136" cy="78" r="8" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3" />
        <circle cx="136" cy="78" r="3.6" fill="${FILL_SOFT}" />
      </g>
      <path d="M82 90 C82 72 138 72 138 90 C138 106 123 116 110 119 C97 116 82 106 82 90 Z"
            fill="${FILL_SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" />
      <g data-part="eyes">
        <circle cx="97" cy="90" r="4.1" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="123" cy="90" r="4.1" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="97.5" cy="90.3" r="2.2" fill="${INK}" />
        <circle cx="123.5" cy="90.3" r="2.2" fill="${INK}" />
      </g>
      <circle cx="110" cy="105" r="4.4" fill="${INK}" />
    </g>
  `,

  pato: `
    <g data-part="tail">
      <path d="M84 128 L66 118 L78 138 Z" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" />
    </g>
    <g data-part="body">
      <ellipse cx="110" cy="122" rx="34" ry="29" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="126" rx="19" ry="19" fill="${FILL_SOFT}" />
      <path d="M96 149 L86 156 L104 156 Z" fill="#f59e0b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M124 149 L116 156 L134 156 Z" fill="#f59e0b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
    </g>
    <g data-part="paw-left">
      <path d="M80 106 C58 108 46 122 51 134 C56 142 70 139 78 130 C84 124 87 116 88 110 Z"
            fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M140 106 C162 108 174 122 169 134 C164 142 150 139 142 130 C136 124 133 116 132 110 Z"
            fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <g data-part="ears">
        <path d="M105 42 Q110 30 116 41" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" />
      </g>
      <circle cx="110" cy="68" r="26" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <circle cx="91" cy="74" r="4.2" fill="${CHEEK}" opacity="0.45" />
      <circle cx="129" cy="74" r="4.2" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <circle cx="99" cy="64" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="121" cy="64" r="4.3" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="99.6" cy="64.4" r="2.3" fill="${INK}" />
        <circle cx="121.6" cy="64.4" r="2.3" fill="${INK}" />
      </g>
      <ellipse cx="110" cy="77" rx="13" ry="6.5" fill="#f59e0b" stroke="${INK}" stroke-width="2.6" />
      <path d="M103 77 Q110 81 117 77" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" />
    </g>
  `,

  tortuga: `
    <g data-part="tail">
      <path d="M106 148 L110 158 L114 148 Z" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" />
    </g>
    <g data-part="body">
      <ellipse cx="110" cy="118" rx="40" ry="34" fill="${FILL_MAIN}" stroke="${INK}" stroke-width="3.2" />
      <ellipse cx="110" cy="122" rx="28" ry="24" fill="${FILL_SOFT}" stroke="${INK}" stroke-width="2.4" />
      <path d="M90 116 L130 116 M92 129 L128 129 M110 100 L110 144" stroke="${INK}" stroke-width="1.8" opacity="0.35" />
      <ellipse cx="88" cy="148" rx="12" ry="7" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
      <ellipse cx="132" cy="148" rx="12" ry="7" fill="${FILL_ALT}" stroke="${INK}" stroke-width="2.8" />
    </g>
    <g data-part="paw-left">
      <path d="M77 104 C57 104 46 116 51 128 C55 136 69 135 77 126 C82 120 84 113 84 108 Z"
            fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="paw-right">
      <path d="M143 104 C163 104 174 116 169 128 C165 136 151 135 143 126 C138 120 136 113 136 108 Z"
            fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" />
    </g>
    <g data-part="head">
      <circle cx="110" cy="64" r="24" fill="${FILL_ALT}" stroke="${INK}" stroke-width="3.2" />
      <circle cx="93" cy="70" r="4" fill="${CHEEK}" opacity="0.45" />
      <circle cx="127" cy="70" r="4" fill="${CHEEK}" opacity="0.45" />
      <g data-part="eyes">
        <circle cx="100" cy="61" r="4.2" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="120" cy="61" r="4.2" fill="#ffffff" stroke="${INK}" stroke-width="2" />
        <circle cx="100.6" cy="61.4" r="2.2" fill="${INK}" />
        <circle cx="120.6" cy="61.4" r="2.2" fill="${INK}" />
      </g>
      <path d="M102 72 Q110 78 118 72" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" />
    </g>
  `,
};

export function getPetSilhouetteSvg(species = 'gato', { mini = false, forceSvg = false } = {}) {
  const key = normalizeSpeciesKey(species);
  const img3d = !forceSvg ? get3DMascotUrl(key) : null;

  if (img3d) {
    if (mini) {
      return `<img class="covet-pet-3d-mini" src="${img3d}" alt="" aria-hidden="true" draggable="false" />`;
    }
    return `
      <div class="covet-pet-3d-stage" data-mascot-mode="3d" role="img" aria-label="Asistente veterinario 3D (${key})">
        <div class="covet-pet-3d-halo" data-part="halo"></div>
        <div class="covet-pet-3d-shadow" data-part="aura"></div>
        <div class="covet-pet-3d-motion" data-part="stage-motion">
          <div class="covet-pet-3d-body" data-part="root">
            <img class="covet-pet-3d-img" src="${img3d}" alt="Asistente ${key}" draggable="false" />
          </div>
        </div>
      </div>
    `.trim();
  }

  const body = SVG_SPECIES_BODY[key];
  const cls = mini ? 'covet-pet-svg covet-pet-svg-mini' : 'covet-pet-svg';
  const aria = mini ? 'aria-hidden="true"' : `role="img" aria-label="Asistente veterinario animado (${key})"`;

  return `
    <svg class="${cls}" data-mascot-mode="svg" viewBox="0 0 220 175" fill="none" xmlns="http://www.w3.org/2000/svg" ${aria}>
      ${mini ? '' : '<ellipse data-part="aura" cx="110" cy="156" rx="46" ry="8" fill="var(--teal-primary, #0F766E)" opacity="0.16" />'}
      <g data-part="stage-motion">
        <g data-part="root">
          ${body}
        </g>
      </g>
    </svg>
  `.trim();
}

let activeContainer = null;
let activeSpecies = 'gato';
let activeState = 'idle';
let activeDoctorName = 'tu veterinaria';
let gsapCtx = null;
let introTl = null;
let introCompleted = false;
let blinkTimer = null;
let pointerHandler = null;
const companionContainers = new Set();

function clearAnimations() {
  if (blinkTimer) {
    clearTimeout(blinkTimer);
    blinkTimer = null;
  }
  if (pointerHandler) {
    window.removeEventListener('pointermove', pointerHandler);
    pointerHandler = null;
  }
  if (introTl) {
    introTl.kill();
    introTl = null;
  }
  if (gsapCtx) {
    gsapCtx.revert();
    gsapCtx = null;
  }
}

function setBubbleText(text) {
  const bubbleTextEl = document.getElementById('client-mascot-bubble-text');
  if (!bubbleTextEl) return;
  bubbleTextEl.textContent = text;
}

export function setPetMascotDoctorName(name) {
  const clean = String(name || '').trim();
  if (!clean) return;
  activeDoctorName = clean;
  if (introCompleted) {
    setBubbleText(`Hola, soy el asistente de ${activeDoctorName}. ¿Cómo te ayudo hoy?`);
  }
}

function startIdleLoop(hostEl) {
  if (!hostEl) return;
  if (gsapCtx) {
    gsapCtx.revert();
    gsapCtx = null;
  }

  const is3D = Boolean(hostEl.querySelector('[data-mascot-mode="3d"]'));

  if (is3D) {
    gsapCtx = gsap.context(() => {
      const root = hostEl.querySelector('[data-part="root"]');
      const halo = hostEl.querySelector('[data-part="halo"]');
      const aura = hostEl.querySelector('[data-part="aura"]');

      if (root) {
        gsap.to(root, {
          scaleY: 1.038,
          scaleX: 0.982,
          y: -4.5,
          transformOrigin: '50% 95%',
          duration: 1.45,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.fromTo(
          root,
          { rotation: -2.2 },
          {
            rotation: 2.2,
            transformOrigin: '50% 92%',
            duration: 2.3,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );

        const qRotY = gsap.quickTo(root, 'rotateY', { duration: 0.3, ease: 'power2.out' });
        const qRotX = gsap.quickTo(root, 'rotateX', { duration: 0.3, ease: 'power2.out' });
        const qShiftX = gsap.quickTo(root, 'x', { duration: 0.3, ease: 'power2.out' });

        pointerHandler = (e) => {
          if (!document.body.contains(hostEl)) return;
          const rect = hostEl.getBoundingClientRect();
          if (!rect.width) return;
          const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 260));
          const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 260));
          qRotY(dx * 14);
          qRotX(-dy * 8);
          qShiftX(dx * 5);
        };
        window.addEventListener('pointermove', pointerHandler, { passive: true });
      }

      if (halo) {
        gsap.to(halo, {
          scale: 1.09,
          opacity: 0.34,
          duration: 1.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (aura) {
        gsap.to(aura, {
          scaleX: 0.9,
          opacity: 0.14,
          duration: 1.45,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, hostEl);
    return;
  }

  const svgEl = hostEl.querySelector('svg');
  if (!svgEl) return;
  const pivot = PIVOTS[activeSpecies] || PIVOTS.gato;

  gsapCtx = gsap.context(() => {
    const body = svgEl.querySelector('[data-part="body"]');
    const head = svgEl.querySelector('[data-part="head"]');
    const ears = svgEl.querySelector('[data-part="ears"]');
    const tail = svgEl.querySelector('[data-part="tail"]');
    const aura = svgEl.querySelector('[data-part="aura"]');
    const eyes = svgEl.querySelector('[data-part="eyes"]');

    if (body) {
      gsap.to(body, {
        scaleY: 1.035,
        scaleX: 0.985,
        svgOrigin: '110 150',
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    if (head) {
      gsap.to(head, {
        rotation: 3.5,
        y: -2.5,
        svgOrigin: pivot.head,
        duration: 1.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    if (ears) {
      const earTl = gsap.timeline({ repeat: -1, repeatDelay: 2.0 });
      earTl
        .to(ears, { rotation: 8, svgOrigin: pivot.ears, duration: 0.14, ease: 'power2.out' })
        .to(ears, { rotation: -4, svgOrigin: pivot.ears, duration: 0.14, ease: 'power2.inOut' })
        .to(ears, { rotation: 0, svgOrigin: pivot.ears, duration: 0.18, ease: 'power2.out' });
    }

    if (tail) {
      const fast = activeSpecies === 'perro' || activeSpecies === 'pato';
      gsap.fromTo(
        tail,
        { rotation: -10, svgOrigin: pivot.tail },
        {
          rotation: fast ? 20 : 14,
          svgOrigin: pivot.tail,
          duration: fast ? 0.35 : 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );
    }

    if (aura) {
      gsap.to(aura, {
        scaleX: 0.92,
        opacity: 0.12,
        svgOrigin: '110 156',
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    if (eyes) {
      const moveEyeX = gsap.quickTo(eyes, 'x', { duration: 0.2, ease: 'power2.out' });
      const moveEyeY = gsap.quickTo(eyes, 'y', { duration: 0.2, ease: 'power2.out' });
      pointerHandler = (e) => {
        if (!document.body.contains(svgEl)) return;
        const rect = svgEl.getBoundingClientRect();
        if (!rect.width) return;
        const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 240));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 240));
        moveEyeX(dx * 3);
        moveEyeY(dy * 2);
      };
      window.addEventListener('pointermove', pointerHandler, { passive: true });
    }
  }, svgEl);

  const scheduleBlink = () => {
    blinkTimer = setTimeout(() => {
      const eyes = svgEl.querySelector('[data-part="eyes"]');
      if (eyes && document.body.contains(svgEl)) {
        gsap.to(eyes, {
          scaleY: 0.1,
          svgOrigin: pivot.eyes,
          duration: 0.08,
          yoyo: true,
          repeat: 1,
          ease: 'power1.inOut',
        });
        scheduleBlink();
      }
    }, 2200 + Math.random() * 2400);
  };
  scheduleBlink();
}

export function playHeroMascotIntro({ doctorName } = {}) {
  if (doctorName) activeDoctorName = doctorName.trim();
  if (!activeContainer) return;

  const is3D = Boolean(activeContainer.querySelector('[data-mascot-mode="3d"]'));
  const stageMotion = activeContainer.querySelector('[data-part="stage-motion"]');
  const pawLeft = activeContainer.querySelector('[data-part="paw-left"]');
  const pawRight = activeContainer.querySelector('[data-part="paw-right"]');
  const head = activeContainer.querySelector('[data-part="head"]');
  const bubble = document.getElementById('client-mascot-bubble');
  const voiceAction = document.getElementById('client-action-voice');
  const textAction = document.getElementById('client-action-text');
  const skipHint = document.getElementById('client-intro-skip-hint');
  const pivot = PIVOTS[activeSpecies] || PIVOTS.gato;

  if (introTl) {
    introTl.kill();
    introTl = null;
  }
  introCompleted = false;

  const originProp = is3D ? { transformOrigin: '50% 94%' } : { svgOrigin: '110 150' };

  if (stageMotion) gsap.set(stageMotion, { scale: 0.48, y: 26, opacity: 0, ...originProp });
  if (bubble) gsap.set(bubble, { opacity: 0, y: 8, scale: 0.94 });
  if (voiceAction) gsap.set(voiceAction, { opacity: 0, y: 14, pointerEvents: 'none' });
  if (textAction) gsap.set(textAction, { opacity: 0, y: 14, pointerEvents: 'none' });
  if (skipHint) skipHint.classList.remove('hidden');

  setBubbleText(`Hola, soy el asistente de ${activeDoctorName}`);

  introTl = gsap.timeline({
    onComplete: () => {
      introCompleted = true;
      if (voiceAction) gsap.set(voiceAction, { opacity: 1, y: 0, pointerEvents: 'auto' });
      if (textAction) gsap.set(textAction, { opacity: 1, y: 0, pointerEvents: 'auto' });
      if (skipHint) skipHint.classList.add('hidden');
      setBubbleText(`Hola, soy el asistente de ${activeDoctorName}. ¿Cómo te ayudo hoy?`);
      startIdleLoop(activeContainer);
    },
  });

  // 1. Acercamiento caminando hacia la pantalla (0.0s -> 0.78s)
  if (stageMotion) {
    introTl
      .to(stageMotion, { opacity: 1, scale: 0.72, y: 13, rotation: -5, ...originProp, duration: 0.24, ease: 'power1.out' })
      .to(stageMotion, { scale: 0.92, y: 3, rotation: 5, ...originProp, duration: 0.24, ease: 'power1.inOut' })
      .to(stageMotion, { scale: 1.04, y: -4, rotation: -2, ...originProp, duration: 0.18, ease: 'power2.out' })
      .to(stageMotion, { scale: 1, y: 0, rotation: 0, ...originProp, duration: 0.14, ease: 'power1.inOut' });
  }

  // 2. Globo de saludo
  if (bubble) {
    introTl.to(bubble, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'back.out(1.6)' }, '-=0.1');
  }

  // 3. Señala izquierda -> aparece micrófono
  introTl.call(() => setBubbleText('Puedes hablarme aquí'), null, '+=0.25');
  if (is3D && stageMotion) {
    introTl.to(stageMotion, { x: -14, rotation: -7, rotateY: -14, scale: 1.03, ...originProp, duration: 0.3, ease: 'back.out(1.5)' }, '<');
  } else {
    if (pawLeft) introTl.to(pawLeft, { rotation: 28, x: -12, y: 4, svgOrigin: pivot.pawL, duration: 0.28, ease: 'back.out(1.7)' }, '<');
    if (head) introTl.to(head, { rotation: -7, svgOrigin: pivot.head, duration: 0.25, ease: 'power2.out' }, '<');
  }
  if (voiceAction) {
    introTl.to(voiceAction, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.34, ease: 'power2.out' }, '<0.08');
  }

  // 4. Señala derecha -> aparece cuadro de texto
  introTl.call(() => setBubbleText('O también puedes escribir si gustas'), null, '+=0.38');
  if (is3D && stageMotion) {
    introTl.to(stageMotion, { x: 14, rotation: 7, rotateY: 14, scale: 1.03, ...originProp, duration: 0.32, ease: 'back.out(1.5)' }, '<');
  } else {
    if (pawLeft) introTl.to(pawLeft, { rotation: 0, x: 0, y: 0, svgOrigin: pivot.pawL, duration: 0.24, ease: 'power2.inOut' }, '<');
    if (pawRight) introTl.to(pawRight, { rotation: -28, x: 12, y: 4, svgOrigin: pivot.pawR, duration: 0.28, ease: 'back.out(1.7)' }, '<0.04');
    if (head) introTl.to(head, { rotation: 7, svgOrigin: pivot.head, duration: 0.25, ease: 'power2.out' }, '<');
  }
  if (textAction) {
    introTl.to(textAction, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.34, ease: 'power2.out' }, '<0.08');
  }

  // 5. Vuelve centrado y listo
  if (is3D && stageMotion) {
    introTl.to(stageMotion, { x: 0, rotation: 0, rotateY: 0, scale: 1, ...originProp, duration: 0.28, ease: 'power2.inOut' }, '+=0.35');
  } else {
    if (pawRight) introTl.to(pawRight, { rotation: 0, x: 0, y: 0, svgOrigin: pivot.pawR, duration: 0.25, ease: 'power2.inOut' }, '+=0.35');
    if (head) introTl.to(head, { rotation: 0, svgOrigin: pivot.head, duration: 0.25, ease: 'power2.inOut' }, '<');
  }
}

export function skipHeroMascotIntro() {
  if (introTl && !introCompleted) {
    introTl.progress(1);
  }
}

export function mountPetMascot(container, initialSpecies = 'gato', { playIntro = true, doctorName = '' } = {}) {
  if (!container) return;
  activeContainer = container;
  activeSpecies = normalizeSpeciesKey(initialSpecies);
  if (doctorName) activeDoctorName = doctorName.trim();
  container.dataset.species = activeSpecies;
  container.innerHTML = getPetSilhouetteSvg(activeSpecies);
  if (playIntro) {
    playHeroMascotIntro({ doctorName: activeDoctorName });
  } else {
    introCompleted = true;
    startIdleLoop(container);
  }
}

export function mountCompanionMascot(container, species = activeSpecies) {
  if (!container) return;
  const key = normalizeSpeciesKey(species);
  companionContainers.add(container);
  container.dataset.species = key;
  container.innerHTML = getPetSilhouetteSvg(key);
  const motion = container.querySelector('[data-part="stage-motion"]');
  if (motion) {
    gsap.killTweensOf(motion);
    gsap.to(motion, {
      y: -3.5,
      rotation: 2,
      transformOrigin: '50% 92%',
      duration: 1.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }
}

export function setPetMascotSpecies(species) {
  const next = normalizeSpeciesKey(species);
  companionContainers.forEach((el) => {
    if (document.body.contains(el)) mountCompanionMascot(el, next);
  });

  if (!activeContainer) {
    activeSpecies = next;
    return;
  }
  if (next === activeSpecies && activeContainer.firstElementChild) return;

  const wasInIntro = Boolean(introTl && !introCompleted);
  clearAnimations();

  activeSpecies = next;
  activeContainer.dataset.species = next;
  activeContainer.innerHTML = getPetSilhouetteSvg(next);

  if (wasInIntro) {
    playHeroMascotIntro({ doctorName: activeDoctorName });
  } else {
    const voiceAction = document.getElementById('client-action-voice');
    const textAction = document.getElementById('client-action-text');
    if (voiceAction) gsap.set(voiceAction, { opacity: 1, y: 0, pointerEvents: 'auto' });
    if (textAction) gsap.set(textAction, { opacity: 1, y: 0, pointerEvents: 'auto' });
    introCompleted = true;
    startIdleLoop(activeContainer);
  }
}

export function setPetMascotState(state = 'idle') {
  activeState = state;
  if (!activeContainer) return;

  const is3D = Boolean(activeContainer.querySelector('[data-mascot-mode="3d"]'));
  const stageMotion = activeContainer.querySelector('[data-part="stage-motion"]');
  const pawLeft = activeContainer.querySelector('[data-part="paw-left"]');
  const pawRight = activeContainer.querySelector('[data-part="paw-right"]');
  const halo = activeContainer.querySelector('[data-part="halo"]');
  const pivot = PIVOTS[activeSpecies] || PIVOTS.gato;
  const originProp = is3D ? { transformOrigin: '50% 94%' } : { svgOrigin: '110 150' };
  if (!stageMotion) return;

  activeContainer.dataset.mascotState = state;
  gsap.killTweensOf(stageMotion);

  if (state === 'typing') {
    gsap.to(stageMotion, {
      rotation: is3D ? 6 : 3,
      rotateY: is3D ? 10 : 0,
      x: is3D ? 8 : 0,
      y: -3,
      scale: 1.03,
      ...originProp,
      duration: 0.24,
      ease: 'power2.out',
    });
    if (pawRight) gsap.to(pawRight, { rotation: -16, x: 6, svgOrigin: pivot.pawR, duration: 0.22, ease: 'power2.out' });
    if (pawLeft) gsap.to(pawLeft, { rotation: 0, x: 0, svgOrigin: pivot.pawL, duration: 0.2 });
  } else if (state === 'listening') {
    gsap.to(stageMotion, {
      scale: 1.06,
      x: is3D ? -6 : 0,
      rotation: is3D ? -4 : 0,
      y: -7,
      ...originProp,
      duration: 0.38,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
    if (halo) gsap.to(halo, { scale: 1.24, opacity: 0.46, duration: 0.35 });
    if (pawLeft) gsap.to(pawLeft, { rotation: 20, x: -7, svgOrigin: pivot.pawL, duration: 0.22, ease: 'power2.out' });
    if (pawRight) gsap.to(pawRight, { rotation: 0, x: 0, svgOrigin: pivot.pawR, duration: 0.2 });
  } else if (state === 'happy') {
    const hop = gsap.timeline();
    hop
      .to(stageMotion, { y: -15, scaleY: 1.08, scaleX: 0.94, ...originProp, duration: 0.16, ease: 'power2.out' })
      .to(stageMotion, { y: 0, scaleY: 0.94, scaleX: 1.06, ...originProp, duration: 0.13, ease: 'power2.in' })
      .to(stageMotion, { y: 0, scaleY: 1, scaleX: 1, ...originProp, duration: 0.26, ease: 'elastic.out(1, 0.5)' });
  } else {
    gsap.to(stageMotion, {
      x: 0,
      y: 0,
      rotation: 0,
      rotateY: 0,
      scale: 1,
      ...originProp,
      duration: 0.28,
      ease: 'power2.out',
    });
    if (halo) gsap.to(halo, { scale: 1, opacity: 0.24, duration: 0.3 });
    if (pawLeft) gsap.to(pawLeft, { rotation: 0, x: 0, y: 0, svgOrigin: pivot.pawL, duration: 0.24 });
    if (pawRight) gsap.to(pawRight, { rotation: 0, x: 0, y: 0, svgOrigin: pivot.pawR, duration: 0.24 });
  }
}

// Saludo breve al médico cuando inicia sesión (3B)
export function showVetWelcomeSplash({ species = 'gato', doctorName = 'Doctor/a', onComplete } = {}) {
  const key = normalizeSpeciesKey(species);
  const pivot = PIVOTS[key] || PIVOTS.gato;
  const existing = document.getElementById('vet-welcome-splash');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'vet-welcome-splash';
  overlay.className = 'vet-welcome-splash';
  overlay.innerHTML = `
    <div class="vet-welcome-card">
      <div class="vet-welcome-bubble">Hola, <strong>${doctorName}</strong>. Preparando tu box clínico...</div>
      <div class="vet-welcome-mascot">${getPetSilhouetteSvg(key)}</div>
      <span class="vet-welcome-skip">Toca para entrar ahora</span>
    </div>
  `;
  document.body.appendChild(overlay);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.22,
      onComplete: () => {
        overlay.remove();
        if (typeof onComplete === 'function') onComplete();
      },
    });
  };

  overlay.addEventListener('click', finish);

  const is3D = Boolean(overlay.querySelector('[data-mascot-mode="3d"]'));
  const stageMotion = overlay.querySelector('[data-part="stage-motion"]');
  const pawRight = overlay.querySelector('[data-part="paw-right"]');
  const originProp = is3D ? { transformOrigin: '50% 94%' } : { svgOrigin: '110 150' };

  const tl = gsap.timeline({ onComplete: finish });
  tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.2 });
  if (stageMotion) {
    tl.fromTo(stageMotion, { scale: 0.65, y: 20, opacity: 0, ...originProp }, { scale: 1, y: 0, opacity: 1, duration: 0.42, ease: 'back.out(1.6)' }, '<');
  }
  if (is3D && stageMotion) {
    tl.to(stageMotion, { rotation: -7, ...originProp, duration: 0.16, ease: 'sine.inOut' })
      .to(stageMotion, { rotation: 7, ...originProp, duration: 0.16, ease: 'sine.inOut' })
      .to(stageMotion, { rotation: 0, ...originProp, duration: 0.18, ease: 'power2.out' });
  } else if (pawRight) {
    tl.to(pawRight, { rotation: -34, x: 8, svgOrigin: pivot.pawR, duration: 0.16, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  }
  tl.to({}, { duration: 0.35 });
}

export function getActivePetMascotState() {
  return { species: activeSpecies, state: activeState };
}

// === RECOLOREO SELECTIVO DE TRAJES 3D (GATO, PERRO, PATO) ===
const _SCRUB_HUE_RULES = {
  gato:  { ranges: [[80, 185]],          minS: 0.18, minL: 0.10, maxL: 0.90, minY: 0.30, maxY: 1.00 },
  perro: { ranges: [[275, 359]],         minS: 0.20, minL: 0.12, maxL: 0.88, minY: 0.44, maxY: 0.98 },
  pato:  { ranges: [[295, 359], [0, 8]], minS: 0.20, minL: 0.12, maxL: 0.88, minY: 0.42, maxY: 0.92 },
};
const _recolorCache = new Map();

function _hexToHsl(hex) {
  const clean = String(hex || '#4a7c59').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function _rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function _hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(h + 1 / 3) * 255),
    Math.round(hue2rgb(h) * 255),
    Math.round(hue2rgb(h - 1 / 3) * 255),
  ];
}

function _hueWeight(h, ranges, feather = 12) {
  let best = 0;
  for (const [minH, maxH] of ranges) {
    if (h < minH || h > maxH) continue;
    let w = 1;
    if (minH > 0 && h < minH + feather) w = Math.min(w, (h - minH) / feather);
    if (maxH < 359 && h > maxH - feather) w = Math.min(w, (maxH - h) / feather);
    if (w > best) best = w;
  }
  return Math.max(0, Math.min(1, best));
}

export function getRecolored3DMascotUrl(speciesKey, hexColor) {
  const baseUrl = get3DMascotUrl(speciesKey);
  const rule = _SCRUB_HUE_RULES[speciesKey];
  if (!baseUrl || !rule || !hexColor) return Promise.resolve(baseUrl);

  const cacheKey = `${speciesKey}:${String(hexColor).toLowerCase()}`;
  if (_recolorCache.has(cacheKey)) {
    return Promise.resolve(_recolorCache.get(cacheKey));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        const [targetH, targetS] = _hexToHsl(hexColor);
        const minRow = Math.floor(canvas.height * (rule.minY ?? 0));
        const maxRow = Math.ceil(canvas.height * (rule.maxY ?? 1));

        for (let y = minRow; y < maxRow; y++) {
          const rowOff = y * canvas.width * 4;
          for (let x = 0; x < canvas.width; x++) {
            const i = rowOff + x * 4;
            if (d[i + 3] < 20) continue;
            const [h, s, l] = _rgbToHsl(d[i], d[i + 1], d[i + 2]);
            if (s < rule.minS || l < rule.minL || l > rule.maxL) continue;
            const w = _hueWeight(h, rule.ranges, 12);
            if (w <= 0) continue;
            const newS = Math.max(0.18, Math.min(0.88, s * 0.65 + targetS * 0.55));
            const [nr, ng, nb] = _hslToRgb(targetH, newS, l);
            d[i]     = Math.round(d[i]     * (1 - w) + nr * w);
            d[i + 1] = Math.round(d[i + 1] * (1 - w) + ng * w);
            d[i + 2] = Math.round(d[i + 2] * (1 - w) + nb * w);
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        _recolorCache.set(cacheKey, dataUrl);
        resolve(dataUrl);
      } catch (_) {
        resolve(baseUrl);
      }
    };
    img.onerror = () => resolve(baseUrl);
    img.src = baseUrl;
  });
}
