import { empresa } from "@/config/empresa";

export function Marca() {
  return (
    <span className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight [font-stretch:112%] sm:text-2xl">
      <svg viewBox="0 0 24 32" className="h-9 w-auto shrink-0" aria-hidden="true">
        <path
          d="M13 0c1 6 9 10 9 20a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3 5 3-4 5-9 4-15ZM12 17c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8Z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
      {empresa.nombre}
    </span>
  );
}
