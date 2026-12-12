import { StoredAccount } from '../models/auth.model';

export const DOMAIN_WITH_TLD = /@[^@\s.]+(\.[^@\s.]+)*\.[a-z]{2,}$/i;


export const DEMO_ACCOUNTS: ReadonlyArray<[string, StoredAccount]> = [
  ['demo@angular.dev', { name: 'Demo User', password: 'Signals22' }],
  ['taken@angular.dev', { name: 'Taken', password: 'Taken1234' }],
];

/** Simulated network latency. */
export const LATENCY_MS = { emailCheck: 600, login: 900, register: 1100 } as const;
