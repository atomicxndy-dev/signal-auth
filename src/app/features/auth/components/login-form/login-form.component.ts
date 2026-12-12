import { ChangeDetectionStrategy, Component, inject, input, OnInit, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { FakeAuthService } from '../../services/fake-auth.service';
import { Credentials } from '../../models/login-form.model';
import { emailAddress } from '../../validators/email-rules';
import { FieldMessage } from '@shared/components/field-message/field-message.component';
import { PasswordToggle } from '@shared/components/password-toggle/password-toggle.component';
import { SignalInspector } from '@shared/components/signal-inspector/signal-inspector.component';

@Component({
  selector: 'app-login-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormRoot, FormField, FieldMessage, PasswordToggle, SignalInspector],
  templateUrl: './login-form.component.html',
})
export class LoginForm implements OnInit {
  private readonly auth = inject(FakeAuthService);

  protected readonly showPassword = signal(false);

  protected readonly model = signal<Credentials>({ email: '', password: '', remember: true });

  protected readonly loginForm = form(
    this.model,
    (p) => {
      required(p.email, { message: 'Enter your email address' });
      emailAddress(p.email);
      required(p.password, { message: 'Enter your password' });
    },
    {
      // Runs only when valid; a returned error lands on its fieldTree.
      submission: {
        action: async (f) => {
          const name = await this.auth.login(f().value());
          if (!name) {
            return { kind: 'server', message: 'Email or password is incorrect', fieldTree: f.password };
          }
          this.signedIn.emit(name);
          return undefined;
        },
        onInvalid: (f) => {
          const firstInvalid = [f.email, f.password].find((x) => x().invalid());
          firstInvalid?.().focusBoundControl();
        },
      },
    },
  );

  /** Prefills the email after sign-up. */
  readonly initialEmail = input<string | null>(null);

  readonly signedIn = output<string>();

  ngOnInit() {
    const email = this.initialEmail();
    if (email) this.model.update((m) => ({ ...m, email }));
  }
}
