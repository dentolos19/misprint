import { Link, useHydrated } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import useSWR from "swr";

import LoadError from "#/components/load-error";
import Loading from "#/components/loading";
import QuestionCard from "#/components/question-card";
import RoomClosed from "#/components/room-closed";
import RoomIcon from "#/components/room-icon";
import RoomTrail from "#/components/room-trail";
import StatusPage from "#/components/status-page";
import { fetchJson } from "#/lib/client";
import { nextStep } from "#/lib/progress";
import { loadQuestions, type Question } from "#/lib/questions";
import {
  answerQuestion,
  nextQuestion,
  restoreRoom,
  type RoomNumber,
  ROOMS,
  type RoomState,
  saveRoom,
  startRoom,
} from "#/lib/rooms";
import settings from "#/lib/settings";
import { focusOnMount, pickRandom } from "#/lib/utils";

const textOf = (question: Question) => question.text;
// Room 2 takes turns between one headline to judge and three to choose from.
const kindOf = (question: Question) => question.headlines !== undefined;

export default function Room({ number }: { number: RoomNumber }) {
  const hydrated = useHydrated();
  const { data: questions, error, isValidating, mutate } = useSWR(`room${number}`, loadQuestions[number]);

  if (!hydrated) return <Loading />;
  if ((error && !questions) || questions?.length === 0)
    return <LoadError pending={isValidating} onRetry={() => void mutate()} />;
  if (!questions) return <Loading />;

  return <Game number={number} questions={questions} />;
}

function Game({ number, questions }: { number: RoomNumber; questions: Question[] }) {
  const details = ROOMS[number];
  // Finishing the room completes it, so whether it can be played is only decided when the page opens.
  const [closed] = useState(() => {
    if (settings.isCompleted(number)) return "completed";
    if (number !== settings.nextRoom) return "locked";
  });
  const [room, setRoom] = useState(
    () => restoreRoom(details, settings.attempt(number), questions, textOf) ?? startRoom(details, questions),
  );
  const [round, setRound] = useState(1);
  const [leaving, setLeaving] = useState(false);

  const { data: tips } = useSWR<string[]>("/database/tips.json", fetchJson);
  const tip = useMemo(() => (tips ? pickRandom(tips) : undefined), [tips]);

  if (closed === "completed")
    return <RoomClosed title={`Room ${number} Complete`}>You have already completed this room.</RoomClosed>;
  if (closed === "locked")
    return <RoomClosed title={`Room ${number} Is Locked`}>Complete the earlier rooms to open this one.</RoomClosed>;
  if (leaving) return <RoomOver number={number} room={room} />;

  const atRisk = !room.finished && room.points - details.penalty < 100;

  const answerHandler = (correct: boolean) => {
    const answered = answerQuestion(details, room, correct);
    if (answered.finished) {
      const missed = answered.missed.at(-1);
      const { answer, text } = missed ?? answered.question;
      settings.completeRoom(number, { answer, caught: !missed, points: answered.points, text });
    } else settings.saveAttempt(number, saveRoom(answered, textOf));
    setRoom(answered);
  };

  const nextHandler = () => {
    if (room.finished) {
      setLeaving(true);
      return;
    }
    const next = nextQuestion(room, questions, kindOf);
    settings.saveAttempt(number, saveRoom(next, textOf));
    setRoom(next);
    setRound(round + 1);
  };

  return (
    <main>
      <div className={"d-flex align-items-center gap-3 mb-3"}>
        <RoomIcon number={number} size={52} />
        <div className={"flex-grow-1"}>
          <p className={"small fw-semibold text-body-secondary mb-0"}>Room {number}</p>
          <h1 className={"headline h3 mb-0"}>{details.name}</h1>
        </div>
        <p className={"text-end text-body-secondary lh-sm mb-0"}>
          <strong className={`headline points d-block fs-3 ${atRisk ? "text-primary" : "text-body"}`}>
            {room.points}
          </strong>
          <span className={"small"}>points</span>
        </p>
      </div>
      <div className={"meter d-flex gap-1 mb-2"} aria-hidden>
        {Array.from({ length: details.questions }, (_, index) => (
          <span key={index} className={index < room.count ? "filled" : undefined} />
        ))}
      </div>
      <div className={"d-flex flex-wrap justify-content-between column-gap-3 small text-body-secondary"}>
        <span>
          {room.count} of {details.questions} correct
        </span>
        {/* Takes the place of the cost, so the card does not move when it appears. */}
        <span className={atRisk ? "fw-semibold text-primary" : undefined} role="status">
          {atRisk ? "A wrong answer ends this room." : `A wrong answer costs ${details.penalty} points.`}
        </span>
      </div>
      <div key={round} className={`round${round > 1 ? " round-enter" : ""}`}>
        <QuestionCard
          question={room.question}
          result={room.result}
          focusTitle={round > 1}
          onAnswer={answerHandler}
          action={
            <button type="button" className={"btn btn-primary btn-lg w-100"} ref={focusOnMount} onClick={nextHandler}>
              {room.finished ? "Finish Room" : "Next Question"}
            </button>
          }
        />
      </div>
      {tip && (
        <p className={"mt-4 mb-0 text-body-secondary"}>
          <strong>Tip</strong>: {tip}
        </p>
      )}
    </main>
  );
}

function RoomOver({ number, room }: { number: RoomNumber; room: RoomState<Question> }) {
  const details = ROOMS[number];
  const step = nextStep();
  const endedEarly = room.count < details.questions;
  // Room 1 gives every fact the same reason, so each reason is only written once.
  const reasons = room.missed.map(({ explanation }) => explanation);

  return (
    <StatusPage
      focusTitle
      icon={<RoomIcon number={number} size={88} />}
      title={`Room ${number} ${endedEarly ? "Over" : "Complete"}`}
      action={
        <Link className={"btn btn-primary btn-lg"} to={step.to}>
          {step.label}
        </Link>
      }
      details={
        room.missed.length > 0 && (
          <section className={"mt-5 text-start"}>
            <h2 className={"headline h4 mb-3"}>What Got Past You</h2>
            <ul className={"list-group"}>
              {room.missed.map(({ answer, text }, index) => (
                <li key={text} className={"list-group-item py-3"}>
                  <h3 className={"headline h5 mb-1"}>{text}</h3>
                  <p className={"mb-0"}>
                    The answer is <strong>{answer}</strong>.{" "}
                    {reasons.indexOf(reasons[index]) === index && (
                      <span className={"text-body-secondary"}>{reasons[index]}</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )
      }
    >
      <p>
        {endedEarly && "The room ended because its points fell below 100. "}
        You kept <strong>{room.points}</strong> of {details.points} points. Your total score is{" "}
        <strong>{settings.score}</strong>.
      </p>
      <RoomTrail hydrated className={"justify-content-center fs-6"} />
    </StatusPage>
  );
}
