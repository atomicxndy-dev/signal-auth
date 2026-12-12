import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class IntroState {
  readonly revealed = signal(false);
}
