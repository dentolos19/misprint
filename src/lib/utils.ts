export function pickRandom<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

/** A ref that moves focus to an element when it appears, for when it replaces the control that was just used. */
export const focusOnMount = (element: HTMLElement | null) => element?.focus();
