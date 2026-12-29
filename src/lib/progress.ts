import settings from "#/lib/settings";

const ROOM_PATHS = { 1: "/room/1", 2: "/room/2", 3: "/room/3" } as const;

/** Where the player goes next: the first incomplete room, or the award once every room is complete. */
export function nextStep() {
  const number = settings.nextRoom;
  if (!number) return { label: "See Your Front Page", to: "/finish" } as const;
  const to = ROOM_PATHS[number];
  if (settings.attempt(number)) return { label: `Continue Room ${number}`, to } as const;
  return { label: number === 1 ? "Play" : `Open Room ${number}`, to } as const;
}

/** Whether the player has answered anything yet. */
export const hasStarted = () => settings.nextRoom !== 1 || settings.attempt(1) !== undefined;
