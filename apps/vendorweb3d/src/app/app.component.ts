import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  token: SessionToken = null;

  private expiryThresholdMins = 30 * 60 * 1000; // 30 minutes
  private refreshTokenTimeout: any;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      this.token = sessionToken;
      this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      this.token && this.scheduleTokenRefresh();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  scheduleTokenRefresh(): void {
    const expiresIn = new Date(this.token.expires).getTime() - new Date().getTime();
    const refreshTime = expiresIn - this.expiryThresholdMins > 0 ? expiresIn - this.expiryThresholdMins : 0;

    this.refreshTokenTimeout = setTimeout(() => {
      this.mepAuthenticateFacade.authenticatedLogin();
    }, refreshTime);
  }
}
