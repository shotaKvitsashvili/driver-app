# Dutyboard

A mock mobile app for bus drivers: see your assignments, move each one through its statuses, and confirm changes from dispatch. Built for the 49x Frontend & Mobile Engineer test task.

React Native, Expo SDK 58, Expo Router, TypeScript, Zustand. No backend. Runs on iOS, Android and in a browser.

## Run it

```bash
npm install
npx expo start
```

Press `i` for the iOS simulator, `a` for Android or `w` for the browser. Expo Go is enough.

Sign in with the **Use demo login** button, or type `driver@dutyboard.test` (or `+49 151 2345 6789`) and `bus2026`.

Checks: `npm test` (44 unit tests on the logic and the store), `npm run typecheck`, `npm run lint`.

## What is in it

The four screens from the brief: login, the assignment board (grouped by day, ordered by start time), assignment details with the itinerary, and a live status button (Not started → On the way → At pickup → In progress → Completed).

What I added, and why:

- **Change acknowledgement.** A dispatch change shows as a hazard-tape banner with old against new for each field. The job cannot be started until the driver confirms it.
- **Status from the home screen.** The next job's status button is on the board, so the most common action needs no navigation.
- **Hold to confirm, with undo.** One gesture instead of a dialog; a bump in the cab cannot trigger it. Each step can be undone for 8 seconds.
- **Updates tab.** What is waiting for review, and a history of everything acknowledged, with its time.
- **Running late, navigate, call dispatch.** One tap each, from the job's details.
- **Dispatcher simulator** (Menu). Stands in for the backend: retime a job, swap the bus, add a job, cancel a job, reset the demo data.
- **Light and dark themes** (Menu → Appearance), remembered across restarts.

Pull to refresh on the board and Updates only shows the spinner; it marks where a real request would go.

## Design

A station departure board: one signal yellow, split-flap tiles for times, a condensed typeface. Drivers already read boards like this at a glance.

- Yellow means "act here". Hazard tape means exactly one thing: dispatch changed something.
- The start time is the largest thing on every screen.
- Every tap target is at least 56 pt tall; the status button is 72 pt.
- No icon library; the only icons are the three in the tab bar.

## Key decisions and trade-offs

- **Operator time, not phone time.** Times are shown as the wall-clock time in the ISO string (`+01:00`), so 05:20 is 05:20 at the depot wherever the phone is. Trade-off: the offset is one fixed constant; a real system should send an IANA zone for daylight saving.
- **Jobs that cross midnight** belong to the day they start, marked `+1`, and stay on the board after midnight until completed.
- **Driver state is separate from dispatch data.** A dispatch update never resets the driver's status, and a second change before the first is confirmed is still compared with the last version the driver saw.
- **Acknowledgements are tied to a revision** (`updatedAt`) and keep a small snapshot, so the history still reads correctly after the job is gone.
- **Zustand with `persist` on AsyncStorage.** It works on native and web. Trade-off: the session is not in secure storage, which is acceptable only because there is no real token.
- **Logic is pure and outside React** (`src/lib`), which is what the unit tests cover.
- **Data shape.** The brief's shape is kept, plus `notes`, `cancelled`, a `transfer` type and a top-level `dispatch` contact. Seed dates are stored as day offsets, so the demo always has jobs today.

## Edge cases

- No assignments: the board shows an empty state.
- Restart: session, statuses, unconfirmed changes and acknowledgements are restored, with no flash of the login screen.
- A job across midnight: as described above.
- A cancelled job stays on the board, struck through, until the driver confirms it.

## What I left out

- Component and end-to-end tests.
- Real sync: no offline queue, conflict handling or push notifications.
- Localisation and tablet layouts.
- Time guards: a driver can start tomorrow's job today.

## What I would do next

1. An end-to-end test of the status flow and the change acknowledgement.
2. A real API with an offline queue.
3. Push notifications for dispatch changes, opening on the change card.

## One decision I would change with more time

A status change is final the moment the driver holds the button. With a real backend that is wrong: the phone may have no signal in a depot or a tunnel. I would make each status change an event in an outbox that syncs when it can, and show its state (sent or waiting) next to the status.

## AI use

Built with Claude Code, as the brief allows. I set the direction, reviewed the code and can explain every part of it.
