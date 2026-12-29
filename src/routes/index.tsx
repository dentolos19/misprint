import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import useSWR from "swr";

import QuestionCard from "#/components/question-card";
import RoomList from "#/components/room-list";
import Wordmark from "#/components/wordmark";
import { hasStarted, nextStep } from "#/lib/progress";
import { FIRST_QUESTION, loadQuestions, type Question } from "#/lib/questions";
import { answerQuestion, nextQuestion, restoreRoom, ROOMS, type RoomState, saveRoom, startRoom } from "#/lib/rooms";
import { homeHead } from "#/lib/seo";
import settings from "#/lib/settings";
import { focusOnMount } from "#/lib/utils";

export const Route = createFileRoute("/")({ component: Page, head: homeHead });

const textOf = (question: Question) => question.text;

function Page() {
  const hydrated = useHydrated();
  const [room, setRoom] = useState<RoomState<Question>>();
  // Loads early, so Room 1 opens at once.
  const { data: questions } = useSWR("room1", loadQuestions[1]);
  const isNew = !hydrated || room !== undefined || !hasStarted();
  const step = hydrated ? nextStep() : ({ label: "Play", to: "/room/1" } as const);

  const answerHandler = (correct: boolean) => {
    const answered = answerQuestion(ROOMS[1], startRoom(ROOMS[1], [FIRST_QUESTION]), correct);
    settings.saveAttempt(1, saveRoom(answered, textOf));
    setRoom(answered);
  };

  // Room 1 then opens on its next question instead of the one that was just answered.
  const continueHandler = () => {
    if (!questions) return;
    const answered = restoreRoom(ROOMS[1], settings.attempt(1), questions, textOf);
    if (answered?.result) settings.saveAttempt(1, saveRoom(nextQuestion(answered, questions), textOf));
  };

  return (
    <main className={"cover my-auto py-3"}>
      <div className={"cover-columns"}>
        <div>
          <h1 className={"cover-title mb-4"}>
            <Wordmark />
          </h1>
          <p className={"fs-4 mb-4"}>Learn to spot fake news by playing through three escape rooms.</p>
          {!room && (
            <Link className={"btn btn-primary btn-lg px-5"} to={step.to}>
              {step.label}
            </Link>
          )}
        </div>
        {isNew ? (
          <QuestionCard
            question={FIRST_QUESTION}
            result={room?.result}
            onAnswer={answerHandler}
            action={
              <Link
                className={"btn btn-primary btn-lg w-100"}
                to={"/room/1"}
                ref={focusOnMount}
                onClick={continueHandler}
              >
                Continue in Room 1
              </Link>
            }
          />
        ) : (
          <RoomList hydrated />
        )}
      </div>
      {isNew && (
        <section className={"mt-5 pt-4"} aria-label="Escape rooms">
          <RoomList wide hydrated={false} />
        </section>
      )}
    </main>
  );
}
