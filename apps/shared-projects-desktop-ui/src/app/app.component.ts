// import { Component } from '@angular/core';

// @Component({
//   selector: 'hcworkspace-root',
//   templateUrl: './app.component.html',
//   styleUrls: ['./app.component.scss'],
// })
// export class AppComponent {
//   title = 'shared-projects-desktop-ui';
// }

import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade, LogRocketService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

@Component({
  selector: 'hcworkspace-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Projects Desktop';
  private unsubscribe = new Subject();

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
          this.aptrinsicService.initializeGainsight();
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
