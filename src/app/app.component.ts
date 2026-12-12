import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IntroDialog } from '@core/components/intro-dialog/intro-dialog.component';
import { PageReveal } from '@core/components/page-reveal/page-reveal.component';
import { AuthPage } from '@features/auth/auth-page/auth-page.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthPage, PageReveal, IntroDialog],
  templateUrl: './app.component.html',
})
export class App {}
