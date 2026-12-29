import RoomIcon from "#/components/room-icon";
import { type RoomNumber, ROOMS } from "#/lib/rooms";
import settings from "#/lib/settings";

/** The three rooms in order, and how far the player is in each. */
export default function RoomList({ hydrated, wide = false }: { hydrated: boolean; wide?: boolean }) {
  return (
    <ol className={`list-unstyled mb-0 ${wide ? "room-columns" : "room-rows"}`}>
      {Object.values(ROOMS).map(({ name, number, points, summary }) => (
        <li key={number} className={"d-flex gap-3"}>
          <RoomIcon number={number} />
          <div>
            <h3 className={"headline h5 mb-1"}>{name}</h3>
            <p className={"mb-1 text-body-secondary"}>{summary}</p>
            <p className={"small fw-semibold mb-0"}>
              <RoomStatus number={number} points={points} hydrated={hydrated} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function RoomStatus({ hydrated, number, points }: { hydrated: boolean; number: RoomNumber; points: number }) {
  if (hydrated && settings.isCompleted(number)) {
    const kept = settings.story(number)?.points;
    return (
      <span className={"text-success"}>{kept === undefined ? "Completed" : `Kept ${kept} of ${points} points`}</span>
    );
  }
  if (hydrated && settings.attempt(number)) return <span className={"text-primary"}>In progress</span>;
  return `Up to ${points} points`;
}
