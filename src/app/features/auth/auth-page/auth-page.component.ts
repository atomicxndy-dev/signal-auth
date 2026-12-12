import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { LoginForm } from '../components/login-form/login-form.component';
import { RegisterForm } from '../components/register-form/register-form.component';
import { playIntro } from '../utils/intro-animation';
import { IntroState } from '@core/services/intro-state.service';
import { ShaderCard } from '@shared/components/shader-card/shader-card.component';
import { AuthMode, AuthSuccess } from '../models/auth-page.model';

@Component({
  selector: 'app-auth-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LoginForm, RegisterForm, ShaderCard],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
})
export class AuthPage {
  protected readonly mode = signal<AuthMode>('login');
  protected readonly justRegistered = signal<string | null>(null);
  protected readonly success = signal<AuthSuccess | null>(null);
  protected readonly revealed = inject(IntroState).revealed;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => playIntro(host));
  }

  protected setMode(mode: AuthMode) {
    if (mode === this.mode()) return;
    if (mode === 'register') this.justRegistered.set(null);
    this.mode.set(mode);
  }

  protected onSignedIn(name: string) {
    this.success.set({ kind: 'signed-in', name });
  }

  protected onRegistered(email: string) {
    this.success.set({ kind: 'registered', email });
  }

  protected continueToSignIn(email: string) {
    this.justRegistered.set(email);
    this.mode.set('login');
    this.success.set(null);
  }

  protected signOut() {
    this.justRegistered.set(null);
    this.mode.set('login');
    this.success.set(null);
  }

  protected onTabKey(e: KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next: AuthMode = this.mode() === 'login' ? 'register' : 'login';
    this.setMode(next);
    document.getElementById(`tab-${next}`)?.focus();
  }
}
