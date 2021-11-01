import { Component, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { combineLatest, of, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';

import { locale } from 'devextreme/localization';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import * as LogRocket from 'logrocket';

import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/application-settings';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

import { AppState, Storage } from './+state/app.reducer';
import { TranslocoService } from '@ngneat/transloco';
import { environment } from '../environments/environment';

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
    private translocoService: TranslocoService,
    private mepAuthenticationFacade: MepAuthenticateFacade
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
        filter(([menuType, selectedEstimate, selectedProject, isMenuTypeLoaded]) => isMenuTypeLoaded)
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

    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess'),
        take(1)
      )
      .subscribe(() => {
        this.navigationFacade.setUserSettings([
          {
            id: 'graphicalTakeoffSettingsMenuLink',
            link: '/settings',
            description: this.translocoService.translate('settingsMenu.graphicalTakeoffSettings'),
            IsVisible$: this.licenseFacade.featureTruEstLcSettings$.pipe(
              map((settings) => settings || environment.features.settings)
            ),
          },
          {
            id: 'picklistMenuLink',
            link: '/adminpicklist',
            description: this.translocoService.translate('settingsMenu.picklistManagement'),
            IsVisible$: this.mepAuthenticationFacade.isTrimbleAdmin$,
          },
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            IsVisible$: of(true),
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
