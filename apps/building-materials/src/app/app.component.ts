import { Component, DestroyRef, inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  imports: [RouterModule],
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((sessionToken) => {
      if (sessionToken) {
        this.mepAuthenticateFacade.authenticatedLogin();
      }
    });
  }
}
