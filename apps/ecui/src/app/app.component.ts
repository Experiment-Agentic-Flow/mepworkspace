import { Location } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { EstimatesFacade, MEPEstimateDto, SharedEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { KeyboardEventKey, TitleBarItem, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import {
  FormatParse,
  ModalUrlService,
  TranslationUtils,
  TranslationLanguageChanged,
  FieldPath,
} from '@hcworkspace/ecui/utils-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoEvents, TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
//import { BnNgIdleService } from 'bn-ng-idle';
import { Subject } from 'rxjs';
import { watch } from 'rxjs-watcher';
import { filter, skip, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
import { AppState } from './+state/app.reducer';
import { ROUTE_PATHS } from './app.constants';
import { UtilityService } from './services/Utility.Service';
import { environment } from '../environments/environment';
import { KnownAppWindow, Message, MultiWindowService } from 'ngx-multi-window';
import { UserAppSettingManager, UserDataModelValue } from '@hcworkspace/ecui/shared/components';
import { LabEqRateTable } from "@hcworkspace/ecui/shared/labor-equip-databases/feature";
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';

class FeatureMenuItem {
  text: string;
  link: string;
  icon: string;
  isSvgIcon = true;
  selected = false;
  featureName: string;
  id: string;
}

// we don't seem to use this yet
class MenuItem {
  text: string;
  selected = false;
}

@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss', './app.component.css'],
})
export class AppComponent implements OnInit {
  hideMenu = false;
  showVerticalMenu = false;
  showRightNavMenu = true;
  menuData = null;
  menuItems: MenuItem[] = null;
  featureMenuItems: FeatureMenuItem[] = [];
  graphicalTakeoffMenuItems: FeatureMenuItem[] = [];
  // TODO: Uncomment if used
  //showBusy$: Observable<boolean>;
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  featureFlagLoaded$ = this.licenseFacade.flagsLoaded$;
  authSessionAcquired$ = this.mepAuthenticateFacade.sessionAcquired$;
  customerLoaded$ = this.customerFacade.loaded$;
  isSidebarShown$ = this.navigationFacade.isSidebarShown$;
  isSignOut = false;

  labEqDatabaseURL: string;
  labEqRateTableURL: string;
  estimateOpenedURL: string;
  estimateURL: string;
  projectURL: string;
  drawingsURL: string;
  graphicalTakeoffURL: string;
  settingsURL: string;
  eulaURL: string;
  isMenuExpanded = true;
  menuWidths = ['256px', '52px'];
  menuWidth = this.menuWidths[0];
  twine_2DTO = 'Twine_2DTO';
  twine_Estimate = 'Twine_Estimate';

  alive = true;

  translationLanguageChanged: TranslationLanguageChanged;
  testing = false;

  userName: string;
  userEmail: string;
  closeTabs: string = 'closeTabs';
  private unsubscribe = new Subject<void>();

  titleBarItem: TitleBarItem;
  allTitleBarItems: TitleBarItem[];
  
  idleTimeout: number = 0;
  browserRefresh = 'browserRefresh';
  knownWindowsList: KnownAppWindow[];
  estimateId: string;
  allEstimates: MEPEstimateDto[];
  activeEstimate: MEPEstimateDto;
  disableApplication = false;
  isTranslationLoaded = false;

  dropPanelLabelNavigateBack = "";
  dropPanelLabelNumberOfItems = "";
  dropPanelLabelSwitchItem = "";

  clickMenuExpandCollapse() {
    this.navigationFacade.setIsSidebarExpanded(!this.isMenuExpanded);
  }

  //toggle menu width
  navMenuWidth() {
    if (this.isMenuExpanded) this.menuWidth = this.menuWidths[0];
    else this.menuWidth = this.menuWidths[1];
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler(event: FocusEvent): void {
    this.saveAndClearTabMultiWindowService();
    localStorage.setItem(this.closeTabs, 'true');
  }

  @HostListener('window:unload', ['$event'])
  unloadHandler(event: FocusEvent): void {
    this.saveAndClearTabMultiWindowService();
    localStorage.removeItem(this.closeTabs);
    localStorage.removeItem(this.browserRefresh);
  }

  private saveAndClearTabMultiWindowService() {
    let parentTabId = localStorage.getItem(this.estimateId + "-parentTabId");
    if (this.location.path().match(this.estimateURL) && this.multiWindowService.id === parentTabId) {
      this.resetParentTabId(this.estimateId );
    }
    this.multiWindowService.saveWindow();
    this.multiWindowService.clear();
  }

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private readonly store: Store<AppState>,
    private licenseFacade: LicenseFacade,
    private translation: TranslocoService,
    private readonly modalUrlService: ModalUrlService,
    private customerFacade: CustomerFacade,
    private location: Location,
    private sharedEstimateService: SharedEstimateService,
    private titleBarService: TitleBarService,
    private aptrinsicService: AptrinsicService,
    private utilityService: UtilityService,
    private logRocketService: LogRocketService,
    private navigationFacade: NavigationFacade,
    //private stateService: StateService,
    private multiWindowService: MultiWindowService,
    private estimatesFacade: EstimatesFacade,
    private userAppSettingManager: UserAppSettingManager,
    private sharedUserSettingsFacade: SharedUserSettingsFacade
  ) {
    this.labEqDatabaseURL = "/labor/tables";
    this.labEqRateTableURL = "/labor/ratetable";
    this.estimateOpenedURL = '/estimates/';
    this.estimateURL = '/estimates';
    this.projectURL = '/projects';
    this.drawingsURL = '/drawings';
    this.graphicalTakeoffURL = '/graphical-takeoff';
    this.settingsURL = '/settings';
    this.eulaURL = '/eula';
    let drawingsMenu;

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, (event) =>
      this.languageChanged(event)
    );

    this.estimatesFacade.allEstimates$
      .pipe(
        filter((allEstimates) => !!allEstimates),
        takeUntil(this.unsubscribe)
      )
      .subscribe((allEstimates) => {
        this.allEstimates = allEstimates;
      });

    // Set default
    this.navigationFacade.setIsSidebarShown(false);

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.showVerticalMenu = false;
      this.isModal = this.modalUrlService.isModal(event.url);
      this.navigationFacade.setIsSidebarShown(this.isSidebarShow(event));

      if (event.url.includes(this.drawingsURL)) {
        this.estimateId = event.url.split('=')[1];
        this.activeEstimate = this.allEstimates.find((estimate) => estimate.id === this.estimateId);

        // Reset titleBarItem
        this.titleBarItem = undefined;
        setTimeout(() => {
          this.titleBarItem = { id: this.activeEstimate.id, name: this.activeEstimate.name };
        }, 0);

        this.showRightNavMenu = false;
      } else if (event.url === this.graphicalTakeoffURL || event.url === this.settingsURL) {
        this.showRightNavMenu = false;
      } else {
        this.showRightNavMenu = true;
      }
      drawingsMenu = this.graphicalTakeoffMenuItems.find((f) => f.featureName === this.twine_2DTO);
      if (this.location.path().indexOf(this.estimateOpenedURL) > -1) {
        if (!this.featureMenuItems.includes(drawingsMenu)) {
          let estimateMenuIndex = this.featureMenuItems.findIndex((f) => f.featureName === this.twine_Estimate);
          if (estimateMenuIndex > -1) {
            this.featureMenuItems.splice(estimateMenuIndex + 1, 0, drawingsMenu);
          }
        }
      } else {
        this.featureMenuItems.remove(drawingsMenu);
      }

      if (this.titleBarService.titleBarMode === TitleBarMode.Estimate)
        this.setTitleBarItem(undefined);
    });

    router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        localStorage.setItem(this.browserRefresh, JSON.stringify(!router.navigated));
      }
    });
  }

  titleBarItemChanged(titleBarItem) {
    this.setTitleBarLabels();
    this.setTitleBarItem(titleBarItem);
  }    

  titleBarItemNameChange(nameAndId: {id: string, name: string}) : TitleBarItem{
    this.titleBarItem = undefined;
    if (this.allTitleBarItems && nameAndId) {
      const me = this.allTitleBarItems.firstOrDefault((dto) => dto.id === nameAndId.id);
      if (me) {
        me.name = nameAndId.name;
      }
      return me;
    } else if(nameAndId) {
      return nameAndId;
    }
  }

  ngOnInit() {
    //condition not used hence commented
    // if (this.idleTimeout > 0) {
    // this.bnIdle.startWatching(this.credentialsService.setIdleTimeoutMinutes * 60).subscribe((isTimedOut: boolean) => {
    //  if (isTimedOut) this.signOut();
    // });
    // }
    this.removeApstrinic();

    this.mepAuthenticateFacade.sessionAcquired$
      .pipe(takeWhile(() => this.alive))
      .subscribe((status) => this.navigationFacade.setIsSidebarShown(status));

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        takeWhile(() => this.alive),
        filter((token) => token != null && token.accessToken != null && token.accessToken.trim() != ''),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        watch('LR setup')
      )
      .subscribe(([x, lr]) => {
        this.userName = x.name;
        this.userEmail = x.email;
        localStorage.setItem('userName', this.userName);
        localStorage.setItem('userEmail', this.userEmail);
        localStorage.setItem('userId', x.uuid);
        localStorage.setItem('environment_env', environment.env);
        localStorage.setItem('environment_production', environment.production ? true.toString() : false.toString());
        localStorage.setItem('environment_dev', environment.env === "dev" ? true.toString() : false.toString());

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
      });
    this.logRocketService.initLogRocket();

    //this.showBusy$ = this.store.select(state => state.isBusy);

    this.menuItems = [];
    this.menuData = [{ text: 'Dashboard', link: '/dashboard', dataTest: 'dashboard-link' }];

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe((lang) => {
      // Commented out since translation isn't loaded successfully even if language is changed
      this.loadMenuItems();
      localStorage.setItem('languageId', lang);
      document.title = this.translation.translate('appName');
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.isTranslationLoaded = true;
        if (this.disableApplication) {
          this.showAlert('app.alertMessage');
        }
        FormatParse.translationLoaded(this.translation);
        this.loadMenuItems();
        document.title = this.translation.translate('appName');
      });

    this.sharedUserSettingsFacade
      .userSettings$
      .pipe(skip(1))
      .subscribe((userDataModelValue) => {
        let selectedNavMenu = userDataModelValue.selectedNavMenu;


        //TODO: Fix it once feature flag ready
        this.mepAuthenticateFacade.validAuthentication$.pipe(takeUntil(this.unsubscribe)).subscribe((valid) => {
          this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagsLoaded) => {
            this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
              if (/*valid &&*/ flagsLoaded && data != null) {
                localStorage.setItem('allowedFeatures', JSON.stringify({ data }));

                if (data.Twine_Estimate && data.Twine_CostLib) {
                  if (this.location.path().match(this.projectURL) || selectedNavMenu === ROUTE_PATHS.PROJECTS) {
                    this.featureMenuItems.find((menuItem) => {
                      if (menuItem.featureName === 'Twine_Project') 
                        menuItem.selected = true;
                    });
                  } else if (selectedNavMenu === ROUTE_PATHS.LIBRARIES) {
                    this.featureMenuItems.find((menuItem) => {
                      if (menuItem.featureName === 'Twine_CostLib') 
                        menuItem.selected = true;
                    });
                  } else {
                    this.featureMenuItems.find((menuItem) => {
                      if (menuItem.featureName === 'Twine_Estimate') {
                        menuItem.selected = true;
                      }
                    });
                  }
                } else if (
                  !data.Twine_Estimate &&
                  data.Twine_CostLib &&
                  (this.router.url.includes(ROUTE_PATHS.LOGIN) ||
                    this.router.url.includes(ROUTE_PATHS.ESTIMATES) ||
                    this.router.url === '/')
                ) {
                  this.router.navigate([ROUTE_PATHS.LIBRARIES]);
                  this.featureMenuItems.find((menuItem) => {
                    if (menuItem.featureName === 'Twine_CostLib') 
                      menuItem.selected = true;
                  });
                } else if (
                  !data.Twine_CostLib &&
                  data.Twine_Estimate &&
                  (this.router.url.includes(ROUTE_PATHS.LOGIN) ||
                    this.router.url.includes(ROUTE_PATHS.LIBRARIES) ||
                    this.router.url === '/')
                ) {
                  this.router.navigate([ROUTE_PATHS.ESTIMATES]);
                  this.featureMenuItems.find((menuItem) => {
                    if (menuItem.featureName === 'Twine_Estimate') 
                      menuItem.selected = true;
                  });
                } else if (!data.Twine_Estimate && !data.Twine_CostLib) {
                  this.router.navigate([ROUTE_PATHS.ACCESS_FORBIDDEN]);
                }
              }

              if (this.featureMenuItems.firstOrDefault((mi) => mi.selected === true)) {
                localStorage.setItem(
                  'selectedFeature',
                  this.featureMenuItems.firstOrDefault((mi) => mi.selected === true).link
                );
              }
            });
          });
        });
    });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe)).subscribe((isMenuExpand) => {
      this.isMenuExpanded = isMenuExpand;
      this.navMenuWidth();
    });
    
    this.sharedEstimateService.sharedEstimate$.subscribe((estimate) => {
      //this.showEstimateHeader(estimate);
      this.setEstimateId(estimate?.id);
    });
    
    this.estimatesFacade.selectedEstimateId$.subscribe((id) => {
      this.setEstimateId(id);
    });

/*
    this.sharedEstimateService.mepEstimates$.subscribe((dtos) => {
      this.estimateDtos = dtos;
    });

    this.sharedEstimateService.mepEstimateName$.subscribe((data) => {
      if (this.estimateDtos) {
        const me = this.estimateDtos.firstOrDefault((dto) => dto.id === data.id);
        if (me) {
          me.name = data.name;
        }
      }
    });
*/

    this.titleBarService.allTitleBarItems$.pipe(takeUntil(this.unsubscribe)).subscribe((allTitleBarItems) => {
      this.allTitleBarItems = allTitleBarItems;
    });

    this.titleBarService.titleBarItemName$.pipe(takeUntil(this.unsubscribe)).subscribe((nameAndId) => { 
      let titleBarItem = this.titleBarItemNameChange(nameAndId);
      setTimeout(() => {        
        this.setTitleBarItem(titleBarItem);
      }, 0);
    });

    this.titleBarService.titleBarItem$.pipe(takeUntil(this.unsubscribe)).subscribe((titleBarItem) => {
      this.titleBarItemChanged(titleBarItem);
    });

    this.utilityService.signOut$.subscribe((data) => {
      if (data) {
        this.signOut();
      }
    });

    this.knownWindowsList = this.multiWindowService.getKnownWindows().filter((window) => window.id !== this.multiWindowService.id);

    this.multiWindowService.onWindows().subscribe((knownWindows) => {
      this.knownWindowsList = knownWindows.filter((window) => window.id !== this.multiWindowService.id);
      if (this.isTakeoffPage()) {
        if (!this.activeEstimate) {
          if (this.location.path().includes(this.drawingsURL)) {
            this.estimateId = this.location.path().split('=')[1];
          }
          this.activeEstimate = this.allEstimates.find((estimate) => estimate.id === this.estimateId);
        }

        let parentTabId = localStorage.getItem(this.activeEstimate.id + "-parentTabId");
        if (parentTabId === "undefined" && !this.disableApplication) {
          this.disableApplication = true;
          if (this.isTranslationLoaded) {
            this.showAlert('app.alertMessage');
          }
        }
      } else if (this.location.path().match(this.estimateURL)) {
          this.onLoadingEstimates();
      } else if (this.location.path()){
        this.resetParentTabId(this.getEstimateIdByWindowId());
      }
    });

    // Listen estimate grid info name changes and update 2d takeoff page state and title bar
    this.multiWindowService
      .onMessage()
      .pipe()
      .subscribe((value: Message) => {
        if (value.event === 'updateEstimate') {
          let estimate: MEPEstimateDto = value.data.estimate;
          if (this.activeEstimate.id === estimate.id) {
            this.estimatesFacade.updateEstimate(estimate);
            this.titleBarItem = { id: '', name: estimate.name };
          }
        }
      });
  }

  private showAlert(key: string) {
    let message = this.translation.translate(key);
    alert(message);
  }
  
  isTakeoffPage(): boolean {
    if (
      this.location.path().match(this.drawingsURL) ||
      this.location.path().match(this.graphicalTakeoffURL) ||
      this.location.path().match(this.settingsURL)
    ){
      return true;
    }
    return false;
  }

  onLoadingEstimates() {
    let childWindow = this.knownWindowsList.filter((tab) => tab.name === this.estimateId);
    let drawingsMenu = this.featureMenuItems.firstOrDefault((mi) => mi.featureName === this.twine_2DTO);
    if (childWindow.length <= 0 && drawingsMenu) {
      if (drawingsMenu.selected) {
        this.estimatesFacade.openingCanvasTab(false);
        drawingsMenu.selected = false;
      }
    } else if (drawingsMenu && !drawingsMenu.selected) {
      this.estimatesFacade.openingCanvasTab(false);
      drawingsMenu.selected = true;
    }

    // For Estimate grid page
    if (this.location.path().split(this.estimateOpenedURL)[1]?.isGuid()) {
      let estimateId = this.getEstimateIdByWindowId();

      // Handled multiple estimates opened scenarios
      // For example, Estimates A and B are opened with 2d takeoff pages

      // Switch Estimate B to A
      if (this.estimateId && this.estimateId !== this.location.path().split(this.estimateOpenedURL)[1]) {
        this.resetParentTabId(this.location.path().split(this.estimateOpenedURL)[1]);
      }
      // Switch Estimate A to B
      else if (estimateId && this.estimateId !== estimateId) {
        this.resetParentTabId(estimateId);
      }
    }
    // For Estimates list page
    else if (childWindow.length > 0) {
      this.resetParentTabId(this.getEstimateIdByWindowId());
    }
  }
  
  getEstimateIdByWindowId(): string {
    let estimateId: string;
    Object.values(localStorage).forEach((value, index) => {
      if (value === this.multiWindowService.id) {
        let key = localStorage.key(index);
        estimateId = key?.split('-parentTabId')[0];
      }
    });
    return estimateId;
  }

  resetParentTabId(estimateId: string) {
    if (estimateId) {
      localStorage.setItem(estimateId + '-parentTabId', undefined);
    }
  }

  setEstimateId(id: string) {
    this.estimateId = id;
    if (this.location.path().includes(this.drawingsURL)) {
      this.multiWindowService.name = location.href.split('=')[1];
    }
  }

  navigateAndSelect(url: string, id: string) {
    if ( ! this.testing)
      this.router.navigate([url]).then(() => this.titleBarService.selectTitleBarItem(id));
    else
      this.titleBarService.selectTitleBarItem(id);
  }

  switchTitleBarItem(id: string) {
    if (id) {
      const titleBarMode = this.titleBarService.titleBarMode;
      
      if (titleBarMode === TitleBarMode.Estimate) {
        const url = this.estimateURL + "/" + id;
        this.setEstimateId(id);
        this.navigateAndSelect(url, id);    
      } else if (titleBarMode === TitleBarMode.LabEqRateTable) {
        const url = this.labEqRateTableURL + "/" + id;
        this.navigateAndSelect(url, id);    
      } else if (titleBarMode === TitleBarMode.LabEqDatabase) {
        const url = this.labEqDatabaseURL + "/" + id;
        this.navigateAndSelect(url, id);    
      }
    }
  }

  returnToParent() {
    const titleBarMode = this.titleBarService.titleBarMode;
    if (titleBarMode === TitleBarMode.Estimate) {
      const estimate = this.titleBarItem as Estimate;
      if (estimate && ! this.testing)
        this.router.navigate([`/projects/${estimate.projectId}/estimates`]);
    } else if (titleBarMode === TitleBarMode.LabEqRateTable) {
      const labEqRateTable = this.titleBarItem as LabEqRateTable;
      if (labEqRateTable && ! this.testing)
        this.router.navigate([`/labor/tables/${labEqRateTable.databaseId}`]);
    }
  }


  isSidebarShow(event: NavigationEnd): boolean {
    if (event.url === this.settingsURL || event.url === this.eulaURL) {
      return false;
    }
    return true;
  }

  setTitleBarItem(titleBarItem: TitleBarItem) {
    if (titleBarItem && (this.router.url.includes(titleBarItem.id) || ! titleBarItem.id)) {
      // && !this.router.url.includes('addons')) {
      this.titleBarItem = titleBarItem;
      //} else if (this.router.url.includes('addons')) {
      //  this.estimateName = this.translation.translate('estimates.estimate.manageTotalsPage.estimateHeaderTitle');
    } else {
      this.allTitleBarItems = undefined;
      this.titleBarItem = undefined;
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
    this.translationLanguageChanged.destroy();
  }

  loadMenuItems() {
    this.menuItems = [];

    this.featureMenuItems = [
      {
        text: this.translation.translate('libraries.costLibraries.title'),
        link: '/libraries',
        icon: 'monetization_on',
        isSvgIcon: true,
        selected: false,
        featureName: 'Twine_CostLib',
        id: 'left-nav-menu-item-cost-library',
      },
      {
        text: this.translation.translate('estimates.title'),
        link: '/estimates',
        icon: 'folder_project',
        isSvgIcon: true,
        selected: false,
        featureName: this.twine_Estimate,
        id: 'left-nav-menu-item-estimate',
      },
      {
        text: this.translation.translate('projects.title'),
        link: '/projects',
        icon: 'projects',
        isSvgIcon: true,
        selected: false,
        featureName: 'Twine_Project',
        id: 'left-nav-menu-item-project',
      },
    ];

    this.graphicalTakeoffMenuItems = [
      {
        text: this.translation.translate('drawings.title'),
        link: this.drawingsURL,
        icon: 'icon-drawings.svg',
        isSvgIcon: false,
        selected: false,
        featureName: this.twine_2DTO,
        id: 'left-nav-menu-item-drawings',
      },
      {
        text: this.translation.translate('takeoff.title'),
        link: this.graphicalTakeoffURL,
        icon: 'icon-takeoff.svg',
        isSvgIcon: true,
        selected: false,
        featureName: 'Twine_2DTO',
        id: 'left-nav-menu-item-takeoff',
      },
      {
        text: this.translation.translate('settings'),
        link: this.settingsURL,
        icon: 'icon-settings.svg',
        isSvgIcon: true,
        selected: false,
        featureName: 'Twine_2DTO',
        id: 'left-nav-menu-item-settings',
      },
    ];
  }

  // private addEstimateToFeatureMenu() {
  //   if (!this.featureMenuItems.any(fmi => fmi.link === '/estimates')) {
  //     // TODO: Use a unique estimate icon
  //     this.featureMenuItems.push({ text: this.translation.translate('estimates.title'), link: '/estimates', icon: 'folder_project', selected: false, featureName: 'Twine_Estimate', id: 'left-nav-menu-item-estimate' });
  //   }
  // }

  clickMenu(menuText: string, menuLink: string) {
    const matchMenu = this.menuItems.firstOrDefault((mi) => mi.text == menuText);

    if (matchMenu) {
      //de-select all
      this.deSelectAll();
      //select this one
      matchMenu.selected = true;
    }

    let match = this.featureMenuItems.firstOrDefault((mi) => mi.text == menuText);

    if (match) {
      localStorage.setItem('selectedFeature', match.link);
      //de-select all
      this.deSelectAll();
      if (this.showRightNavMenu && match.featureName === this.twine_2DTO) {
        match = this.featureMenuItems.firstOrDefault((mi) => mi.featureName === 'Twine_Estimate');
        let drawingsMenu = this.featureMenuItems.firstOrDefault((mi) => mi.featureName === this.twine_2DTO);
        if (match) {
          match.selected = true;
        }
        if (drawingsMenu) {
          this.estimatesFacade.openingCanvasTab(true);
          drawingsMenu.selected = true;
        }
      } else {
        //select this one
        match.selected = true;
      }
    }
    const userDataModelValue = {} as UserDataModelValue;
    const selectedNavMenu = menuLink?.split('/');
    if (selectedNavMenu) {
      userDataModelValue.selectedNavMenu = selectedNavMenu[1];
      this.userAppSettingManager.setSettingByKeys(userDataModelValue.selectedNavMenu, FieldPath.nameof<UserDataModelValue>("selectedNavMenu"));
    }
    if (menuLink) {
      this.navigateTo(menuLink);
    }
  }

  deSelectAll() {
    this.featureMenuItems.forEach((mi) => (mi.selected = false));
    this.menuItems.forEach((mi) => (mi.selected = false));
  }

  onKeyExpandCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickMenuExpandCollapse();
    }
  }

  onKeyMenu(event: KeyboardEvent, menuText: string, menuLink: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickMenu(menuText, menuLink);
    }
  }

  navigateTo(menuLink: string) {
    if (this.location.path().indexOf(this.estimateOpenedURL) > -1 && menuLink === this.drawingsURL) {
      this.navigateToDrawingsPage();
    } else {
      this.router.navigate([menuLink], menuLink === this.drawingsURL ? { queryParams: { estimateId: this.estimateId } } : {});
    }
  }

  navigateToDrawingsPage() {
    let tabPresentForCurrentEstimate = this.knownWindowsList.filter((tab) => tab.name === this.estimateId);

    if (this.knownWindowsList.length === 0 || tabPresentForCurrentEstimate.length === 0) {
      localStorage.setItem("estimateId", this.estimateId);
      localStorage.setItem(this.estimateId + "-parentTabId", this.multiWindowService.id);
      const url = this.router.serializeUrl(this.router.createUrlTree(['/drawings'], { queryParams: { estimateId: this.estimateId } }));
      window.open(url, '_blank');
    }
  }

  isModal = false;

  signOut() {
    this.mepAuthenticateFacade.logout();
  }

  setLanguage(lang: string) {
    this.translation.setActiveLang(lang);
    FormatParse.setLocale(lang);
  }

  setTitleBarMode(titleBarMode: TitleBarMode) {
    this.titleBarService.titleBarMode = titleBarMode;
  }

  setTitleBarLabels() {
    let prefix = "";
    const titleBarMode = this.titleBarService.titleBarMode;
    if (titleBarMode === TitleBarMode.LabEqRateTable)
      prefix = "titleBar.labEqRateTable";
    else if (titleBarMode === TitleBarMode.Estimate)
      prefix = "titleBar.estimate"; 
    else if (titleBarMode === TitleBarMode.LabEqDatabase)
      prefix = "titleBar.labEqDatabase";

    this.dropPanelLabelNavigateBack = prefix ? this.translation.translate(prefix + ".returnToParent") : "";
    this.dropPanelLabelNumberOfItems = prefix ? this.translation.translate(prefix + ".numberOfItems") : "";
    this.dropPanelLabelSwitchItem = prefix ? this.translation.translate(prefix + ".changeItem") : "";
  }

  languageChanged(event: TranslocoEvents) {
    this.setTitleBarLabels();
    this.dumpTranslocoDifferences(event);
  }

  dumpTranslocoDifferences(event: TranslocoEvents) {  
    if (event) {
      let langNames = this.translation.getAvailableLangs();
      let otherNameLang = event.payload.langName;
      let baseLangName: string = '';
      if (typeof langNames[0] == 'string') {
        baseLangName = langNames[0];
      } else {
        baseLangName = langNames[0].id;
      }

      if (otherNameLang != baseLangName) {
        try {
          let translations = this.translation['translations'] as Map<string, object>;
          let baseLang = translations.get(baseLangName);
          let otherLang = translations.get(otherNameLang);
          if (otherLang) {
            TranslationUtils.compareLanguages(
              { key: baseLangName, value: baseLang },
              { key: otherNameLang, value: otherLang }
            );
          }
        } catch {
          // carry on, this is just code for QA
        }
      }
    }
  }
}
