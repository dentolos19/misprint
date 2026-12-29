/** The name as it is drawn in the banner, where the second half has slipped out of line. */
export default function Wordmark() {
  return (
    <>
      <span className={"visually-hidden"}>Misprint</span>
      <span className={"headline wordmark"} aria-hidden>
        Mis<span>print</span>
      </span>
    </>
  );
}
