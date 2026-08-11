import { Component, ChangeDetectionStrategy } from '@angular/core';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, takeUntil } from 'rxjs';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent {
  private unsubscribe$ = new Subject<void>();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      if (sessionToken) this.mepAuthenticateFacade.authenticatedLogin();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
