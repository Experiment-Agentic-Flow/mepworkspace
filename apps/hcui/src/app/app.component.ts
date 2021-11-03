import { Component, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/application-settings';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { locale } from 'devextreme/localization';
import * as LogRocket from 'logrocket';
import { combineLatest, Subject } from 'rxjs';
import { filter, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';

@Component({
  selector: 'mep-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  userHome: string;
  userName: string;
  userEmail: string;

  constructor(
    @Inject(ApplicationSettingsConfigService) private appSettingsConfig: ApplicationSettingsConfig,
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private navigationFacade: NavigationFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService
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
        filter(([menuType, selectedEstimate, selectedProject, isMenuTypeLoaded]) => isMenuTypeLoaded),
      )
      .subscribe(([menuType, selectedEstimate, selectedProject]) => {
        if (menuType === HcuiMenuType.Projects && selectedProject) {
          this.navigationFacade.setTitle(selectedProject.name);
        } else if (selectedEstimate && menuType === HcuiMenuType.Estimates) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
      });

    combineLatest([
      this.translocoService.events$,
      this.licenseFacade.featureTruEstLcSettings$,
      this.mepAuthenticateFacade.isTrimbleAdmin$,
    ])
      .pipe(
        filter(([event, featureTruEstLcSettings, isTrimbleAdmin]) => event.type === 'translationLoadSuccess'),
        take(1)
      )
      .subscribe(([event, featureTruEstLcSettings, isTrimbleAdmin]) => {
        this.navigationFacade.setUserSettings([
          {
            id: 'graphicalTakeoffSettingsMenuLink',
            link: '/settings',
            description: this.translocoService.translate('settingsMenu.graphicalTakeoffSettings'),
            isVisible: featureTruEstLcSettings || environment.features.settings,
          },
          {
            id: 'picklistMenuLink',
            link: '/adminpicklist',
            description: this.translocoService.translate('settingsMenu.picklistManagement'),
            isVisible: isTrimbleAdmin,
          },
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          },
        ]);
      });

    this.appSettingsFacade.companySettings$
      .pipe(
        filter((companySettings) => companySettings != null && companySettings.region !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((companySettings) => {
        const language = this.appSettingsConfig.regionLocales[companySettings.region] || 'en-US';
        locale(language);
        this.translocoLocaleService.setLocale(language);
      });

    this.licenseFacade.featureProjects$.pipe(take(1)).subscribe((featureProjects) => {
      this.userHome = featureProjects ? 'projects' : 'estimates';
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
          this.userName = x.name;
          this.userEmail = x.email;

          LogRocket.init('nrtgow/truest', {
            network: {
              requestSanitizer: (request) => {
                const myreq = <any>request;

                if (myreq.url.toLowerCase().indexOf('aptrinsic') !== -1) {
                  // ignore the request response pair
                  return null;
                }

                // otherwise log the request normally
                return request;
              },
            },
          });

          LogRocket.identify(this.userName, { name: this.userName, email: this.userEmail });
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
