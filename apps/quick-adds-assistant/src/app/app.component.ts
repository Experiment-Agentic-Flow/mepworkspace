import { Component } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: false,
})
export class AppComponent {
  private unsubscribe$ = new Subject<void>();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      if (sessionToken) this.mepAuthenticateFacade.authenticatedLogin();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
