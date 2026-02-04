import { Location } from '@angular/common';
import { Component, inject, NgZone, OnInit, OnDestroy, Renderer2, signal, ChangeDetectorRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { cloneDeep } from 'lodash';
import { EstimatesFacade, MEPEstimateDto, SharedEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { KeyboardEventKey, SnackbarEntryMessageType, SnackbarService, TitleBarItem, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import {
  ConnectionStatus,
  FormatParse,
  Message,
  ModalUrlService,
  MultiWindowManager,
  TranslationUtils,
} from '@hcworkspace/ecui/utils-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupFacade } from './+state/company-setup/company-setup.facade';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoEvents, TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from './app.constants';
import { UtilityService } from './services/Utility.Service';
import { environment } from '../environments/environment';
import { LabEqRateTable } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { validateWijmoLicense } from 'wijmo-validator';
import * as wijmoInput from '@mescius/wijmo.input';
import { AppState, Storage } from './+state/app.reducer';
import { Store } from '@ngrx/store';

validateDevExtremeLicense();
validateWijmoLicense();

class FeatureMenuItem {
  text: string;
  translocoKey: string;
  link: string;
  icon: string;
  isSvgIcon = true;
  selected = false;
  featureName: string;
  id: string;
}

@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  showVerticalMenu = false;
  showRightNavMenu = true;
  menuData = null;
  featureMenuItems: FeatureMenuItem[] = [];
  graphicalTakeoffMenuItems: FeatureMenuItem[] = [];
  authSessionAcquired$ = this.mepAuthenticateFacade.sessionAcquired$;
  customerLoaded$ = this.customerFacade.loaded$;
  isSidebarShown$ = this.navigationFacade.isSidebarShown$;
  importInProgress$ = this.companySetupFacade.selectShowSpinner$; 
  isCustomersPage = false;
  isModal = false;

  eulaURL = '/eula/download';
  labEqDatabaseURL = '/labor/tables';
  labEqRateTableURL = '/labor/ratetable';
  estimateOpenedURL = '/estimates/';
  estimateURL = '/estimates';
  projectURL = '/projects';
  drawingsURL = '/drawings';
  graphicalTakeoffURL = '/graphical-takeoff';
  settingsURL = '/settings';
  isMenuExpanded = signal(true);
  menuWidths = ['256px', '52px'];
  menuWidth = this.menuWidths[0];

  // The original idea is to allow Trimble to provision  restricted versions of EstConstruct. 
  // So a customer could pay for 5 Estimating seats and one Cost library seat. 
  // The main navigation panel seems is designed around this.
  // These flags should be replaced with an actual license check or removed when MEPTW-5613 is handled.
  features = {
    Estimates : true, 
    CostLibrary : true, 
    Projects : true, 
    TwoDTO : true
  };

  readonly featureNameEstimates = 'Estimates';
  readonly featureNameCostLib = 'CostLibrary';
  readonly featureNameProjects = 'Projects';
  readonly featureName2DTO = 'TwoDTO';

  alive = true;

  userName: string;
  userEmail: string;
  companyName: string;
  private unsubscribe = new Subject<void>();

  titleBarItem = signal<TitleBarItem | undefined>(undefined);
  allTitleBarItems: TitleBarItem[];

  idleTimeout: number = 0;
  estimateId: string;
  allEstimates: MEPEstimateDto[];
  disableApplication = false;
  isTranslationLoaded = false;

  dropPanelLabelNavigateBack = '';
  dropPanelLabelNumberOfItems = '';
  dropPanelLabelSwitchItem = '';

  clickMenuExpandCollapse() {
    this.navigationFacade.setIsSidebarExpanded(!this.isMenuExpanded());
  }

  //toggle menu width
  navMenuWidth() {
    if (this.isMenuExpanded()) {
      this.menuWidth = this.menuWidths[0];
    } else { 
      this.menuWidth = this.menuWidths[1];
    }
  }

  private multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  private snackbarService = inject(SnackbarService);
  private ngZone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private translation: TranslocoService,
    private readonly modalUrlService: ModalUrlService,
    private customerFacade: CustomerFacade,
    private companySetupFacade: CompanySetupFacade,
    private location: Location,
    private sharedEstimateService: SharedEstimateService,
    private titleBarService: TitleBarService,
    private aptrinsicService: AptrinsicService,
    private utilityService: UtilityService,
    private logRocketService: LogRocketService,
    private navigationFacade: NavigationFacade,
    private estimatesFacade: EstimatesFacade,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
  ) {
    this.wijmoSetup();

    this.estimatesFacade.allEstimates$
      .pipe(
        filter((allEstimates) => !!allEstimates),
        takeUntil(this.unsubscribe)
      )
      .subscribe((allEstimates) => {
        this.allEstimates = allEstimates;
      });

    this.loadMenuItems();

    this.customerFacade.customer$.subscribe((customer) => (this.companyName = customer?.accountName));

    // Set default
    this.navigationFacade.setIsSidebarShown(false);

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {      
      this.showVerticalMenu = false;
      this.isModal = this.modalUrlService.isModal(event.url);
      this.navigationFacade.setIsSidebarShown(this.isSidebarShow(event));
      
      // Check if current route is the customer page (shared page with independent spinner)
      this.isCustomersPage = event.url.includes(`/${ROUTE_PATHS.CUSTOMERS}`);

      if (event.url.includes(this.drawingsURL)) {
        const estimateIdFromUrl = event.url.split('=')[1];
        this.setEstimateId(estimateIdFromUrl);

        const activeEstimate = this.allEstimates.find((estimate) => estimate.id === estimateIdFromUrl);
        this.multiWindowManager.scheduleRegisterAsChild(estimateIdFromUrl);

        this.titleBarItem.set({ id: activeEstimate.id, name: activeEstimate.name });

        this.showRightNavMenu = false;
      } else if (event.url === this.graphicalTakeoffURL || event.url === this.settingsURL) {
        // TODO MEPTW-5689
        // The code that was previously here was setting up the correct estimate name in the title bar for scenarios with multiple estimates opened in different windows.
        // But the drawings which were actually loaded were not necessarily the correct ones.
        this.showRightNavMenu = false;
      } else {
        this.showRightNavMenu = true;
      }

      const drawingsMenu = this.graphicalTakeoffMenuItems.find((f) => f.featureName === this.featureName2DTO);
      if (this.location.path().indexOf(this.estimateOpenedURL) > -1) {
        if (!this.featureMenuItems.includes(drawingsMenu)) {
          let estimateMenuIndex = this.featureMenuItems.findIndex(
            (f) => f.featureName === this.featureNameEstimates
          );
          if (estimateMenuIndex > -1) {
            this.featureMenuItems.splice(estimateMenuIndex + 1, 0, drawingsMenu);
          }
        }
      } else {
        this.featureMenuItems.remove(drawingsMenu);
      }

      if (this.titleBarService.titleBarMode === TitleBarMode.Estimate) {
        this.setTitleBarItem(undefined)
      };
    });
  }

  wijmoSetup() {
    // The Wijmo Date Picker has a a drop-arrow to show display calendar selector UI, but the Date-Time picker shows a nice calendar icon
    // (as well as a time icon) to display the calendar selector UI.  We would like to show the calendar icon for the Date Picker too.
    // This is Wijmo's suggest solution for this. (see https://developer.mescius.com/wijmo/demos/Input/InputDate/Customization/angular)

    wijmoInput.InputDate.controlTemplate =
      '<div style="position:relative" class="wj-template">' +
      '<div class="wj-input">' +
      '<div class="wj-input-group wj-input-btn-visible">' +
      '<input wj-part="input" type="text" class="wj-form-control"/>' +
      '<span wj-part="btn" class="wj-input-group-btn" tabindex="-1">' +
      '<button class="wj-btn wj-btn-default" type="button" tabindex="-1">' +
      '<span class="wj-glyph-calendar"></span>' +
      '</button>' +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div wj-part="dropdown" class="wj-content wj-dropdown-panel" ' +
      'style="display:none;position:absolute;z-index:100">' +
      '</div>' +
      '</div>';    
  }

  titleBarItemChanged(titleBarItem) {
    this.setTitleBarLabels();
    this.setTitleBarItem(titleBarItem);
  }

  titleBarItemNameChange(nameAndId: { id: string; name: string }): TitleBarItem {
    if (this.allTitleBarItems && nameAndId) {
      const me = this.allTitleBarItems.find((dto) => dto.id === nameAndId.id);
      if (me) {
        me.name = nameAndId.name;
      }
      return me;
    } else if (nameAndId) {
      return nameAndId;
    }
  }
  
  ngOnInit() {
    this.mepAuthenticateFacade.sessionAcquired$
      .pipe(takeWhile(() => this.alive))
      .subscribe((status) => this.navigationFacade.setIsSidebarShown(status));

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        takeWhile(() => this.alive),
        filter((token) => token != null && token.accessToken != null && token.accessToken.trim() != ''),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$)
      )
      .subscribe(([x, lr]) => {
        this.userName = x.name;
        this.userEmail = x.email;
        localStorage.setItem('userName', this.userName);
        localStorage.setItem('userEmail', this.userEmail);
        localStorage.setItem('userId', x.uuid);
        localStorage.setItem('environment_env', environment.env);
        localStorage.setItem('environment_production', environment.production ? true.toString() : false.toString());
        localStorage.setItem('environment_dev', environment.env === 'dev' ? true.toString() : false.toString());

        if (lr) {
          this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
        }
      });
    this.logRocketService.initLogRocket();

    this.menuData = [{ text: 'Dashboard', link: '/dashboard', dataTest: 'dashboard-link' }];

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe((lang) => {
      localStorage.setItem('languageId', lang);
      if (this.isTranslationLoaded) {
        this.languageChanged();
      }
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((event) => {
        this.isTranslationLoaded = true;
        if (this.disableApplication) {
          this.showAlert('app.alertMessage');
        }
        this.languageChanged();
        this.dumpTranslocoDifferences(event);
      });


    this.mepAuthenticateFacade.validAuthentication$.pipe(takeUntil(this.unsubscribe)).subscribe((valid) => {
        if (this.features.Estimates && this.features.CostLibrary) {
          if (this.location.path().match(this.projectURL)) {
            const projectMenuItem = this.featureMenuItems.find((menuItem) => menuItem.featureName === this.featureNameProjects);
            if (projectMenuItem) {
              projectMenuItem.selected = true;
            }
          } else if (this.location.path().match(ROUTE_PATHS.LIBRARIES)){
            const costLibMenuItem = this.featureMenuItems.find((menuItem) => menuItem.featureName === this.featureNameCostLib);
            if (costLibMenuItem) {
              costLibMenuItem.selected = true;
            }
          } else {
            const estimateMenuItem = this.featureMenuItems.find((menuItem) => menuItem.featureName === this.featureNameEstimates);
            if (estimateMenuItem) {
              estimateMenuItem.selected = true;
            }
          }
        } else if (
          !this.features.Estimates &&
          this.features.CostLibrary &&
          (this.router.url.includes(ROUTE_PATHS.LOGIN) ||
            this.router.url.includes(ROUTE_PATHS.ESTIMATES) ||
            this.router.url === '/')
        ) {
          this.router.navigate([ROUTE_PATHS.LIBRARIES]);
          this.featureMenuItems.find((menuItem) => {
            if (menuItem.featureName === this.featureNameCostLib) {
              menuItem.selected = true;
            }
          });
        } else if (
          !this.features.CostLibrary &&
          this.features.Estimates &&
          (this.router.url.includes(ROUTE_PATHS.LOGIN) ||
            this.router.url.includes(ROUTE_PATHS.LIBRARIES) ||
            this.router.url === '/')
        ) {
          this.router.navigate([ROUTE_PATHS.ESTIMATES]);
          this.featureMenuItems.find((menuItem) => {
            if (menuItem.featureName === this.featureNameEstimates) {
              menuItem.selected = true;
            }
          });
        } else if (!this.features.Estimates && !this.features.CostLibrary) {
          this.router.navigate([ROUTE_PATHS.ACCESS_FORBIDDEN]);
        }

      const selectedMenuItem = this.featureMenuItems.find((mi) => mi.selected === true);
      if (selectedMenuItem) {
        localStorage.setItem('selectedFeature', selectedMenuItem.link);
      }
    });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe)).subscribe((isMenuExpand) => {
      this.isMenuExpanded.set(isMenuExpand);
      this.navMenuWidth();
    });

    this.sharedEstimateService.sharedEstimate$.subscribe((estimate) => {
      this.setEstimateId(estimate?.id);
    });

    this.estimatesFacade.selectedEstimateId$.subscribe((id) => {
      this.setEstimateId(id);
    });

    this.titleBarService.allTitleBarItems$.pipe(takeUntil(this.unsubscribe)).subscribe((allTitleBarItems) => {
      this.allTitleBarItems = allTitleBarItems;
    });

    this.titleBarService.titleBarItemName$.pipe(takeUntil(this.unsubscribe)).subscribe((nameAndId) => {
      let titleBarItem = this.titleBarItemNameChange(nameAndId);
      this.setTitleBarItem(titleBarItem);
    });

    this.titleBarService.titleBarItem$.pipe(takeUntil(this.unsubscribe)).subscribe((titleBarItem) => {
      this.titleBarItemChanged(titleBarItem);
    });

    this.utilityService.signOut$.subscribe((data) => {
      if (data) {
        this.signOut();
      }
    });

    // Listen estimate grid info name changes and update 2d takeoff page state and title bar
    this.multiWindowManager.multiWindowMessage$.pipe(takeUntil(this.unsubscribe)).subscribe((value: Message) => {
      if (value.event === 'renameEstimate') {
        let estimate: MEPEstimateDto = value.data.estimate;
        this.estimatesFacade.updateEstimate(cloneDeep(estimate));
        this.titleBarItem.set({ id: estimate.id, name: estimate.name });
      }
    });

    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      if (event.key.startsWith('ngxmw_w')) {
        // Ignore ngx-multi-window events to prevent pollution of the redux dev tools action log
        return;
      }
      this.store.dispatch(new Storage(event.key));
    });

    this.multiWindowManager.multiWindowRelationStatusChanged$.pipe(takeUntil(this.unsubscribe)).subscribe((status) => {
      this.ngZone.run(() => {
        console.log('MultiWindowRelationStatusChanged', status);
        let drawingsMenu = this.featureMenuItems.find((mi) => mi.featureName === this.featureName2DTO); // Not available in the graphical takeoff window
        if (status.connectionStatus === ConnectionStatus.Connected || status.connectionStatus === ConnectionStatus.Pending) {
          if (drawingsMenu && !drawingsMenu.selected) {
            drawingsMenu.selected = true;
            this.cdr.detectChanges();
            this.estimatesFacade.openingCanvasTab(false);

          }
        } else if (status.connectionStatus === ConnectionStatus.Disconnected) {
          if (drawingsMenu && drawingsMenu.selected) {
            drawingsMenu.selected = false;
            this.estimatesFacade.openingCanvasTab(false);
            this.cdr.detectChanges();
          }
          if (status.selfWasChild) {
            if (!this.disableApplication) {
              this.disableApplication = true;
              if (this.isTranslationLoaded) {
                this.showAlert('app.alertMessage');
              }
              this.cdr.detectChanges();
            }
          }
        }
      });
    });
  }

  private showAlert(key: string) {
    let message = this.translation.translate(key);
    alert(message);
  }

  get isSharedPage(): boolean {
    const currentPath = this.location.path();
    return (
      currentPath.indexOf(this.drawingsURL) > -1 ||
      currentPath.indexOf(this.graphicalTakeoffURL) > -1 ||
      currentPath.indexOf(this.settingsURL) > -1 ||
      currentPath.indexOf(this.eulaURL) > -1
    );
  }

  setEstimateId(id: string) {
    this.estimateId = id;
  }

  private navigateAndSelect(url: string, id: string) {
    this.router.navigate([url]).then(() => this.titleBarService.selectTitleBarItem(id));
  }

  switchTitleBarItem(id: string) {
    if (id) {
      const titleBarMode = this.titleBarService.titleBarMode;

      if (titleBarMode === TitleBarMode.Estimate) {
        const url = this.estimateURL + '/' + id;
        this.setEstimateId(id);
        this.navigateAndSelect(url, id);
      } else if (titleBarMode === TitleBarMode.LabEqRateTable) {
        const url = this.labEqRateTableURL + '/' + id;
        this.navigateAndSelect(url, id);
      } else if (titleBarMode === TitleBarMode.LabEqDatabase) {
        const url = this.labEqDatabaseURL + '/' + id;
        this.navigateAndSelect(url, id);
      }
    }
  }

  returnToParent() {
    const titleBarMode = this.titleBarService.titleBarMode;
    const currentTitleBarItem = this.titleBarItem();
    if (titleBarMode === TitleBarMode.Estimate) {
      const estimate = currentTitleBarItem as Estimate;
      if (estimate) {
        this.router.navigate([`/projects/${estimate.projectId}/estimates`]);
      }
    } else if (titleBarMode === TitleBarMode.LabEqRateTable) {
      const labEqRateTable = currentTitleBarItem as LabEqRateTable;
      if (labEqRateTable) {
        this.router.navigate([`/labor/tables/${labEqRateTable.databaseId}`]);
      }
    }
  }

  private isSidebarShow(event: NavigationEnd): boolean {
    if (event.url === this.settingsURL || event.url === this.eulaURL) {
      return false;
    }
    return true;
  }

  private setTitleBarItem(titleBarItem: TitleBarItem) {
    if (titleBarItem && (this.router.url.includes(titleBarItem.id) || !titleBarItem.id)) {
      this.titleBarItem.set(titleBarItem);
    } else {
      this.allTitleBarItems = undefined;
      this.titleBarItem.set(undefined);
    }
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMenuItems() {
    this.featureMenuItems = [
      {
        text: '',
        translocoKey: 'libraries.costLibraries.title',
        link: '/libraries',
        icon: 'monetization_on',
        isSvgIcon: true,
        selected: false,
        featureName: this.featureNameCostLib,
        id: 'left-nav-menu-item-cost-library',
      },
      {
        text: '',
        translocoKey: 'estimates.title',
        link: '/estimates',
        icon: 'folder_project',
        isSvgIcon: true,
        selected: false,
        featureName: this.featureNameEstimates,
        id: 'left-nav-menu-item-estimate',
      },
      {
        text: '',
        translocoKey: 'projects.title',
        link: '/projects',
        icon: 'projects',
        isSvgIcon: true,
        selected: false,
        featureName: this.featureNameProjects,
        id: 'left-nav-menu-item-project',
      },
    ];

    this.graphicalTakeoffMenuItems = [
      {
        text: '',
        translocoKey: 'drawings.title',
        link: this.drawingsURL,
        icon: 'icon-drawings.svg',
        isSvgIcon: false,
        selected: false,
        featureName: this.featureName2DTO,
        id: 'left-nav-menu-item-drawings',
      },
      {
        text: '',
        translocoKey: 'takeoff.title',
        link: this.graphicalTakeoffURL,
        icon: 'icon-takeoff.svg',
        isSvgIcon: true,
        selected: false,
        featureName: this.featureName2DTO,
        id: 'left-nav-menu-item-takeoff',
      },
      {
        text: '',
        translocoKey: 'settings',
        link: this.settingsURL,
        icon: 'icon-settings.svg',
        isSvgIcon: true,
        selected: false,
        featureName: this.featureName2DTO,
        id: 'left-nav-menu-item-settings',
      },
    ];

    if (this.isTranslationLoaded) {
      this.translateMenuItems();
    }
  }

  translateMenuItems() {
    this.featureMenuItems.forEach((mi) => (mi.text = this.translation.translate(mi.translocoKey)));
    this.graphicalTakeoffMenuItems.forEach((mi) => (mi.text = this.translation.translate(mi.translocoKey)));
  }

  clickMenu(menuId: string, menuLink: string) {
    const matchMenu = this.featureMenuItems.find((mi) => mi.id == menuId);

    if (matchMenu) {
      //de-select all
      this.deSelectAll();
      //select this one
      matchMenu.selected = true;
    }

    let match = this.featureMenuItems.find((mi) => mi.id == menuId);

    if (match) {
      localStorage.setItem('selectedFeature', match.link);
      //de-select all
      this.deSelectAll();
      if (this.showRightNavMenu && match.featureName === this.featureName2DTO) {
        match = this.featureMenuItems.find((mi) => mi.featureName === this.featureNameEstimates);
        let drawingsMenu = this.featureMenuItems.find((mi) => mi.featureName === this.featureName2DTO);
        if (match) {
          match.selected = true;
        }
        if (drawingsMenu) {          
          drawingsMenu.selected = true;
        }
      } else {
        //select this one
        match.selected = true;
      }
    }

    if (menuLink) {
      this.navigateTo(menuLink);
    }
  }

  deSelectAll() {
    this.featureMenuItems.forEach((mi) => (mi.selected = false));
    this.featureMenuItems.forEach((mi) => (mi.selected = false));
  }

  onKeyExpandCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickMenuExpandCollapse();
    }
  }

  onKeyMenu(event: KeyboardEvent, menuId: string, menuLink: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickMenu(menuId, menuLink);
    }
  }

  navigateTo(menuLink: string) {
    if (this.location.path().indexOf(this.estimateOpenedURL) > -1 && menuLink === this.drawingsURL) {
      this.navigateToDrawingsPage(this.estimateId);
    } else {
      this.router.navigate(
        [menuLink],
        menuLink === this.drawingsURL ? { queryParams: { estimateId: this.estimateId } } : {}
      );
    }
  }

  private navigateToDrawingsPage(estimateId: string) {
    let tabPresentForCurrentEstimate = this.multiWindowManager.isAnyChildRegistered();

    if (!tabPresentForCurrentEstimate) {
      this.multiWindowManager.promoteToParent();

      const url = this.router.serializeUrl(
        this.router.createUrlTree(['/drawings'], { queryParams: { estimateId } })
      );

      this.estimatesFacade.openingCanvasTab(true);

      window.open(url, '_blank');
    } else {
      this.snackbarService.show("ecui-app", SnackbarEntryMessageType.Warning, this.translation.translate('estimates.estimate.navigateToDrawingsPage.alreadyOpenMessage'), null);
    }
  }

  signOut() {
    this.mepAuthenticateFacade.logout();
  }

  setLanguage(lang: string) {
    FormatParse.setLocale(lang);
    this.translation.setActiveLang(lang);
  }

  setTitleBarMode(titleBarMode: TitleBarMode) {
    this.titleBarService.titleBarMode = titleBarMode;
  }

  setTitleBarLabels() {
    let prefix = '';
    const titleBarMode = this.titleBarService.titleBarMode;
    if (titleBarMode === TitleBarMode.LabEqRateTable) prefix = 'titleBar.labEqRateTable';
    else if (titleBarMode === TitleBarMode.Estimate) prefix = 'titleBar.estimate';
    else if (titleBarMode === TitleBarMode.LabEqDatabase) prefix = 'titleBar.labEqDatabase';

    this.dropPanelLabelNavigateBack = prefix ? this.translation.translate(prefix + '.returnToParent') : '';
    this.dropPanelLabelNumberOfItems = prefix ? this.translation.translate(prefix + '.numberOfItems') : '';
    this.dropPanelLabelSwitchItem = prefix ? this.translation.translate(prefix + '.changeItem') : '';
  }

  languageChanged() {
    FormatParse.translationLoaded(this.translation);
    this.translateMenuItems();
    document.title = this.translation.translate('appName');
    this.setTitleBarLabels();
  }

  dumpTranslocoDifferences(event: TranslocoEvents) {
    if (event?.payload && event?.payload.scope === null) {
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
