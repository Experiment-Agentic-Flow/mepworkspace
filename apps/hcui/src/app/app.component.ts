import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { WBS_FEATURE_KEY } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { Store } from '@ngrx/store';
import { locale } from 'devextreme/localization';
import { Subject, combineLatest } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { menuType } from './menu/menu-type';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private navigationFacade: NavigationFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private logRocketService: LogRocketService
  ) {
    let isSidebarExpanded = false;

    this.navigationFacade.isSidebarExpandedOverride$.pipe(take(1)).subscribe((expanded) => {
      isSidebarExpanded = expanded;
    });

    this.navigationFacade.setIsSidebarExpanded(isSidebarExpanded);
  }

  ngOnInit(): void {
    combineLatest([
      this.navigationFacade.menuType$,
      this.estimatesFacade.selectedEstimate$,
      this.projectsFacade.selectedProject$,
      this.navigationFacade.isMenuTypeLoaded$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([menu, selectedEstimate, selectedProject, isMenuTypeLoaded]) => isMenuTypeLoaded)
      )
      .subscribe(([menu, selectedEstimate, selectedProject]) => {
        if (menu === menuType.projects && selectedProject) {
          this.navigationFacade.setTitle(selectedProject.name);
        } else if (menu === menuType.estimates && selectedEstimate) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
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

    this.renderer.listen('window', 'storage', (event) => {
      // This can be kept in my opinion
      if (event.key.startsWith('ngxmw_w')) {
        return; // Ignore multi-window events to prevent pollution of the redux dev tools action log
      }

      console.log(`[${new Date().toISOString()}] HCUI Storage event detected:`, event);
      
      // This if is a workaround for the issue where the windows storage event is triggered to sync the WBS_FEATURE state
      // of the primary drawing tab with WBS_FEATURE state of the split window tab that result with the deleting of the activeNodes
      // in the WBS_FEATURE state of the split window tab because in the primary drawing the WBS_FEATURE state is null.
      // Task: HON-32246
      if (event.url) {
        const sourceUrl = new URL(event.url);

        if (sourceUrl.pathname === '/primary-drawing' && event.key == WBS_FEATURE_KEY) {
          return;
        }
      }
      this.store.dispatch(new Storage(event.key));
    });

    combineLatest([this.mepAuthenticateFacade.sessionToken$, this.mepAuthenticateFacade.isLogRocketEnabled$])
      .pipe(
        filter(([token, isLogRocketEnabled]) => token !== null && isLogRocketEnabled),
        take(1)
      )
      .subscribe(() => {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      });

    this.logRocketService.initLogRocket();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
