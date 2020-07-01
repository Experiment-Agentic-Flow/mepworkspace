import { Component, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, ClearToken } from './+state/app.reducer';
import { filter, takeWhile, withLatestFrom, takeUntil } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { Key } from '@grapecity/wijmo';
import { CredentialService, AuthFacade } from '@hcworkspace/persist';
import * as LogRocket from 'logrocket';
import { watch } from 'rxjs-watcher';
import {
  TwinePersistConfig,
  AppconfigFacade,
  TwinePersistConfigService,
  CustomerFacade
} from '@hcworkspace/twine-persist';
import { FeatureFacade } from '@hcworkspace/twine-persist';
import { TranslocoService } from '@ngneat/transloco';
import { ModalUrlService } from 'libs/twine-libraries/src/lib/utils/modal-url-service';
import { Location } from '@angular/common';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { TeklaLicenseApi } from '@hcworkspace/teklalicense';

@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss', './app.component.css']
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData = null;
  menuItems: any[] = null;
  featureMenuItems: any[] = [];
  showBusy$: Observable<boolean>;
  featureFlagData$ = this.featureFacade.featureFlagData$;
  featureFlagAcquired$ = this.featureFacade.featureFlagsAcquired$;
  authSessionAcquired$ = this.authFacade.sessionAcquired$;
  customerLoaded$ = this.customerFacade.loaded$;
  customerError$ = this.customerFacade.error$;
  isSignOut = false;

  estimateURL: string;

  isMenuExpanded = true;
  menuWidths = ['256px', '52px'];
  menuWidth = this.menuWidths[0];

  alive = true;

  userName: string;
  userEmail: string;
  private unsubscribe = new Subject<void>();

  clickMenuExpandCollapse() {
    this.appConfigFacade.setNavMenuExpand(!this.isMenuExpanded);
  }

  //toggle menu width
  navMenuWidth() {
    if (this.isMenuExpanded) this.menuWidth = this.menuWidths[0];
    else this.menuWidth = this.menuWidths[1];
  }

  constructor(
    private authFacade: AuthFacade,
    private readonly credentialsService: CredentialService,
    private router: Router,
    private readonly store: Store<AppState>,
    private featureFacade: FeatureFacade,
    @Inject(TwinePersistConfigService) private env: TwinePersistConfig,
    private translation: TranslocoService,
    private readonly modalUrlService: ModalUrlService,
    private appConfigFacade: AppconfigFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private customerFacade: CustomerFacade,
    private location: Location,
    private licenseApi: TeklaLicenseApi,
  ) {
    this.estimateURL = '/estimates';
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.showVerticalMenu = false;
      this.isModal = this.modalUrlService.isModal(event.url);
    });
  }

  ngOnInit() {
    this.removeApstrinic();
    this.authFacade.sessionToken$
      .pipe(
        takeWhile(() => this.alive),
        filter(token => token != null && token.accessToken != null && token.accessToken.trim() != ''),
        withLatestFrom(this.authFacade.isLogRocketEnabled$),
        watch('LR setup')
      )
      .subscribe(([x, lr]) => {
        this.userName = x.name;
        this.userEmail = x.email;
        if (lr && this.env.logRocketProjectId) {
          LogRocket.init(this.env.logRocketProjectId);
          LogRocket.startNewSession();
          LogRocket.identify(this.userName, {
            name: this.userName,
            email: this.userEmail
          });
        }
        //register logged in user's name and email with gainsight
        if (window['aptrinsic']) {
          window['aptrinsic'](
            'identify',
            {
              id: this.userEmail, // Required for logged in app users
              email: this.userEmail,
              signupDate: 1516234662215 //UTC in milliseconds
            },
            {
              id: 'Trimble - TWINE', //Required
              name: 'Trimble - TWINE'
            }
          );
        }

        this.applicationSettingsFacade.loadUserAppSettings();
      });

    this.showBusy$ = this.store.select(state => state.isBusy);

    this.menuItems = [];

    this.menuData = [{ text: 'Dashboard', link: '/dashboard', dataTest: 'dashboard-link' }];

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(lang => {
      this.loadMenuItems();
      localStorage.setItem('languageId', lang);
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMenuItems();
      });

    // //TODO: Fix it once feature flag ready
    this.licenseApi.validAuthentication$
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(valid => {
    this.featureFacade.featureFlagsAcquired$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(flag => {
        this.featureFacade.featureFlagData$
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(data => {
            if (valid && flag && data != null) {
              if (data["Twine_Estimate"] && data["Twine_CostLib"]) {
                if (this.location.path().match(this.estimateURL)) {
                  this.featureMenuItems.find(data => { if (data.featureName === "Twine_Estimate") data.selected = true; });
                }
                else{
                this.featureMenuItems.find(data => { if (data.featureName === "Twine_CostLib") data.selected = true; });
                }
              }
              else if (!data["Twine_Estimate"] && data["Twine_CostLib"] && (this.router.url.includes("login") || this.router.url.includes("estimates") || this.router.url === ("/"))) {
                this.router.navigate(['libraries']);
                this.featureMenuItems.find(data => { if (data.featureName === "Twine_CostLib") data.selected = true; });
              }
              else if (!data["Twine_CostLib"] && data["Twine_Estimate"] && (this.router.url.includes("login") || this.router.url.includes("libraries") || this.router.url === ("/"))) {
                this.router.navigate(['estimates']);
                this.featureMenuItems.find(data => { if (data.featureName === "Twine_Estimate") data.selected = true; });
              }
              else if (!data["Twine_Estimate"] && !data["Twine_CostLib"]) {
                this.router.navigate(['AccessForbidden']);
              }
            }
          });
      });
    });

    this.appConfigFacade.navMenuExpand$.pipe(takeUntil(this.unsubscribe)).subscribe(isMenuExpand => {
      this.isMenuExpanded = isMenuExpand;
      this.navMenuWidth();
    });
  }

  ngAfterViewChecked() {
    this.removeApstrinic();
  }

  private removeApstrinic() {
    if (!this.env.showAptrinsic) {
      let element = document.getElementById('apt-widget');

      if (element) {
        element.remove();
      }
    }
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMenuItems() {
    let isSelected = false;

    if (this.location.path().match(this.estimateURL)) {
      isSelected = true;
    }

    this.menuItems = [];

    this.featureMenuItems = [
      {
        text: this.translation.translate('libraries.costLibraries.title'),
        link: '/libraries',
        icon: 'monetization_on',
        selected: false,
        featureName: 'Twine_CostLib',
        id: 'left-nav-menu-item-cost-library'
      },
      {
        text: this.translation.translate('estimates.title'),
        link: '/estimates',
        icon: 'folder_project',
        selected: false,
        featureName: 'Twine_Estimate',
        id: 'left-nav-menu-item-estimate'
      }
    ];
  }

  // private addEstimateToFeatureMenu() {
  //   if (!this.featureMenuItems.any(fmi => fmi.link === '/estimates')) {
  //     // TODO: Use a unique estimate icon
  //     this.featureMenuItems.push({ text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' });
  //   }
  // }

  clickMenu(menuText) {
    let match = this.menuItems.firstOrDefault(mi => mi.text == menuText);

    if (match) {
      //de-select all
      this.menuItems.forEach(mi => (mi.selected = false));
      this.featureMenuItems.forEach(mi => (mi.selected = false));

      //select this one
      match.selected = true;
    }

    match = this.featureMenuItems.firstOrDefault(mi => mi.text == menuText);

    if (match) {
      //de-select all
      this.featureMenuItems.forEach(mi => (mi.selected = false));
      this.menuItems.forEach(mi => (mi.selected = false));
      //select this one
      match.selected = true;
    }
  }

  onKeyExpandCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.clickMenuExpandCollapse();
    }
  }

  onKeyMenu(event: KeyboardEvent, menuText: string, menuLink: string) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.clickMenu(menuText);
      this.router.navigate([menuLink]);
    }
  }

  isModal = false;

  signOut() {
    localStorage.clear();
    this.store.dispatch(new ClearToken());
    this.isSignOut = true;
    this.router.navigate(['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]);
  }

  setLanguage(lang: string) {
    this.translation.setActiveLang(lang);
  }
}
