import { createFileRoute } from "@tanstack/react-router";

import { publicHead } from "#/lib/seo";

import Room from "./-components/room";

export const Route = createFileRoute("/room/2")({
  component: () => <Room number={2} />,
  head: () =>
    publicHead("/room/2", "Room 2: Fake Headlines", "Pick out the fake headlines to escape the second Misprint room."),
});
