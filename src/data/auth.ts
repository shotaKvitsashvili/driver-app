/** Mocked login. Stands in for POST /auth/login. */
import type { Driver } from '@/types/models';

import raw from './duty.json';

export const DEMO_LOGIN = {
  email: 'driver@dutyboard.test',
  phone: '+49 151 2345 6789',
  password: 'bus2026',
};

export type SignInResult = { ok: true; driver: Driver } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digits = (value: string) => value.replace(/\D/g, '');

export function signIn(identifier: string, password: string): Promise<SignInResult> {
  const id = identifier.trim().toLowerCase();
  const isEmail = EMAIL.test(id);
  const isPhone = !id.includes('@') && digits(id).length >= 7;

  let result: SignInResult;
  if (!isEmail && !isPhone) {
    result = { ok: false, error: 'Enter a phone number or an email address.' };
  } else if (!password) {
    result = { ok: false, error: 'Enter your password.' };
  } else {
    const known = isEmail ? id === DEMO_LOGIN.email : digits(id) === digits(DEMO_LOGIN.phone);
    result =
      known && password === DEMO_LOGIN.password
        ? { ok: true, driver: raw.driver }
        : { ok: false, error: 'Those details do not match a driver account.' };
  }
  // A short delay so the loading state is real.
  return new Promise((resolve) => setTimeout(() => resolve(result), 500));
}
