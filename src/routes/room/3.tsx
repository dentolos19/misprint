import { createFileRoute } from "@tanstack/react-router";

import { publicHead } from "#/lib/seo";

import Room from "./-components/room";

export const Route = createFileRoute("/room/3")({
  component: () => <Room number={3} />,
  head: () =>
    publicHead(
      "/room/3",
      "Room 3: Fake News",
      "Read whole stories and decide which are fake to escape the last Misprint room.",
    ),
});
