import { Component, Renderer2, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, takeWhile, withLatestFrom, takeUntil } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { Key } from 'wijmo/wijmo';
import { CredentialService, AuthFacade } from '@hcworkspace/persist';
import { environment } from '../environments/environment';
import * as LogRocket from 'logrocket';
import { watch } from 'rxjs-watcher';
import { TwinePersistConfig, AppconfigFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { FeatureFacade } from 'libs/twine-persist/src/lib/+state/feature/feature.facade';
import { TranslocoService } from '@ngneat/transloco';
import { ModalUrlService } from 'libs/twine-libraries/src/lib/utils/modal-url-service';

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
    //toggle menu width
    this.appConfigFacade.setNavMenuExpand(!this.isMenuExpanded);
  }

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

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });

    this.menuItems = [
      //{ text: 'Dashboard', link: '/dashboard', icon: 'projects', selected: false },
      //{ text: 'Projects', link: '/dashboard', icon: 'projects', selected: false },
      //{ text: 'Estimates', link: '/estimates', icon: 'projects', selected: false },
      { text: this.translation.translate('libraries.costLibraries.title'), link: '/libraries', icon: 'monetization_on', selected: true, featureName: '' },
      //{ text: 'Settings', link: '/dashboard', icon: 'projects', selected: false },
    ];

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

    //TODO: Fix it once feature flag ready
    // this.featureFacade.featureFlagData$
    // .pipe(takeUntil(this.unsubscribe))
    // .subscribe(data => {
    //   // Right way?
    //   if (data["Twine_Estimate"]) {
    //     this.addEstimateToFeatureMenu();
    //   }
    // });

    this.appConfigFacade.navMenuExpand$.pipe(takeUntil(this.unsubscribe)).subscribe(isMenuExpand => {
      if (isMenuExpand != null) {
        this.isMenuExpanded = isMenuExpand;
        this.navMenuWidth();
      }
    });
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMenuItems() {

    if (this.env.env === 'dev') {
      this.menuItems = [
        //{ text: 'Dashboard', link: '/dashboard', icon: 'projects', selected: false },
        //{ text: 'Projects', link: '/dashboard', icon: 'projects', selected: false },
        { text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, id: 'left-nav-menu-item-estimate' },
        { text: this.translation.translate('libraries.costLibraries.title'), link: '/libraries', icon: 'monetization_on', selected: true, id: 'left-nav-menu-item-cost-library' },
        //{ text: 'Settings', link: '/dashboard', icon: 'projects', selected: false },
      ];
    } else {
      this.menuItems = [
        { text: this.translation.translate('libraries.costLibraries.title'), link: '/libraries', icon: 'monetization_on', selected: true, id: 'left-nav-menu-item-cost-library' },
      ];
    }
  }

  private addEstimateToFeatureMenu() {
    if (!this.featureMenuItems.any(fmi => fmi.link === '/estimates')) {
      // TODO: Use a unique estimate icon
      this.featureMenuItems.push({ text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' });
    }
  }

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
