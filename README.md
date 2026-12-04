# Dutyboard

A mock mobile app for bus drivers: see your assignments, move each one through its statuses, and confirm changes from dispatch. Built for the 49x Frontend & Mobile Engineer test task.

React Native, Expo SDK 58, Expo Router, TypeScript. No backend. Runs on iOS, Android and in a browser.

## Run it

```bash
npm install
npx expo start
```

Then press `w` for the browser or `i` for the iOS simulator (Expo Go is enough; there is no custom native code).

Sign in with the **Use demo login** button, or type it:

| Field | Value |
| --- | --- |
| Email or phone | `driver@dutyboard.test` or `+49 151 2345 6789` |
| Password | `bus2026` |

Checks: `npm test` (44 unit tests), `npm run typecheck` and `npm run lint`.

## What is in it

The four screens from the brief:

- **Login.** Phone or email plus password, checked against a mocked account, with format and wrong-credential errors. The session persists.
- **My assignments (the board).** Grouped by day, ordered by start time. The job that matters now sits on top as a large card.
- **Assignment details.** Start and end time and place, plate, client, passengers against seats, and the itinerary as a line diagram that marks the next stop.
- **Live status.** One button moves the job to the next status: Not started → On the way → At pickup → In progress → Completed.

What I added, and why:

- **Change acknowledgement.** When dispatch changes a job, the board shows a hazard-tape banner. The driver sees each changed field as old value against new value and confirms with one tap. A changed job cannot be started until it is confirmed, so "I never saw that" cannot happen.
- **Status from the home screen.** The next job's status button is on the board itself, so the most common action needs no navigation.
- **Hold to confirm, with undo.** Holding the button for 0.65 seconds replaces a confirmation dialog. It is one gesture, and a bump in a moving cab cannot trigger it. Each step can be undone for 8 seconds.
- **One job at a time.** A new job cannot be started while another is active.
- **Running late.** One tap reports a delay of 5, 10, 15 or 30 minutes, instead of a phone call while driving.
- **Navigate and call dispatch.** Opens maps to the pickup (or the drop-off once passengers are on board) and dials the dispatch desk.
- **Updates tab.** An inbox for dispatch changes: what is waiting for review, then a history of everything the driver acknowledged, with the time and the fields that changed. The tab shows a count while something is pending.
- **Bottom navigation.** Three tabs: Board, Updates, Menu. On iOS it is the system tab bar (liquid glass on current iOS); on Android and in the browser it is a matching floating capsule drawn by the app.
- **Dispatcher simulator.** In Menu → Dispatcher simulator. Four scenarios: retime a job, swap the bus, add a job, cancel a job. Plus a reset for the demo data.
- **Pull to refresh.** On the Board and Updates tabs. There is no server, so it only shows the spinner; it marks where the "anything new from dispatch?" request goes (`src/lib/use-refresh.ts`).
- **Status log.** Each status change is stamped with its time.

## Design

The look is a station departure board: a dark surface, one signal yellow, split-flap tiles for times, and a condensed typeface (Barlow Condensed, JetBrains Mono for anything numeric). Drivers already read boards like this at a glance.

Rules I kept to:

- Yellow means "act here". Hazard tape means exactly one thing: dispatch changed something.
- The start time is the largest thing on every screen.
- Every tap target is at least 56 pt tall; the status button is 72 pt.
- No icon library. Shapes and type do the work, which also keeps the bundle small. The only icons are the three in the tab bar: system symbols on iOS, small images elsewhere.

Two themes, chosen in Menu → Appearance (System, Dark or Light) and remembered across restarts. Dark is the default, for early mornings and night runs. Light is warm paper for bright daylight; the split-flap tiles stay dark in both, like a real board. Yellow cannot be read as text on paper, so the palette has two accent tokens: `accent` for fills and `accentText` for text and thin lines.

## Key decisions and trade-offs

**Operator time, not phone time.** Times are shown as the wall-clock time in the ISO string (`+01:00`), not converted to the device's zone. A 05:20 pickup is 05:20 at the depot wherever the phone thinks it is. "Today" is also the operator's today. Trade-off: the offset is one fixed constant (`src/lib/time.ts`); a real system should send an IANA zone so daylight saving is handled.

**Jobs that cross midnight.** A job belongs to the day it starts, so a 23:15 → 00:50 run is listed under the evening, with a `+1` marker. An unfinished job stays on the board after midnight until it is completed. Itinerary stops only carry `HH:mm`, so a clock that goes backwards is read as the next day.

**Driver state is separate from dispatch data.** The store keeps what dispatch sent (`assignments`) apart from what the driver did (`pendingChanges`, `acknowledgements`, `statusLog`, `delays`). A dispatch update never resets the driver's status. If a second change arrives before the first is confirmed, the comparison is still against the last version the driver saw.

**Acknowledgements are tied to a revision.** Each one records the assignment's `updatedAt`, so it is clear which version the driver confirmed. It also keeps a small snapshot (client, kind of change, changed fields), so the history still reads correctly after the job itself is gone.

**Zustand with `persist` on AsyncStorage.** Three small stores (session, duty, preferences). AsyncStorage works on native and web, which `expo-secure-store` does not. Trade-off: the session is not in secure storage. That is acceptable for a mock with no token; a real build would keep the token in SecureStore on native.

**Logic is pure and outside React.** Grouping, next-up selection, the change diff and all date handling are plain functions in `src/lib`. Screens only read and render.

**One entry point for dispatch.** The simulator calls `applyDispatchUpdate`, the same action a push message or a polling response would call later.

## Changes to the data shape

The brief's shape is kept. Additions:

| Addition | Why |
| --- | --- |
| `assignment.notes?: string` | A free-text note from the dispatcher. |
| `assignment.cancelled?: boolean` | Lets dispatch withdraw a job; the driver confirms it like any other change. |
| `type` is `'shuttle' \| 'transfer'` | The brief mentions coach transfers as well as shuttles. |
| `dispatch: { name, phone }` at the top level | The number behind "Call dispatch". |

The local file `src/data/duty.json` stores each start and end as a day offset plus a time (`{ "day": 1, "time": "05:20" }`) instead of a fixed date. `src/data/seed.ts` turns that into the brief's ISO strings on first launch, so the demo always has jobs today, tomorrow and later. The sample data's fixed dates (1–2 December) would leave the list empty on any other day.

Driver-side records (`PendingChange`, `Acknowledgement`, `StatusEvent`) are in `src/types/models.ts`.

## Structure

```
src/
  app/                 routes only (Expo Router)
    _layout.tsx        fonts, hydration gate, signed-in / signed-out guard
    login.tsx
    (app)/(tabs)/index.tsx     the board
    (app)/(tabs)/updates.tsx   dispatch changes: to review, and acknowledged
    (app)/(tabs)/menu.tsx      links to profile, appearance and the simulator; sign off
    (app)/simulator.tsx        debug: play the dispatcher, reset the demo data
    (app)/profile.tsx          driver, stats, dispatch contact
    (app)/assignment/[id].tsx  details and status
  components/ui/          Txt, FlapDisplay, HoldButton, HazardStripe, Plate, Button, Tag
  components/navigation/  AppTabs (system tab bar on iOS) and FloatingTabs (Android and web)
  components/assignment/  NextUpCard, AssignmentRow, ChangeCard, Itinerary, StatusControl
  data/                duty.json, seed, mocked auth, dispatch scenarios
  lib/                 time and assignment logic (pure), haptics, useNow
  store/               session, duty and preferences (Zustand + persist)
  theme/               tokens (dark and light palettes, fonts, spacing) and the useColors / themed hooks
  types/models.ts      data models
```

## Tests

`npm test` runs 44 Jest tests:

- `src/lib/__tests__/time.test.ts`: operator time, day arithmetic, shifting across midnight.
- `src/lib/__tests__/assignments.test.ts`: ordering, grouping, the overnight job, next-up selection, itinerary progress, the change diff.
- `src/store/__tests__/duty.test.ts`: status steps and undo, dispatch changes, acknowledgements, and that all of it is written to storage.

## Edge cases covered

- No assignments: the board shows an empty state.
- A job that crosses midnight: grouped, labelled and kept visible as described above.
- Restart: session, statuses, the status log, delays, unconfirmed changes and acknowledgements are all restored. Nothing renders until storage has been read, so a signed-in driver never sees the login screen flash.
- A change to a job that is already under way: the status is kept.
- A cancelled job: stays on the board, struck through, until the driver confirms it.
- A link to a job that no longer exists: a "not found" screen with a way back.

## What I left out

- **Component and end-to-end tests.** The unit tests cover the logic and the store, not the screens.
- **Real sync.** No server, so no offline queue, no conflict handling and no push notifications.
- **Localisation and tablet layouts.**
- **Time guards.** A driver can start tomorrow's job today. A real app should warn about that; here it would get in the way of trying the demo.
- **Passenger check-in, vehicle checks and incident reports.** Useful, but each is its own feature.

## What I would do next

1. An end-to-end test of the status flow and the change acknowledgement (Maestro).
2. A real API with an offline queue: status updates are stored locally first and sent when there is signal, and each one shows whether it has reached dispatch.
3. Push notifications for dispatch changes, opening straight on the change card.
4. A pre-departure vehicle check and a passenger head-count at pickup.

## One decision I would change with more time

The local store is the source of truth, and a status change is final the moment the driver holds the button. With a real backend that is wrong: the phone may have no signal in a depot or a tunnel. I would make each status change an event in an outbox that syncs when it can, and show its state (sent or waiting) next to the status. The store is already split into dispatch data and driver actions, so the change stays inside `src/store/duty.ts`.

## AI use

Built with Claude Code, as the brief allows. I set the direction, reviewed the code and can explain every part of it.
