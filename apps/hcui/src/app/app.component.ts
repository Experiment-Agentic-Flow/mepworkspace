import { Component, OnDestroy, OnInit, Renderer2, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  NavigationFacade,
  NavigationSidebarPersistenceService,
} from '@hcworkspace/shared/application/navigation/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { Store } from '@ngrx/store';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { locale } from 'devextreme/localization';
import { Subject, combineLatest } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { menuType } from './menu/menu-type';

validateDevExtremeLicense();

@Component({
  selector: 'mep-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private navigationFacade: NavigationFacade,
    private navigationSidebarPersistenceService: NavigationSidebarPersistenceService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private logRocketService: LogRocketService
  ) {
    // Get persisted sidebar state or default to true for hcui
    this.navigationSidebarPersistenceService
      .getSidebarState()
      .pipe(take(1), takeUntilDestroyed())
      .subscribe((persistedState) => {
        const isSidebarExpanded = persistedState?.isSidebarExpanded ?? true;
        this.navigationFacade.setIsSidebarExpanded(isSidebarExpanded);
      });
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
      if (event.key.startsWith('ngxmw_w')) {
        return; // Ignore multi-window events to prevent pollution of the redux dev tools action log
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
