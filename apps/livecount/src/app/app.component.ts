import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AUX_OUTLET_NAME, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import jwt_decode from 'jwt-decode';
import { createSignalRHub, ISignalRHub } from 'ngrx-signalr';
import { combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { ROUTE_PATHS } from './app.constants';
import { menuType } from './menu/menu-type';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';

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
    private livecountConnectLicenseService: LivecountConnectLicenseService,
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
        filter(([, , isMenuTypeLoaded]) => isMenuTypeLoaded)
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
        filter((ev) => {
          return ev.type === 'translationLoadSuccess' && !ev.payload.scope;
        }),
        // The translations are loaded from the application level so it is sufficient to load them only once
        take(1)
      )
      .subscribe(() => {
        const showInviteOthersToThisProject$ = combineLatest([
          this.mepAuthenticateFacade.hasIdToken$,
          this.projectsFacade.selectedProjectId$,
          this.livecountConnectLicenseService.enableTrimbleConnectProjects$,
        ]).pipe(
          map(([isStandaloneBrowserApp, selectedProjectId, isTrimbleConnectProjectsFeatureEnabled]) => {
            return Boolean(!isStandaloneBrowserApp && selectedProjectId && isTrimbleConnectProjectsFeatureEnabled);
          }),
          distinctUntilChanged()
        );

        showInviteOthersToThisProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((showInviteOthersToThisProject) => {
          const userSettings: UserSetting[] = [
            {
              id: 'companySettingsMenuLink',
              link: '/companysettings',
              description: this.translocoService.translate('settingsMenu.companySettings'),
              isVisible: true,
            },
          ];

          if (showInviteOthersToThisProject) {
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
    this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
