import { Fragment, useLayoutEffect, useRef, useState } from "react";

/** A headline printed wrong: its middle line, or the last of two, has slid sideways. */
export default function Slipped({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [slipped, setSlipped] = useState<boolean[]>([]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const tops = Array.from(element.children, (word) => (word as HTMLElement).offsetTop);
      const lines = [...new Set(tops)];
      const line = lines[Math.floor(lines.length / 2)];
      setSlipped(tops.map((top) => top === line));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [children]);

  return (
    <span className={"d-block"} ref={ref}>
      {children.split(" ").map((word, index) => (
        // The words of a headline never change places.
        <Fragment key={index}>
          {index > 0 && " "}
          <span className={slipped[index] ? "slipped" : undefined}>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}
