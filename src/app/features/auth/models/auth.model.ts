export interface StoredAccount {
  name: string;
  password: string;
}

export type RegisterResult = 'ok' | 'email-taken';
