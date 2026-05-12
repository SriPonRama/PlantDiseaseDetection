const encodeSvg = (svg: string) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export const createMedicineArtwork = (label: string, accent = '#16a34a', surface = '#f0fdf4') => {
  const shortLabel = label
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${surface}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
        <linearGradient id="bottle" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${accent}" />
          <stop offset="100%" stop-color="#14532d" />
        </linearGradient>
      </defs>
      <rect width="320" height="220" rx="28" fill="url(#bg)" />
      <circle cx="250" cy="56" r="48" fill="${accent}" opacity="0.12" />
      <circle cx="60" cy="168" r="42" fill="${accent}" opacity="0.10" />
      <rect x="114" y="56" width="92" height="126" rx="26" fill="url(#bottle)" />
      <rect x="132" y="34" width="56" height="26" rx="10" fill="#0f172a" />
      <rect x="126" y="72" width="68" height="76" rx="18" fill="#f8fafc" opacity="0.95" />
      <path d="M160 86c14 12 19 23 19 35 0 16-11 30-19 30s-19-14-19-30c0-12 5-23 19-35Z" fill="${accent}" opacity="0.9" />
      <text x="160" y="181" font-family="Arial, sans-serif" font-size="22" text-anchor="middle" fill="#14532d" font-weight="700">${shortLabel}</text>
    </svg>
  `);
};

export const createLeafBackdrop = () =>
  encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="Plant backdrop">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#f0fdf4" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)" />
      <g opacity="0.16" fill="#16a34a">
        <path d="M183 602c84-135 199-193 331-179-60 106-149 189-331 179Z"/>
        <path d="M862 161c82 73 122 170 119 293-94-30-178-89-119-293Z"/>
        <path d="M842 651c-117-79-185-167-194-272 122 21 214 84 194 272Z"/>
      </g>
    </svg>
  `);
