import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import useSWR from "swr";

import AwardList from "#/components/award-list";
import LoadError from "#/components/load-error";
import Loading from "#/components/loading";
import PageText from "#/components/page-text";
import RoomList from "#/components/room-list";
import { fetchText } from "#/lib/client";
import { nextStep } from "#/lib/progress";
import { publicHead } from "#/lib/seo";

export const Route = createFileRoute("/play")({
  component: Page,
  head: () => publicHead("/play", "How to Play", "How the three Misprint escape rooms work and how you earn points."),
});

function Page() {
  const hydrated = useHydrated();
  const { data: text, error, isValidating, mutate } = useSWR("/assets/intro.md", fetchText);
  if (error && text === undefined) return <LoadError pending={isValidating} onRetry={() => void mutate()} />;
  if (text === undefined) return <Loading />;

  const step = nextStep();

  return (
    <main>
      <h1 className={"headline mb-3"}>How to Play</h1>
      <PageText>{text}</PageText>
      <Link className={"btn btn-primary btn-lg px-4 mt-3"} to={step.to}>
        {step.label}
      </Link>

      <h2 className={"headline h4 mt-5 mb-3"}>Escape Rooms</h2>
      <RoomList hydrated={hydrated} />

      <h2 className={"headline h4 mt-5 mb-3"}>End Awards</h2>
      <AwardList />
    </main>
  );
}
