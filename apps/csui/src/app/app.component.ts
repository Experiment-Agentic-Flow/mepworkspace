import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [SharedApplicationNavigationFeatureModule],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'CSUI';
  private readonly unsubscribe = new Subject<void>();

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
            id: 'userSettingsMenuLink',
            link: '/usersettings',
            description: this.translocoService.translate('settingsMenu.userSettings'),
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
