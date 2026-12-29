import type { RoomNumber } from "#/lib/rooms";

// Each icon is a page with one part printed out of place: what the player looks for in that room.
const PARTS: Record<RoomNumber, React.ReactNode> = {
  1: (
    <>
      <path d="M18 20h52v18H18zM18 60h52v18H18z" fill="#fff" />
      <path d="M28 41h52v16H28z" fill="#212529" />
      <path d="M26 29h30M26 69h22" stroke="#b9c6d6" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 45h9v6l-5 4v-4h-4zM52 45h9v6l-5 4v-4h-4z" fill="#fff" />
    </>
  ),
  2: (
    <>
      <path d="M16 20h54v16H16zM16 60h54v16H16z" fill="#fff" />
      <path d="M27 40h54v16H27z" fill="#212529" />
      <path d="M24 28h38M24 68h38" stroke="#212529" strokeWidth="6" />
      <path d="M35 48h38" stroke="#fff" strokeWidth="6" />
    </>
  ),
  3: (
    <>
      <path d="M18 14h50v14H18zM18 66h50v16H18z" fill="#fff" />
      <path d="M28 31h54v32H28z" fill="#212529" />
      <path d="m32 59 13-16 10 11 7-8 14 13z" fill="#fff" />
      <circle cx="67" cy="40" r="4" fill="#fff" />
      <path d="M26 21h32M26 74h22" stroke="#b9c6d6" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
};

export default function RoomIcon({ number, size = 48 }: { number: RoomNumber; size?: number }) {
  return (
    <svg className={"flex-shrink-0"} viewBox="0 0 96 96" width={size} height={size} aria-hidden>
      <rect width="96" height="96" rx="20" fill="#d80054" />
      {PARTS[number]}
    </svg>
  );
}
