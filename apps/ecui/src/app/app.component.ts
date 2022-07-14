import { Component, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, ClearToken } from './+state/app.reducer';
import { filter, takeWhile, withLatestFrom, takeUntil } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
//import { CredentialService, AuthFacade } from '@hcworkspace/ecui/twine-persist';
import * as LogRocket from 'logrocket';
import { watch } from 'rxjs-watcher';
import {
  TwinePersistConfig,
  //AppconfigFacade,
  TwinePersistConfigService,
 // CustomerFacade,
} from '@hcworkspace/ecui/twine-persist';
// import { FeatureFacade } from '@hcworkspace/ecui/twine-persist';
import { TranslocoService } from '@ngneat/transloco';
import { Location } from '@angular/common';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
//import { MepAuthApi } from '@hcworkspace/ecui/mepauthenticate';
import { MEPEstimateDto, SharedEstimateService } from '@hcworkspace/ecui/estimates/data-access';
import { Estimate } from '@hcworkspace/ecui/estimates/feature';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { FormatParse } from '@hcworkspace/ecui/utils-common';
import { BnNgIdleService } from 'bn-ng-idle';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { UtilityService } from './services/Utility.Service';
import { MepAuthenticateFacade, LogRocketService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss', './app.component.css'],
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  menuData = null;
  menuItems: any[] = null;
  featureMenuItems: any[] = [];
  // TODO: Uncomment if used
  //showBusy$: Observable<boolean>;
  //featureFlagData$ = this.featureFacade.featureFlagData$;
  //featureFlagAcquired$ = this.featureFacade.featureFlagsAcquired$;
  authSessionAcquired$ = this.mepAuthenticateFacade.sessionAcquired$;
  customerLoaded$ = this.customerFacade.loaded$;
  //customerError$ = this.customerFacade.error$;
  isSignOut = false;

  estimateURL: string;
  projectURL: string;
  isMenuExpanded = true;
  menuWidths = ['256px', '52px'];
  menuWidth = this.menuWidths[0];

  alive = true;

  userName: string;
  userEmail: string;
  private unsubscribe = new Subject<void>();
  // Or just use {id, name} instead
  estimate: Estimate;
  get estimateName(): string {
    return this.estimate?.name;
  }
  estimateDtos: MEPEstimateDto[];
  idleTimeout: number = 0;

  // clickMenuExpandCollapse() {
  //   this.appConfigFacade.setNavMenuExpand(!this.isMenuExpanded);
  // }

  //toggle menu width
  navMenuWidth() {
    if (this.isMenuExpanded) this.menuWidth = this.menuWidths[0];
    else this.menuWidth = this.menuWidths[1];
  }

  constructor(
    //private authFacade: AuthFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    //private readonly credentialsService: CredentialService,
    private router: Router,
    private readonly store: Store<AppState>,
   // private featureFacade: FeatureFacade,
    //@Inject(TwinePersistConfigService) private env: TwinePersistConfig,
    private translation: TranslocoService,
    private readonly modalUrlService: ModalUrlService,
    //private appConfigFacade: AppconfigFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private customerFacade: CustomerFacade,
    private location: Location,
   // private appApi: MepAuthApi,
    private sharedEstimateService: SharedEstimateService,
    private bnIdle: BnNgIdleService,
    private aptrinsicService: AptrinsicService,
    private utilityService: UtilityService,
    private logRocketService: LogRocketService,

  ) {
    this.estimateURL = '/estimates';
    this.projectURL = '/projects';

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.showVerticalMenu = false;
      this.isModal = this.modalUrlService.isModal(event.url);
      this.showEstimateHeader(undefined);
    });
    //this.idleTimeout = this.credentialsService.setIdleTimeoutMinutes;
  }

  ngOnInit() {
    if (this.idleTimeout > 0) {
     // this.bnIdle.startWatching(this.credentialsService.setIdleTimeoutMinutes * 60).subscribe((isTimedOut: boolean) => {
      //  if (isTimedOut) this.signOut();
     // });
    }
    this.removeApstrinic();
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        takeWhile(() => this.alive),
        filter((token) => token != null && token.accessToken != null && token.accessToken.trim() != ''),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        watch('LR setup')
      )
      .subscribe(([x, lr]) => {
        /*this.applicationSettingsFacade.companySettings$.subscribe(data=>console.log("companySettings", data))
        this.customerFacade.customer$.subscribe(data => {
          console.log("customer", data)
          this.applicationSettingsFacade.loadCompanySettings(data.organization_id)
        })*/

        this.userName = x.name;
        this.userEmail = x.email;
        localStorage.setItem('userName', this.userName);
        localStorage.setItem('userEmail', this.userEmail);
        localStorage.setItem('userId', x.uuid);

        if (lr) {
          this.aptrinsicService.initializeGainsight();
          // if (this.env.logRocketProjectId) {
          //   LogRocket.init(this.env.logRocketProjectId);
          //   LogRocket.startNewSession();
          //   LogRocket.identify(this.userName, {
          //     name: this.userName,
          //     email: this.userEmail,
          //   });
          // }
        }
        //register logged in user's name and email with gainsight
        if (window['aptrinsic']) {
          window['aptrinsic'](
            'identify',
            {
              id: this.userEmail, // Required for logged in app users
              email: this.userEmail,
              signupDate: 1516234662215, //UTC in milliseconds
            },
            {
              id: 'Trimble - TWINE', //Required
              name: 'Trimble - TWINE',
            }
          );
        }

        // Check expired token
        if (new Date(x.expires) > new Date()) {
          this.applicationSettingsFacade.loadUserAppSettings();
        }
      });
      this.logRocketService.initLogRocket();

    //this.showBusy$ = this.store.select(state => state.isBusy);

    this.menuItems = [];
    this.menuData = [{ text: 'Dashboard', link: '/dashboard', dataTest: 'dashboard-link' }];

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe((lang) => {
      // Commented out since translation isn't loaded successfully even if language is changed
      //this.loadMenuItems();
      localStorage.setItem('languageId', lang);
      document.title = this.translation.translate('appName');
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        FormatParse.translationLoaded(this.translation);
        this.loadMenuItems();
        document.title = this.translation.translate('appName');
      });

    //TODO: Fix it once feature flag ready
    //  this.mepAuthenticateFacade.validAuthentication$.pipe(takeUntil(this.unsubscribe)).subscribe((valid) => {
    //   // this.featureFacade.featureFlagsAcquired$.pipe(takeUntil(this.unsubscribe)).subscribe((flag) => {
    //   //   this.featureFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
    //   //     if (/*valid &&*/ flag && data != null) {
    //        // localStorage.setItem('allowedFeatures',JSON.stringify({data}));
    //         if (data['Twine_Estimate'] && data['Twine_CostLib']) {
    //           if (this.location.path().match(this.estimateURL) && !this.location.path().match(this.projectURL)) {
    //             this.featureMenuItems.find((data) => {
    //               if (data.featureName === 'Twine_Estimate') data.selected = true;
    //             });
    //           } else if (this.location.path().match(this.projectURL)) {
    //             this.featureMenuItems.find((data) => {
    //               if (data.featureName === 'Twine_Project') data.selected = true;
    //             });
    //           } else {
    //             this.featureMenuItems.find((data) => {
    //               if (data.featureName === 'Twine_CostLib') data.selected = true;
    //             });
    //           }
    //         } else if (
    //           !data['Twine_Estimate'] &&
    //           data['Twine_CostLib'] &&
    //           (this.router.url.includes('login') || this.router.url.includes('estimates') || this.router.url === '/')
    //         ) {
    //           this.router.navigate(['libraries']);
    //           this.featureMenuItems.find((data) => {
    //             if (data.featureName === 'Twine_CostLib') data.selected = true;
    //           });
    //         } else if (
    //           !data['Twine_CostLib'] &&
    //           data['Twine_Estimate'] &&
    //           (this.router.url.includes('login') || this.router.url.includes('libraries') || this.router.url === '/')
    //         ) {
    //           this.router.navigate(['estimates']);
    //           this.featureMenuItems.find((data) => {
    //             if (data.featureName === 'Twine_Estimate') data.selected = true;
    //           });
    //         } else if (!data['Twine_Estimate'] && !data['Twine_CostLib']) {
    //           this.router.navigate(['AccessForbidden']);
    //         }
    //       }
    //       if (this.featureMenuItems.firstOrDefault((mi) => mi.selected === true))
    //         localStorage.setItem(
    //           'selectedFeature',
    //           this.featureMenuItems.firstOrDefault((mi) => mi.selected === true).link
    //         );
    //   //   });
    //   // });
    //  });

    // this.appConfigFacade.navMenuExpand$.pipe(takeUntil(this.unsubscribe)).subscribe(isMenuExpand => {
    //   this.isMenuExpanded = isMenuExpand;
    //   this.navMenuWidth();
    // });

    this.sharedEstimateService.sharedEstimate$.subscribe(estimate => {
      this.showEstimateHeader(estimate);
    });

    this.sharedEstimateService.mepEstimates$.subscribe(dtos => {
      this.estimateDtos = dtos;
    });

    this.sharedEstimateService.mepEstimateName$.subscribe(data => {
      if (this.estimateDtos) {
        const me = this.estimateDtos.firstOrDefault(dto => dto.id === data.id);
        if (me) {
          me.name = data.name;
        }
      }
    });

    this.utilityService.signOut$.subscribe(data => {
      if (data) {
        this.signOut();
      }
    });
  }

  showEstimateHeader(estimate: Estimate) {
    if (estimate && this.router.url.includes(estimate.id)) {
      // && !this.router.url.includes('addons')) {
      this.estimate = estimate;
      //} else if (this.router.url.includes('addons')) {
      //  this.estimateName = this.translation.translate('estimates.estimate.manageTotalsPage.estimateHeaderTitle');
    } else {
      this.estimateDtos = undefined;
      this.estimate = undefined;
    }
  }

  ngAfterViewChecked() {
    this.removeApstrinic();
    /* This subscribes many times! Better to use mepEstimateName$
    this.sharedEstimateService.sharedEstimate$.subscribe(estimate => {
      this.showEstimateHeader(estimate);
    });*/
  }

  private removeApstrinic() {
    // if (!this.env.showAptrinsic) {
    //   let element = document.getElementById('apt-widget');

    //   if (element) {
    //     element.remove();
    //   }
    // }
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMenuItems() {
    this.menuItems = [];

    this.featureMenuItems = [
      {
        text: this.translation.translate('libraries.costLibraries.title'),
        link: '/libraries',
        icon: 'monetization_on',
        selected: false,
        featureName: 'Twine_CostLib',
        id: 'left-nav-menu-item-cost-library',
      },
      {
        text: this.translation.translate('estimates.title'),
        link: '/estimates',
        icon: 'folder_project',
        selected: false,
        featureName: 'Twine_Estimate',
        id: 'left-nav-menu-item-estimate',
      },
      {
        text: this.translation.translate('projects.title'),
        link: '/projects',
        icon: 'projects',
        selected: false,
        featureName: 'Twine_Project',
        id: 'left-nav-menu-item-project',
      },
    ];
  }

  // private addEstimateToFeatureMenu() {
  //   if (!this.featureMenuItems.any(fmi => fmi.link === '/estimates')) {
  //     // TODO: Use a unique estimate icon
  //     this.featureMenuItems.push({ text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' });
  //   }
  // }

  clickMenu(menuText) {
    let match = this.menuItems.firstOrDefault((mi) => mi.text == menuText);

    if (match) {
      //de-select all
      this.menuItems.forEach((mi) => (mi.selected = false));
      this.featureMenuItems.forEach((mi) => (mi.selected = false));

      //select this one
      match.selected = true;
    }

    match = this.featureMenuItems.firstOrDefault((mi) => mi.text == menuText);

    if (match) {
      localStorage.setItem('selectedFeature', match.link);
      //de-select all
      this.featureMenuItems.forEach((mi) => (mi.selected = false));
      this.menuItems.forEach((mi) => (mi.selected = false));
      //select this one
      match.selected = true;
    }
  }

  onKeyExpandCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
     // this.clickMenuExpandCollapse();
    }
  }

  onKeyMenu(event: KeyboardEvent, menuText: string, menuLink: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickMenu(menuText);
      this.router.navigate([menuLink]);
    }
  }

  isModal = false;

  signOut() {
    this.mepAuthenticateFacade.logout();
    // const auth = JSON.parse(localStorage.getItem('auth'));
    // const id_token_hint = auth?.token?.idToken ?? '';
    // localStorage.clear();
    // this.store.dispatch(new ClearToken());
    // this.isSignOut = true;
    // this.router.navigate([
    //   'externalRedirect',
    //   {
    //     externalUrl:
    //      // this.credentialsService.logoutUrl +
    //       id_token_hint// +
    //       //this.credentialsService.logoutRedirectUrl +
    //       //this.credentialsService.redirectUrl,
    //   },
    // ]);
  }

  setLanguage(lang: string) {
    this.translation.setActiveLang(lang);
    FormatParse.setLocale(lang);
  }
}
