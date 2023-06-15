import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AUX_OUTLET_NAME, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import jwt_decode from 'jwt-decode';
import { ISignalRHub, createSignalRHub } from 'ngrx-signalr';
import { Observable, Subject, combineLatest } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { ROUTE_PATHS } from './app.constants';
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
    private aptrinsicService: AptrinsicService,
    private estimatesFacade: EstimatesFacade,
    private logRocketService: LogRocketService,
    private licenseFacade: LicenseFacade,
    private navigationFacade: NavigationFacade,
    private projectsFacade: ProjectsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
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
        combineLatest([this.mepAuthenticateFacade.hasIdToken$, this.projectsFacade.selectedProjectId$, this.licenseFacade.featureFlagData$])
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe(([isStandaloneBrowserApp, selectedProjectId, featureFlagData]) => {
            const userSettings: UserSetting[] = [
              {
                id: 'companySettingsMenuLink',
                link: '/companysettings',
                description: this.translocoService.translate('settingsMenu.companySettings'),
                isVisible: true,
              },
            ];

            const isTrimbleConnectProjectsFeatureEnabled = featureFlagData.LC_TrimbleConnectProjects;
            if (!isStandaloneBrowserApp && selectedProjectId && isTrimbleConnectProjectsFeatureEnabled) {
              userSettings.unshift({
                id: 'editProjectMenuOpenModal',
                description: this.translocoService.translate('settingsMenu.inviteOthersToThisProject'),
                isVisible: true,
                onClick: () => {
                  const outlets = {};
                  outlets[AUX_OUTLET_NAME] = ROUTE_PATHS.MANAGE_PROJECT;
                  this.router.navigate([{ outlets: outlets }]);
                },
              });
            }

            this.navigationFacade.setUserSettings(userSettings);
          });
      });

    this.logRocketService.initLogRocket();
    this.aptrinsicService.initializeGainsight();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
