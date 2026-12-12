import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'app-password-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './password-toggle.component.html',
})
export class PasswordToggle {
  readonly visible = model(false);
}
