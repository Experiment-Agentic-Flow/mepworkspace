import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'ConstructionXchange';
  private unsubscribe = new Subject<void>();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private logRocketService: LogRocketService,
    private aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService,
    private navigationFacade: NavigationFacade
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
        }
      });

    this.logRocketService.initLogRocket();

    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && !event.payload.scope),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.navigationFacade.setUserSettings([
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          },
        ]);
      });
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
