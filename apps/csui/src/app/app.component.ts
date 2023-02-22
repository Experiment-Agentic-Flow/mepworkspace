import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'CSUI';
  private readonly unsubscribe = new Subject();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private logRocketService: LogRocketService,
    private aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService,
    private navigationFacade: NavigationFacade,    
  ) {
    console.log('AppComponent: ', 'constructor'); //TODO remove
  }

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight();
        }
      });

    console.log('AppComponent: ', 'ngOnInit before initLogRocket'); //TODO remove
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
