import { Injectable } from '@angular/core';
import { StoredAccount, RegisterResult } from '../models/auth.model';
import { Credentials } from '../models/login-form.model';
import { NewAccount } from '../models/register-form.model';
import { DEMO_ACCOUNTS, LATENCY_MS } from '../constants/auth.constants';

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(signal.reason);
    });
  });

/** In-memory stand-in for a real auth API. */
@Injectable({ providedIn: 'root' })
export class FakeAuthService {
  private readonly accounts = new Map<string, StoredAccount>(DEMO_ACCOUNTS);

  async isEmailTaken(email: string, abort?: AbortSignal): Promise<boolean> {
    await wait(LATENCY_MS.emailCheck, abort);
    return this.accounts.has(email.trim().toLowerCase());
  }

  /** Returns the display name, or null for bad credentials. */
  async login({ email, password }: Credentials): Promise<string | null> {
    await wait(LATENCY_MS.login);
    const account = this.accounts.get(email.trim().toLowerCase());
    return account && account.password === password ? account.name : null;
  }

  async register(account: NewAccount): Promise<RegisterResult> {
    await wait(LATENCY_MS.register);
    const key = account.email.trim().toLowerCase();
    if (this.accounts.has(key)) return 'email-taken';
    this.accounts.set(key, { name: account.fullName, password: account.password });
    return 'ok';
  }
}
