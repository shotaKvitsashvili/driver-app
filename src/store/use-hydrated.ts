import { useEffect, useState } from 'react';

import { useDuty } from './duty';
import { usePrefs } from './prefs';
import { useSession } from './session';

const stores = [useDuty, useSession, usePrefs];
const ready = () => stores.every((store) => store.persist.hasHydrated());

/** True once every store have been read back from storage. Gates the first render. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(ready);
  useEffect(() => {
    const check = () => setHydrated(ready());
    const unsubscribe = stores.map((store) => store.persist.onFinishHydration(check));
    check();
    return () => unsubscribe.forEach((off) => off());
  }, []);
  return hydrated;
}
