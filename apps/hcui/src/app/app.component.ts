import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { locale } from 'devextreme/localization';
import { combineLatest, Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { menuType } from './menu/menu-type';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

@Component({
  selector: 'mep-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  featureDevBreadcrumbs: boolean;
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
    private logRocketService: LogRocketService,
    private licenseFacade: LicenseFacade,
    private assembliesFacade: AssembliesFacade
  ) {}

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
            id: 'graphicalTakeoffSettingsMenuLink',
            link: '/settings',
            description: this.translocoService.translate('settingsMenu.graphicalTakeoffSettings'),
            isVisible: environment.features.settings,
          },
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
      this.store.dispatch(new Storage(event.key));
    });

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight();
        }
      });

    this.logRocketService.initLogRocket();
    this.licenseFacade.featureDevBreadcrumbs$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((featureDevBreadcrumbs) => (this.featureDevBreadcrumbs = featureDevBreadcrumbs || environment.features.showBreadcrumbs));

    const license$ = this.licenseFacade.license$;
    this.licenseFacade.featureFlagData$
      .pipe(withLatestFrom(license$), takeUntil(this.unsubscribe$))
      .subscribe(([featureData, license]) => {
        if (featureData.TruEst_AccessCraftTable && license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1) {
          //we have to call clearInMemoryDatabase to ensure isCreatorInitialized is one false and is not loaded from local storage
          //on the case we duplicate the application tab
          this.assembliesFacade.clearInMemoryDatabase();
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
