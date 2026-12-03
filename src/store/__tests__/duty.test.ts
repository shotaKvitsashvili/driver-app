import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Assignment } from '@/types/models';

import { useDuty } from '../duty';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const state = () => useDuty.getState();
const find = (id: string) => state().assignments.find((a) => a.id === id) as Assignment;
/** A job from the seed that has not been started. */
const ID = 'asg-1043';

beforeEach(() => state().resetDemo());

describe('status', () => {
  it('advances one step, logs the time, and can be undone', () => {
    state().advanceStatus(ID);
    expect(find(ID).status).toBe('on_the_way');
    expect(state().statusLog[ID]).toHaveLength(1);

    state().undoStatus(ID);
    expect(find(ID).status).toBe('not_started');
    expect(state().statusLog[ID]).toHaveLength(0);
  });

  it('does not go past completed or before not started', () => {
    for (let i = 0; i < 10; i++) state().advanceStatus(ID);
    expect(find(ID).status).toBe('completed');
    expect(state().statusLog[ID]).toHaveLength(4);

    state().resetDemo();
    state().undoStatus(ID);
    expect(find(ID).status).toBe('not_started');
  });
});

describe('dispatch changes', () => {
  const retimed = (minutes: string, revision: string): Assignment => ({
    ...find(ID),
    start: { ...find(ID).start, place: `Gate ${minutes}` },
    updatedAt: revision,
  });

  it('keeps the previous version until the driver acknowledges', () => {
    const before = find(ID);
    state().applyDispatchUpdate(retimed('A', 'rev-1'));

    expect(find(ID).start.place).toBe('Gate A');
    expect(state().pendingChanges[ID].before).toEqual(before);

    state().acknowledgeChange(ID);
    expect(state().pendingChanges[ID]).toBeUndefined();
    expect(state().acknowledgements).toEqual([
      expect.objectContaining({ assignmentId: ID, revision: 'rev-1' }),
    ]);
  });

  it('compares a second change against the last version the driver saw', () => {
    const original = find(ID);
    state().applyDispatchUpdate(retimed('A', 'rev-1'));
    state().applyDispatchUpdate(retimed('B', 'rev-2'));

    expect(find(ID).start.place).toBe('Gate B');
    expect(state().pendingChanges[ID].before).toEqual(original);

    state().acknowledgeChange(ID);
    expect(state().acknowledgements.at(-1)?.revision).toBe('rev-2');
  });

  it('never resets the status the driver has set', () => {
    state().advanceStatus(ID);
    state().applyDispatchUpdate({ ...retimed('A', 'rev-1'), status: 'not_started' });
    expect(find(ID).status).toBe('on_the_way');
  });

  it('adds an assignment it has not seen before as new', () => {
    const count = state().assignments.length;
    state().applyDispatchUpdate({ ...find(ID), id: 'asg-9999' });
    expect(state().assignments).toHaveLength(count + 1);
    expect(state().pendingChanges['asg-9999'].before).toBeNull();
  });

  it('ignores an acknowledgement when nothing is pending', () => {
    state().acknowledgeChange(ID);
    expect(state().acknowledgements).toEqual([]);
  });
});

describe('delay', () => {
  it('stores a reported delay and clears it with zero', () => {
    state().reportDelay(ID, 10);
    expect(state().delays[ID]).toBe(10);
    state().reportDelay(ID, 0);
    expect(state().delays[ID]).toBeUndefined();
  });
});

describe('persistence', () => {
  it('writes status and acknowledgements to storage', async () => {
    state().advanceStatus(ID);
    state().applyDispatchUpdate({ ...find(ID), passengers: 1, updatedAt: 'rev-1' });
    state().acknowledgeChange(ID);
    await Promise.resolve();

    const saved = JSON.parse((await AsyncStorage.getItem('dutyboard/duty')) ?? '{}').state;
    expect(saved.assignments.find((a: Assignment) => a.id === ID).status).toBe('on_the_way');
    expect(saved.acknowledgements).toHaveLength(1);
    expect(saved.pendingChanges).toEqual({});
  });
});
