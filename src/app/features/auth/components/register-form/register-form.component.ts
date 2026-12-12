import { ChangeDetectionStrategy, Component, computed, inject, output, resource, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  hidden,
  minLength,
  required,
  validate,
  validateAsync,
} from '@angular/forms/signals';
import { FakeAuthService } from '../../services/fake-auth.service';
import { RegisterModel } from '../../models/register-form.model';
import { emailAddress } from '../../validators/email-rules';
import { FieldMessage } from '@shared/components/field-message/field-message.component';
import { PasswordToggle } from '@shared/components/password-toggle/password-toggle.component';
import { SignalInspector } from '@shared/components/signal-inspector/signal-inspector.component';
import { EMPTY_REGISTER_MODEL, STRENGTH_LABELS } from '../../constants/register-form.constants';

@Component({
  selector: 'app-register-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormRoot, FormField, FieldMessage, PasswordToggle, SignalInspector],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.scss',
})
export class RegisterForm {
  private readonly auth = inject(FakeAuthService);

  readonly registered = output<string>();

  protected readonly model = signal<RegisterModel>({ ...EMPTY_REGISTER_MODEL });
  protected readonly showPassword = signal(false);
  protected readonly showConfirm = signal(false);

  protected readonly registerForm = form(
    this.model,
    (p) => {
      required(p.fullName, { message: 'Tell us your name' });
      minLength(p.fullName, 2, { message: 'Use at least 2 characters' });

      required(p.email, { message: 'Enter your email address' });
      emailAddress(p.email);
      // Runs only after the sync rules pass.
      validateAsync(p.email, {
        params: ({ value }) => value().trim().toLowerCase(),
        debounce: 400,
        factory: (params) =>
          resource({
            params,
            loader: ({ params: address, abortSignal }) => this.auth.isEmailTaken(address, abortSignal),
          }),
        onSuccess: (taken) =>
          taken ? { kind: 'emailTaken', message: 'An account with this email already exists' } : undefined,
        onError: () => ({ kind: 'network', message: "We couldn't check this email — try again" }),
      });

      hidden(p.company, ({ valueOf }) => valueOf(p.accountType) !== 'team');
      required(p.company, {
        when: ({ valueOf }) => valueOf(p.accountType) === 'team',
        message: 'Team accounts need a name',
      });

      required(p.password, { message: 'Choose a password' });
      minLength(p.password, 8, { message: 'Use at least 8 characters' });
      validate(p.password, ({ value }) => {
        const v = value();
        if (v.length < 8) return undefined;
        if (!/\d/.test(v)) return { kind: 'needsDigit', message: 'Add at least one number' };
        if (!/[A-Z]/.test(v)) return { kind: 'needsUpper', message: 'Add at least one uppercase letter' };
        return undefined;
      });

      required(p.confirmPassword, { message: 'Repeat your password' });
      validate(p.confirmPassword, ({ value, valueOf }) =>
        value() && value() !== valueOf(p.password)
          ? { kind: 'mismatch', message: "Passwords don't match" }
          : undefined,
      );

      validate(p.terms, ({ value }) =>
        value() ? undefined : { kind: 'terms', message: 'Please accept the terms to continue' },
      );
    },
    {
      submission: {
        action: async (f) => {
          const { confirmPassword, terms, ...account } = f().value();
          const result = await this.auth.register(account);
          if (result === 'email-taken') {
            return { kind: 'server', message: 'An account with this email already exists', fieldTree: f.email };
          }
          this.registered.emit(account.email);
          this.registerForm().reset({ ...EMPTY_REGISTER_MODEL });
          return undefined;
        },
        onInvalid: (f) => {
          const order = [f.fullName, f.email, f.company, f.password, f.confirmPassword, f.terms];
          order.find((x) => !x().hidden() && x().invalid())?.().focusBoundControl();
        },
      },
    },
  );

  protected readonly strength = computed(() => {
    const v = this.model().password;
    if (v.length < 8) return v ? 0 : -1;
    return [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(v)).length - (v.length < 12 ? 1 : 0) || 1;
  });
  protected readonly strengthLabel = computed(() => STRENGTH_LABELS[Math.max(0, this.strength())]);

  protected readonly emailAvailable = computed(() => {
    const s = this.registerForm.email();
    return s.value() !== '' && s.valid() && !s.pending();
  });
}
