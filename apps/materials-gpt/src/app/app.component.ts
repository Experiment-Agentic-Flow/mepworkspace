import { Component } from '@angular/core';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, takeUntil } from 'rxjs';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: false,
})
export class AppComponent {
  private unsubscribe$ = new Subject<void>();
  isAuthenticated = false;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      this.isAuthenticated = !!sessionToken;
      if (sessionToken) {
        this.mepAuthenticateFacade.authenticatedLogin();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
