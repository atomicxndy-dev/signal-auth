import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { SECRET_FIELD } from '../../constants/signal-inspector.constants';

@Component({
  selector: 'app-signal-inspector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './signal-inspector.component.html',
  styleUrl: './signal-inspector.component.scss',
})
export class SignalInspector {
  readonly form = input.required<FieldTree<unknown>>();
  readonly open = input(false);

  protected readonly flags = computed(() => {
    const s = this.form()();
    return [
      { name: 'valid', on: s.valid() },
      { name: 'dirty', on: s.dirty() },
      { name: 'touched', on: s.touched() },
      { name: 'pending', on: s.pending() },
      { name: 'submitting', on: s.submitting() },
    ];
  });

  protected readonly json = computed(() => {
    const value = this.form()().value() as Record<string, unknown>;
    const masked = Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, SECRET_FIELD.test(k) && v ? '•'.repeat(String(v).length) : v]),
    );
    return 'value() = ' + JSON.stringify(masked, null, 2);
  });
}
