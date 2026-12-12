export type AuthMode = 'login' | 'register';

export type AuthSuccess = { kind: 'signed-in'; name: string } | { kind: 'registered'; email: string };
