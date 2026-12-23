// Nave industrial al anochecer, dibujada para no depender de una foto.
// Cuando tengas una foto propia, sustituye este SVG por <Image fill />.
export function FondoNave() {
  return (
    <div className="absolute inset-0 -z-10" aria-hidden="true">
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
        className="size-full"
      >
        <defs>
          <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#23282d" />
            <stop offset="0.6" stopColor="#4b4f52" />
            <stop offset="0.85" stopColor="#80624f" />
          </linearGradient>
          <linearGradient id="interior" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6b3514" />
            <stop offset="1" stopColor="#c96a26" />
          </linearGradient>
          <linearGradient id="reflejo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c96a26" stopOpacity="0.5" />
            <stop offset="1" stopColor="#c96a26" stopOpacity="0" />
          </linearGradient>
          <pattern id="chapa" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 0V14" stroke="#000" strokeOpacity="0.22" strokeWidth="3" />
          </pattern>
        </defs>

        <rect width="1440" height="800" fill="url(#cielo)" />

        {/* Naves del fondo */}
        <path d="M0 560L130 520L260 560V700H0ZM1230 540L1340 505L1440 535V700H1230Z" fill="#2b2f33" />

        {/* Nave principal */}
        <path d="M120 470L700 375L1280 470V700H120Z" fill="#454a4f" />
        <path d="M120 470L700 375L1280 470V700H120Z" fill="url(#chapa)" />
        <path d="M104 474L700 376L1296 474" fill="none" stroke="#1d2023" strokeWidth="14" />

        {/* Portones: dos cerrados y uno abierto */}
        <g fill="#34383c" stroke="#1d2023" strokeWidth="6">
          <path d="M190 540H390V700H190ZM960 540H1160V700H960Z" />
          <path d="M190 566H390M190 592H390M190 618H390M190 644H390M190 670H390M960 566H1160M960 592H1160M960 618H1160M960 644H1160M960 670H1160" strokeWidth="2" />
        </g>
        <rect x="530" y="510" width="300" height="190" fill="url(#interior)" stroke="#1d2023" strokeWidth="8" />

        {/* Estanterías a contraluz */}
        <path
          d="M560 700V550M640 700V550M720 700V550M800 700V550M560 590H640M560 640H640M720 590H800M720 640H800"
          stroke="#241710"
          strokeWidth="6"
        />
        <path d="M568 562H596V587H568ZM602 612H632V637H602ZM568 668H606V700H568ZM728 564H764V587H728ZM768 614H794V637H768ZM730 662H774V700H730Z" fill="#241710" />

        {/* Suelo */}
        <rect y="700" width="1440" height="100" fill="#1f2224" />
        <path d="M534 700H826L900 800H460Z" fill="url(#reflejo)" />
      </svg>
      <div className="absolute inset-0 bg-black/45" />
    </div>
  );
}
