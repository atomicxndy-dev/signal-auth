export type AccountType = 'personal' | 'team';

export interface NewAccount {
  fullName: string;
  email: string;
  password: string;
  accountType: AccountType;
  company: string;
  newsletter: boolean;
}

export interface RegisterModel extends NewAccount {
  confirmPassword: string;
  terms: boolean;
}
