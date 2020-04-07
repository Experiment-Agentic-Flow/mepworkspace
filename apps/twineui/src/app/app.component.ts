import { Component, Renderer2, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, takeWhile, withLatestFrom, takeUntil } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { Key } from '@grapecity/wijmo';
import { CredentialService, AuthFacade } from '@hcworkspace/persist';
import * as LogRocket from 'logrocket';
import { watch } from 'rxjs-watcher';
import { TwinePersistConfig, AppconfigFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { FeatureFacade } from 'libs/twine-persist/src/lib/+state/feature/feature.facade';
import { TranslocoService } from '@ngneat/transloco';
import { ModalUrlService } from 'libs/twine-libraries/src/lib/utils/modal-url-service';
import * as wijmo from '@grapecity/wijmo';
import { Message } from '@angular/compiler/src/i18n/i18n_ast';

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
    if (this.isMenuExpanded)
      this.menuWidth = this.menuWidths[0];
    else
      this.menuWidth = this.menuWidths[1];
  }

  constructor(
    private authFacade: AuthFacade,
    private readonly credentialsService: CredentialService,
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private featureFacade: FeatureFacade,
    @Inject(TwinePersistConfigService) public env: TwinePersistConfig,
    private translation: TranslocoService,
    private readonly modalUrlService: ModalUrlService,
    private appConfigFacade: AppconfigFacade
  ) {

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showVerticalMenu = false;
        this.isModal = this.modalUrlService.isModal(event.url);
      });
  }

  ngOnInit() {

    this.authFacade.sessionToken$.pipe(
      takeWhile(() => this.alive),
      filter(token => token !== null),
      withLatestFrom(this.authFacade.isLogRocketEnabled$),
      watch('LR setup')
    ).subscribe(([x, lr]) => {

      this.userName = x.name;
      this.userEmail = x.email;
      if (lr && this.env.logRocketProjectId) {
        LogRocket.init(this.env.logRocketProjectId);
        LogRocket.startNewSession();
        LogRocket.identify(
          this.userName,
          {
            name: this.userName,
            email: this.userEmail
          }
        );
      }
      //register logged in user's name and email with gainsight
      if (window['aptrinsic']) {
        window['aptrinsic']('identify',
          {
            id: this.userEmail,  // Required for logged in app users
            email: this.userEmail,
            signupDate: 1516234662215,  //UTC in milliseconds
          },
          {
            id: 'Trimble - TWINE',  //Required
            name: 'Trimble - TWINE',
          });
      }
    }
    );

    this.showBusy$ = this.store.select(state => state.isBusy);

    // Uncomment if needed.
    // this.renderer.listen('window', 'storage', event => {
    //   this.store.dispatch(new Storage(event.key));
    // });

    this.menuItems = [];

    this.menuData = [
      { text: 'Dashboard', link: '/dashboard', dataTest: 'dashboard-link' }
    ];

    this.translation.langChanges$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((lang) => {
        this.loadMenuItems();
        localStorage.setItem('languageId', lang);
      });

    this.translation.events$.pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMenuItems();
      });

    // //TODO: Fix it once feature flag ready
    // this.featureFacade.featureFlagData$
    // .pipe(takeUntil(this.unsubscribe))
    // .subscribe(data => {
    //   // Right way?
    //   if (data["Twine_Estimate"]) {
    //     this.addEstimateToFeatureMenu();
    //   }
    // });

    this.appConfigFacade.navMenuExpand$.pipe(takeUntil(this.unsubscribe)).subscribe(isMenuExpand => {
      this.isMenuExpanded = isMenuExpand;
      this.navMenuWidth();
    });

    wijmo.setLicenseKey("Trimble Information Technology,dev-twine.trimbleplatform.ninja,586478718625317#B0MlbTxQUW6kUYHVzUwVGOGtydSxmcD3meydUaNZmMUdkMvEENihTRMhURwdDcy8UR0VWbkpmZRRmWopkTWlmZ4siQx56MixmV73EOw5mQsV7NH3CbVRGOwsENKplTtJUZkZTWDlGW9w6dih6bNhkTnhDOykWMJV5SBxkSFJDbR3mYZJWeP3EOmhnaQJEMKNUVBpFWmh6L4d6TnVHcrJWatJ6N4QUZGFnNTVXdBdDVxgmUtdUUqdnZ9dWSIF7UCBVWMVFcGtWZplGdvclcxY5NsN7ThdTMvdHayMlVMR5KWRUZUFXdoRDVw5GdKdjS8NGR9hkd5BVMzpWcUpncNp5MYVkI0IyUiwiIFVENxcTMCZjI0ICSiwCM4ATO7AjNxEjM0IicfJye35XX3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTis7W0ICZyBlIsICO4AjMxEDIzEzMwAjMwIjI0ICdyNkIsISYq9Wau9Sby3mZ4FGbwVGbi5WayRnLl9Wa7RXL6VGZiojIz5GRiwiI9d6bs3mboNWZUBibvlGdh5mcvZmbJBSZsJWbpJHViojIh94QiwiI7EzM5IjN8EzN8cDN6gTNiojIklkIs4nIxYHMyAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRiwiI34TUSVFNIp5MWJ7KtN4RShHbwZlcQpnVxNjRXhzTI54USF7Q8E4d6Fnb8I4QM5GTNhjdGZHNlVEOJN5V6lmV9hVQwFkVPd5YqhTWkN4dyMTTIR5LeJTU");
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMenuItems() {
    this.menuItems = [
      { text: this.translation.translate('libraries.costLibraries.title'), link: '/libraries', icon: 'monetization_on', selected: true, id: 'left-nav-menu-item-cost-library' },
    ];

    this.featureMenuItems = [
      { text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' }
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
      this.menuItems.forEach(mi => mi.selected = false);
      this.featureMenuItems.forEach(mi => mi.selected = false);

      //select this one
      match.selected = true;
    }

    match = this.featureMenuItems.firstOrDefault(mi => mi.text == menuText);

    if (match) {
      //de-select all
      this.featureMenuItems.forEach(mi => mi.selected = false);
      this.menuItems.forEach(mi => mi.selected = false);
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
    this.router.navigate(['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]);
  }

  setLanguage(lang: string) {
    this.translation.setActiveLang(lang);
  }
}
