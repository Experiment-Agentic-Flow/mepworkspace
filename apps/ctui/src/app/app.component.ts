import { Component, OnDestroy, OnInit, HostListener } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import {  filter, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'CraftTable';
  private unsubscribe = new Subject();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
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

      this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess'),
        takeUntil(this.unsubscribe)
      )
      .subscribe((event) => {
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

  @HostListener('window:beforeunload', ['$event'])
  unloadHandler(event: Event) {
   // this.mepAuthenticateFacade.logout();

    //return false;
    }

  logout(){
    //this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}
