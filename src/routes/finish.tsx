import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import { AwardMark, AwardSteps } from "#/components/award-list";
import Loading from "#/components/loading";
import RoomClosed from "#/components/room-closed";
import Slipped from "#/components/slipped";
import Wordmark from "#/components/wordmark";
import { awardFor, nextAwardFor } from "#/lib/awards";
import { drawFrontPage, verdict } from "#/lib/front-page";
import { pageHead } from "#/lib/seo";
import settings from "#/lib/settings";

export const Route = createFileRoute("/finish")({
  component: Page,
  head: () => pageHead("Your Front Page"),
});

function Page() {
  const navigate = useNavigate();
  const hydrated = useHydrated();
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState<"busy" | "failed">();

  if (!hydrated) return <Loading />;

  if (settings.nextRoom) {
    return <RoomClosed title="No Front Page Yet">Complete all three rooms to print your front page.</RoomClosed>;
  }

  const { score } = settings;
  const award = awardFor(score);
  const nextAward = nextAwardFor(score);
  const stories = ([1, 2, 3] as const).flatMap((number) => settings.story(number) ?? []);

  const saveHandler = async () => {
    setSaving("busy");
    try {
      const url = URL.createObjectURL(await drawFrontPage(award, score, stories));
      const link = document.createElement("a");
      link.href = url;
      link.download = "misprint-front-page.png";
      link.click();
      // Safari reads the picture only after the click.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setSaving(undefined);
    } catch {
      setSaving("failed");
    }
  };

  return (
    <main className={"my-auto py-3"}>
      <h1 className={"visually-hidden"}>Your Front Page</h1>
      <article className={"front-page"}>
        <div className={"masthead d-flex justify-content-between align-items-end gap-3 pb-3"}>
          <Wordmark />
          <p className={"text-end text-body-secondary lh-sm mb-0"}>
            <strong className={"headline d-block fs-1 text-body"}>{score}</strong>
            <span className={"small"}>of 1000 points</span>
          </p>
        </div>
        <div className={"award d-flex align-items-center gap-4 py-4"}>
          <AwardMark image={award.image} large />
          <h2 className={"award-title headline mb-0"}>{award.title}</h2>
        </div>
        <div className={"stories pt-4"}>
          {stories.map((story) => (
            <section key={story.text}>
              <h3 className={"headline h4"}>{story.caught ? story.text : <Slipped>{story.text}</Slipped>}</h3>
              <p className={`fw-semibold mb-0 ${story.caught ? "text-success" : "text-primary"}`}>{verdict(story)}</p>
            </section>
          ))}
        </div>
      </article>
      <div className={"d-flex flex-wrap justify-content-center gap-2 mt-4"}>
        <button
          type="button"
          className={"btn btn-primary btn-lg"}
          disabled={saving === "busy"}
          onClick={() => void saveHandler()}
        >
          Save as Picture
        </button>
        <button type="button" className={"btn btn-outline-secondary btn-lg"} onClick={() => setConfirming(true)}>
          Play Again
        </button>
      </div>
      <p className={"text-center text-primary mt-2 mb-0"} role="status">
        {saving === "failed" && "The picture could not be saved. Try again."}
      </p>
      <div className={"mt-4 text-center"}>
        {nextAward && (
          <p className={"text-body-secondary mb-0"}>
            Reach {nextAward.minimum} points to become a {nextAward.title}.
          </p>
        )}
        <AwardSteps score={score} />
      </div>
      <Modal centered show={confirming} onHide={() => setConfirming(false)} aria-labelledby="reset-title">
        <Modal.Header closeButton>
          <Modal.Title as="h2" className={"headline h4"} id="reset-title">
            Play Again?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>This clears your score, front page, and completed rooms on this device.</Modal.Body>
        <Modal.Footer>
          <button type="button" className={"btn btn-outline-secondary"} onClick={() => setConfirming(false)}>
            Cancel
          </button>
          <button
            type="button"
            className={"btn btn-primary"}
            onClick={() => {
              settings.reset();
              void navigate({ to: "/" });
            }}
          >
            Clear and Play Again
          </button>
        </Modal.Footer>
      </Modal>
    </main>
  );
}
