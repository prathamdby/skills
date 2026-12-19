import paths from "./icons.json";

// Hugeicons Stroke Rounded. See public/hugeicons-license.txt.
export function Icon({
  name,
  size = 18,
  stroke = 1.6,
}: {
  name: string;
  size?: number;
  stroke?: number;
}) {
  const path = Object.hasOwn(paths, name) ? paths[name as keyof typeof paths] : paths.SourceCode;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={stroke}
    >
      <path d={path} />
    </svg>
  );
}

export function Mark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M0 28 12 4h7L7 28zm13 0L25 4h7L20 28z" />
    </svg>
  );
}
