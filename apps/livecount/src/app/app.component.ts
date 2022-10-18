import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { getBrowserCultureLang, TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import jwt_decode from 'jwt-decode';
import { createSignalRHub, ISignalRHub } from 'ngrx-signalr';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { menuType } from './menu/menu-type';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'livecount';
  notificationHubStatus$: Observable<string>;
  _jwt_decode = jwt_decode;

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private navigationFacade: NavigationFacade,
    private estimatesFacade: EstimatesFacade,
    private logRocketService: LogRocketService,
    private aptrinsicService: AptrinsicService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService
  ) {
    const hub = {
      hubName: environment.notificationsSettings.notificationsHubName,
      url: environment.notificationsSettings.notificationsURI,
    } as ISignalRHub;

    // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in notifications.effects
    this.store.dispatch(createSignalRHub(hub));
  }

  ngOnInit() {
    combineLatest([
      this.navigationFacade.menuType$,
      this.estimatesFacade.selectedEstimate$,
      this.navigationFacade.isMenuTypeLoaded$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([menu, selectedEstimate, isMenuTypeLoaded]) => isMenuTypeLoaded)
      )
      .subscribe(([menu, selectedEstimate]) => {
        if (selectedEstimate && menu === menuType.jobs) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
      });
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });


    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && !event.payload.scope),
        takeUntil(this.unsubscribe$)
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

    this.logRocketService.initLogRocket();
  }



  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
