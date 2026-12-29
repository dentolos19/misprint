import { useState } from "react";

import Slipped from "#/components/slipped";
import type { Question } from "#/lib/questions";
import type { RoomState } from "#/lib/rooms";
import { focusOnMount } from "#/lib/utils";

/** One question. An answer stamps it, and the result and the next step take the place of the choices. */
export default function QuestionCard({
  action,
  focusTitle = false,
  onAnswer,
  question,
  result,
}: {
  /** The next step, shown once the question is answered. */
  action: React.ReactNode;
  /** Moves focus to the question, for when it replaces the control that was just used. */
  focusTitle?: boolean;
  onAnswer: (correct: boolean) => void;
  question: Question;
  result: RoomState<Question>["result"];
}) {
  const { answer, explanation, headlines, isFake, prompt, stamps, story, text } = question;
  const stamp = <Stamp isTrue={!isFake && answer !== "Opinion"}>{answer}</Stamp>;
  const title = {
    ref: focusTitle ? focusOnMount : undefined,
    tabIndex: focusTitle ? -1 : undefined,
  };

  return (
    <div
      className={"card"}
      // Holding Enter or Space would otherwise answer and skip questions unread.
      onKeyDown={(event) => event.repeat && (event.key === "Enter" || event.key === " ") && event.preventDefault()}
    >
      {result && !headlines && stamp}
      <div className={"card-body p-4"}>
        {headlines ? (
          <>
            <h2 className={"fs-6 fw-semibold text-body-secondary mb-2"} {...title}>
              {prompt}
            </h2>
            <ul className={"headlines list-unstyled mb-0"}>
              {headlines.map((headline) => (
                <li key={headline}>
                  {result ? (
                    <div className={"headline"}>
                      {headline === text ? <Slipped>{headline}</Slipped> : headline}
                      {headline === text && stamp}
                    </div>
                  ) : (
                    <button type="button" className={"headline"} onClick={() => onAnswer(headline === text)}>
                      {headline}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {!result && <p className={"fw-semibold text-body-secondary mb-2"}>{prompt}</p>}
            {story && <NewsImage alt={story.imageAlt} src={story.imageUrl} />}
            <h2 className={"question headline mb-0"} {...title}>
              {result && isFake ? <Slipped>{text}</Slipped> : text}
            </h2>
            {story && (
              <>
                <p className={"mt-3 mb-0"} style={{ whiteSpace: "pre-line" }}>
                  {story.background}
                </p>
                <div className={"checks mt-3"}>
                  <Check title="Who published it?">{story.publisher}</Check>
                  <Check title="What proof does it give?">{story.proof}</Check>
                </div>
              </>
            )}
          </>
        )}
        <div role="status">
          {result && (
            <div className={"answer mt-4 mb-3"}>
              <p className={"fs-5 mb-1"}>
                <strong className={result.correct ? "text-success" : "text-primary"}>
                  {result.correct ? "Correct." : "Not quite."}
                </strong>{" "}
                {headlines ? (
                  <span className={"visually-hidden"}>The fake headline is: {text}. </span>
                ) : (
                  <>
                    The answer is <strong>{answer}</strong>.{" "}
                  </>
                )}
                {result.lost > 0 && `You lost ${result.lost} points.`}
              </p>
              <p className={"mb-0"}>{explanation}</p>
            </div>
          )}
        </div>
        {result
          ? action
          : stamps && (
              <div className={"d-flex gap-3 mt-4"}>
                {stamps.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={"btn btn-stamp headline"}
                    onClick={() => onAnswer(label === answer)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
      </div>
    </div>
  );
}

function Stamp({ children, isTrue }: { children: string; isTrue: boolean }) {
  return (
    <div className={`stamp headline${isTrue ? " stamp-true" : ""}`} aria-hidden>
      {children}
    </div>
  );
}

/** Something a careful reader looks up. It is free to open. */
function Check({ children, title }: { children: string; title: string }) {
  return (
    <details>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

function NewsImage({ alt, src }: { alt: string; src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={"ratio ratio-16x9 bg-body-tertiary overflow-hidden mb-3"}>
      {failed ? (
        <div className={"d-flex flex-column justify-content-center align-items-center text-center p-4"}>
          <span className={"fw-semibold mb-1"}>Image unavailable.</span>
          <span className={"small text-body-secondary"}>{alt}</span>
        </div>
      ) : (
        <img className={"object-fit-contain"} alt={alt} src={src} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
