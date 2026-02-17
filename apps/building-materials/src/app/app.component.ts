import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  imports: [RouterModule],
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed()).subscribe((sessionToken) => {
      if (sessionToken) {
        this.mepAuthenticateFacade.authenticatedLogin();
      }
    });
  }
}
