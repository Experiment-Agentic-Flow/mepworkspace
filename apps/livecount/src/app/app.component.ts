import { Component, OnDestroy, OnInit, Renderer2, Signal, computed, effect, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { LiveCountMessageFacade } from '@hcworkspace/livecount/message/data-access';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  NavigationFacade,
  NavigationSidebarPersistenceService,
} from '@hcworkspace/shared/application/navigation/data-access';
import { AUX_OUTLET_NAME, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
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
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { menuType } from './menu/menu-type';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

validateDevExtremeLicense();

export const SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS = 16_000;

const LC_SUPPORT_ASSISTANT_ACCUBID_ANYWHERE = 'LC_SupportAssistant_AccubidAnywhere';
const LC_SUPPORT_ASSISTANT_ACCUBID_CLASSIC = 'LC_SupportAssistant_AccubidClassic';
const LC_SUPPORT_ASSISTANT_CONTRACT_MASTER = 'LC_SupportAssistant_ContractMaster';
const LC_SUPPORT_ASSISTANT_STANDALONE = 'LC_SupportAssistant_StandAlone';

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
      const disconnected = this.livecountMessageFacade.disconnected();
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

  //private readonly isLC_SupportAssistant: Signal<boolean> = this.featureFlagsApi.getFlagStatus('LC_SupportAssistant');
  private readonly isLC_SupportAssistant = computed(() => {
    return (
      this.featureFlagsApi.getFlagStatus(LC_SUPPORT_ASSISTANT_ACCUBID_ANYWHERE)() ||
      this.featureFlagsApi.getFlagStatus(LC_SUPPORT_ASSISTANT_ACCUBID_CLASSIC)() ||
      this.featureFlagsApi.getFlagStatus(LC_SUPPORT_ASSISTANT_CONTRACT_MASTER)() ||
      this.featureFlagsApi.getFlagStatus(LC_SUPPORT_ASSISTANT_STANDALONE)()
    );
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
    private navigationSidebarPersistenceService: NavigationSidebarPersistenceService,
    private projectsFacade: ProjectsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private livecountMessageFacade: LiveCountMessageFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    let disconnectedTimestamp: number | null = null;
    effect(() => {
      const disconnected = this.livecountMessageFacade.disconnected();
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

    // Get persisted sidebar state or default to false for livecount
    this.navigationSidebarPersistenceService
      .getSidebarState()
      .pipe(take(1), takeUntilDestroyed())
      .subscribe((persistedState) => {
        const isSidebarExpanded = persistedState?.isSidebarExpanded ?? false;
        this.navigationFacade.setIsSidebarExpanded(isSidebarExpanded);
      });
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

        if (this.isLC_SupportAssistant()) {
          this.navigationFacade.setTrimbleAssistantVisible(true);
        }
      });

    this.featureFlagsApi.flagsByGroupLoaded$
      .pipe(
        withLatestFrom(this.featureFlagsApi.featureFlagData$),
        filter(([loaded, featureFlagData]) => loaded && !!featureFlagData),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([_, featureFlagData]) => {
        let applicationName = this.getApplicationName(featureFlagData);

        this.navigationFacade.setApplicationName(applicationName);
      });
  }

  private navigateAuxRoute(routePath: string) {
    const outlets = {};
    outlets[AUX_OUTLET_NAME] = routePath;
    this.router.navigate([{ outlets: outlets }], { replaceUrl: true });
  }

  private getApplicationName(featureFlagData: FeatureToggleData): string {
    const featureFlagToAppNameMap: Record<string, string> = {
      [LC_SUPPORT_ASSISTANT_ACCUBID_ANYWHERE]: 'AccubidAnywhere',
      [LC_SUPPORT_ASSISTANT_ACCUBID_CLASSIC]: 'AccubidClassic',
      [LC_SUPPORT_ASSISTANT_CONTRACT_MASTER]: 'ContractMaster',
      [LC_SUPPORT_ASSISTANT_STANDALONE]: 'LiveCount',
    };

    const matchedFlag = Object.keys(featureFlagToAppNameMap).find((flag) => featureFlagData[flag] === true);
    return matchedFlag ? featureFlagToAppNameMap[matchedFlag] : '';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
