import { createFileRoute } from "@tanstack/react-router";

import { publicHead } from "#/lib/seo";

import Room from "./-components/room";

export const Route = createFileRoute("/room/1")({
  component: () => <Room number={1} />,
  head: () =>
    publicHead("/room/1", "Room 1: Fact or Opinion", "Tell facts from opinions to escape the first Misprint room."),
});
