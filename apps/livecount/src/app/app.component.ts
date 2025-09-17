import { Component, OnDestroy, OnInit, Renderer2, computed, effect, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ISignalRHub, createSignalRHub } from '@hcworkspace/livecount/signalr/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AUX_OUTLET_NAME, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { Store } from '@ngrx/store';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { locale } from 'devextreme/localization';
import jwt_decode from 'jwt-decode';
import { Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { ROUTE_PATHS } from './app.constants';
import { menuType } from './menu/menu-type';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';

validateDevExtremeLicense();

export const SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS = 2000;

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'livecount';
  notificationHubStatus$: Observable<string>;
  _jwt_decode = jwt_decode;

  private readonly signalRHubDisconnected = (() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const disconnectedDebounced = signal(false);

    effect(() => {
      const disconnected = this.notificationsFacade.disconnected();
      if (disconnected) {
        // if just disconnected, debounce (so that we don't show the message in case of a quick reconnection)
        timeoutId = setTimeout(() => disconnectedDebounced.set(true), SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS);
      } else {
        // if connected, set immediately (hide the message as soon as we reconnect)
        disconnectedDebounced.set(false);
        clearTimeout(timeoutId);
      }
    });

    return disconnectedDebounced.asReadonly();
  })();

  readonly signalRHubDisconnectedMessage = computed(() => {
    return this.signalRHubDisconnected() ? this.translocoService.translate('connectionInterrupted.message') : null;
  });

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
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private notificationsFacade: NotificationsFacade
  ) {
    let disconnectedTimestamp: number | null = null;
    effect(() => {
      const disconnected = this.notificationsFacade.disconnected();
      if (disconnected) {
        disconnectedTimestamp = Date.now();
      } else {
        if (disconnectedTimestamp !== null) {
          const reconnectedTimestamp = Date.now();
          const durationSeconds = (reconnectedTimestamp - disconnectedTimestamp) / 1000;
          this.logRocketService.track('LiveCountMessageConnectionInterrupted', {
            durationSeconds,
          });
          disconnectedTimestamp = null;
        }
      }
    });

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((sessionToken) => {
          if (!sessionToken) {
            return false;
          }

          const now = new Date();
          const expires = new Date(sessionToken.expires);

          if (expires <= now) {
            return false;
          }

          return Boolean(sessionToken.uuid && sessionToken.accessToken);
        }),
        take(1)
      )
      .subscribe((sessionToken) => {
        // if is standalone browser app then don't connect to signalR
        if (sessionToken.idToken) {
          return;
        }

        const hub = {
          hubName: environment.notificationsSettings.notificationsHubName,
          url: environment.notificationsSettings.notificationsURI,
        } as ISignalRHub;

        // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in notifications.effects
        this.store.dispatch(createSignalRHub(hub));
      });

    let isSidebarExpanded = false;

    this.navigationFacade.isSidebarExpandedOverride$.pipe(take(1)).subscribe((expanded) => {
      isSidebarExpanded = expanded;
    });

    this.navigationFacade.setIsSidebarExpanded(isSidebarExpanded);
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
        const hasProjectInDesktopApplication$ = combineLatest([
          this.mepAuthenticateFacade.hasIdToken$,
          this.projectsFacade.selectedProjectId$,
          this.livecountConnectLicenseService.enableTrimbleConnectProjects$,
        ]).pipe(
          map(([isStandaloneBrowserApp, selectedProjectId, isTrimbleConnectProjectsFeatureEnabled]) => {
            return Boolean(
              !isStandaloneBrowserApp &&
                selectedProjectId &&
                selectedProjectId !== NO_PROJECT &&
                isTrimbleConnectProjectsFeatureEnabled
            );
          }),
          distinctUntilChanged()
        );

        const showChangeAssociatedProject$ = combineLatest([
          hasProjectInDesktopApplication$,
          this.estimatesFacade.selectedEstimate$,
        ]).pipe(
          map(([hasProjectInDesktopApplication, selectedEstimate]) => {
            return Boolean(hasProjectInDesktopApplication && selectedEstimate);
          })
        );

        combineLatest([hasProjectInDesktopApplication$, showChangeAssociatedProject$])
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe(([hasProjectInDesktopApplication, showChangeAssociatedProject]) => {
            const userSettings: UserSetting[] = [
              {
                id: 'companySettingsMenuLink',
                link: '/companysettings',
                description: this.translocoService.translate('settingsMenu.companySettings'),
                isVisible: true,
              },
            ];

            if (hasProjectInDesktopApplication) {
              userSettings.unshift({
                id: 'editProjectMenuOpenModal',
                description: this.translocoService.translate('settingsMenu.inviteOthersToThisProject'),
                isVisible: true,
                onClick: () => {
                  this.navigateAuxRoute(ROUTE_PATHS.MANAGE_PROJECT);
                },
              });
            }

            if (showChangeAssociatedProject) {
              userSettings.unshift({
                id: 'changeAssociatedProject',
                description: this.translocoService.translate('settingsMenu.changeAssociatedProject'),
                isVisible: true,
                onClick: () => {
                  this.navigateAuxRoute(ROUTE_PATHS.CHANGE_ASSOCIATED_PROJECT);
                },
              });
            }

            this.navigationFacade.setUserSettings(userSettings);
          });
      });

    this.logRocketService.initLogRocket();
    this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);

    this.appSettingsFacade.applicationSettings$
      .pipe(
        filter((companySettings) => companySettings != null && companySettings.region !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((companySettings) => {
        const language = environment.regionLocales[companySettings.region] || 'en-US';
        locale(language);
        this.translocoLocaleService.setLocale(language);
      });
  }

  private navigateAuxRoute(routePath: string) {
    const outlets = {};
    outlets[AUX_OUTLET_NAME] = routePath;
    this.router.navigate([{ outlets: outlets }]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
