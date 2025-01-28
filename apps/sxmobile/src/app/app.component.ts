import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { combineLatest, debounceTime, Subject, takeUntil, timer } from 'rxjs';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import {
  DeviceHeight,
  DeviceWidth,
  ProcurementProject,
  requisitionTabsConst,
  RoutesEnum,
} from '@hcworkspace/sxmobile/shared/model';
import DevExpress from 'devextreme';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { filter, map, mergeMap } from 'rxjs/operators';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { environment } from '../environments/environment';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SwUpdate } from '@angular/service-worker';
import { Location } from '@angular/common';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();
  private searchText: string = '';
  private mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  private searchPlaceholderTxt: string = 'Search for item description within your list';

  tabletView = false;
  selectedProjectId: string;
  allUserProjectsItems: ProcurementProject[];
  quickList: boolean = false;
  itemCount: number;
  search: boolean = false;
  searchBoxVisible: boolean = false;
  isSidebarExpanded: boolean = false;
  headerDropdown: boolean = false;
  keepSearchValue: boolean = false;
  @ViewChild('searchInput') searchInput: ElementRef;
  keepSearchValue$ = new Subject();
  viewInit$ = new Subject();

  constructor(
    private router: Router,
    public navigationStateService: NavigationStateService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: SxmobileProjectsFacade,
    private quickListFacade: SxmobileQuickListFacade,
    private projectsService: ProjectsService,
    private aptrinsicService: AptrinsicService,
    private activatedRoute: ActivatedRoute,
    public navigationFacade: NavigationFacade,
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private swUpdate: SwUpdate,
    private location: Location
  ) {}

  get isQuickListRoute(): boolean {
    return this.router.url === `/quick-list/${this.selectedProjectId}`;
  }

  get searchPlaceholder() {
    return this.mobileView ? `${this.searchPlaceholderTxt.substring(0, 20)}...` : this.searchPlaceholderTxt;
  }

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      });

    this.tabletView = this.navigationStateService.tabletView;
    this.subscribeOnProjectId();
    this.subscribeOnProjectsItems();
    this.handleSearchIconVisibility();
    this.subscribeOnSearch();
    this.subscribeOnQuickListItemCount();
    this.navigationFacade.setIsSidebarExpanded(false);
    this.keepSearchValueOnRefresh();

    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(() => {
      if (!this.isRequisitionRoute()) {
        this.requisitionsFacade.setActiveTabId(requisitionTabsConst.Submitted.id);
      }
    });

    if (this.swUpdate.isEnabled) {
      this.handleVersionUpdates();
      this.schedulePeriodicUpdateChecks();
    }
  }

  ngAfterViewInit() {
    this.viewInit$.next(true);
  }

  keepSearchValueOnRefresh() {
    combineLatest([this.keepSearchValue$, this.viewInit$, this.projectsFacade.searchText$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([keepSearchValue, viewInit, searchText]) => {
        if (keepSearchValue && viewInit && searchText) {
          this.searchText = searchText;
          setTimeout(() => {
            if (this.searchInput) {
              this.searchBoxVisible = true;
              this.searchInput.nativeElement.value = searchText;
            }
          }, 1000);
        }
      });
  }

  searchIconClick() {
    this.searchBoxVisible = true;
    setTimeout(() => {
      this.searchInput.nativeElement.focus();
    });
  }

  quickListIconClick() {
    this.quickListFacade.setActiveQuickList(this.selectedProjectId);
    this.router.navigate([`/quick-list/${this.selectedProjectId}`]);
  }

  private subscribeOnProjectId() {
    this.navigationStateService.projectId$.pipe(takeUntil(this.unsubscribe$)).subscribe((projectId) => {
      if (projectId) {
        this.projectsService.loadAllProjects();
        this.selectedProjectId = projectId;
      }
    });
  }

  private subscribeOnProjectsItems() {
    this.projectsFacade.allUserProjectsItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((projects: ProcurementProject[]) => {
        this.allUserProjectsItems = [...projects];

        const selectedProject = this.getProjectById(this.selectedProjectId);
        this.projectsFacade.setSelectedProject(selectedProject);
      });
  }

  private handleSearchIconVisibility() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        map(() => {
          let route = this.activatedRoute.firstChild;
          let child = route;

          while (child) {
            if (child.firstChild) {
              child = child.firstChild;
              route = child;
            } else {
              child = null;
            }
          }

          return route;
        }),
        mergeMap((route) => route.data)
      )
      .subscribe((data) => {
        this.headerDropdown = data['headerDropdown'];
        this.keepSearchValue = data['keepSearchValue'];
        this.keepSearchValue$.next(true);
        this.search = data['search'];
        this.quickList = data['quickList'];
        if (!this.keepSearchValue) {
          this.searchBoxVisible = false;
        }
      });
  }

  private subscribeOnSearch() {
    this.searchSubject$.pipe(debounceTime(1000)).subscribe((searchText) => {
      this.searchText = searchText;
      this.projectsFacade.setSearchText(this.searchText);
      this.projectsFacade.isProductsSearchTriggered$.next(true);
    });
  }

  private subscribeOnQuickListItemCount() {
    combineLatest([this.projectsFacade.selectedProject$, this.quickListFacade.getQuickLists$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedProject, quickLists]) => {
        if (quickLists && selectedProject?.id) {
          this.itemCount = quickLists[selectedProject.id]?.items?.length || 0;
        }
      });
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    const isMobileLandscape = this.isMobileLandscape();
    this.mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth || isMobileLandscape;
    this.tabletView = !this.mobileView;
  }

  isMobileLandscape(): boolean {
    const isLandscape = window.matchMedia('(orientation: landscape)').matches;
    const mobileHeight = window.innerHeight < DeviceHeight.mobileMaxHeight;
    return isLandscape && mobileHeight;
  }

  onSearch($event) {
    this.searchSubject$.next($event.target.value);
  }

  onSearchCloseIconClick() {
    this.searchBoxVisible = false;
    this.searchInput.nativeElement.value = '';
    if (this.searchText !== '') {
      this.searchSubject$.next('');
    }
  }

  changeProject(e: ValueChangedEvent) {
    if (!this.isQuickListRoute) {
      this.projectsFacade.setSelectedProject(this.getProjectById(e.value));
      this.router.navigate([`/projects/${e.value}`]);
    } else {
      this.quickListFacade.setActiveQuickList(e.value);
      this.router.navigate([`/quick-list/${e.value}`]);
    }
  }

  getProjectById(projectId: string): ProcurementProject {
    return this.allUserProjectsItems?.find((project) => project.id === projectId);
  }

  onContentReady(e: any) {
    const overlayWrapper = e?.component?._popup?.$wrapper();
    if (overlayWrapper) {
      overlayWrapper.attr('id', 'headerDropdownOverlay');
    }
  }

  isRequisitionRoute(): boolean {
    const currentRoute = this.router.url;
    return currentRoute.includes(`/${RoutesEnum.Requisitions}`);
  }

  handleVersionUpdates(): void {
    this.swUpdate.versionUpdates.subscribe((event) => {
      if (event.type === 'VERSION_READY') {
        const confirmed = window.confirm('A new version is available. Do you want to update?');
        if (confirmed) {
          this.swUpdate.activateUpdate().then(() => {
            this.location.go(this.location.path());
          });
        }
      }
    });
  }

  schedulePeriodicUpdateChecks(): void {
    // check for the new version every 6 hours, in case it was not automatically checked
    timer(0, 6 * 60 * 60 * 1000).subscribe(() => this.swUpdate.checkForUpdate());
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
