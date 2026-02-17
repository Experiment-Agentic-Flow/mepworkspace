import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  imports: [RouterModule],
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private unsubscribe$ = new Subject<void>();
  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      if (sessionToken) {
        this.mepAuthenticateFacade.authenticatedLogin();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
