import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

@Component({
  selector: 'app-field-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-message.component.html',
  styleUrl: './field-message.component.scss',
})
export class FieldMessage {
  readonly field = input.required<FieldTree<unknown>>();
  readonly id = input.required<string>();
  readonly hint = input<string>('');

  protected readonly state = computed(() => this.field()());

  protected readonly error = computed(() => {
    const s = this.state();
    if (!s.touched() || s.hidden()) return null;
    return s.errors()[0]?.message ?? null;
  });
}
