import { Component, ElementRef, HostListener, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import DevExpress from 'devextreme';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { DeviceWidth, ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { filter, map, mergeMap } from 'rxjs/operators';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();
  private searchQuery: string = '';
  private mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  private searchPlaceholderTxt: string = 'Search for item description within your list';
  private itemCount: number;
  private badgeElement: HTMLElement;

  tabletView = false;
  selectedProjectId: string;
  allUserProjectsItems: ProcurementProject[];
  showSpinner: boolean;
  searchVisible: boolean = false;
  isSidebarExpanded: boolean = false;
  @ViewChild('searchBox') searchBox: ElementRef;

  constructor(
    private router: Router,
    public navigationStateService: NavigationStateService,
    private projectsFacade: SxmobileProjectsFacade,
    private projectsService: ProjectsService,
    private renderer: Renderer2,
    private el: ElementRef,
    private activatedRoute: ActivatedRoute,
    public navigationFacade: NavigationFacade,
  ) {}

  get isQuickListRoute(): boolean {
    return this.router.url === `/projects/${this.selectedProjectId}/quick-list`;
  }

  get isProjectsRoute(): boolean {
    return this.router.url === '/projects';
  }

  get isRequisitionsRoute(): boolean {
    return this.router.url === '/requisitions';
  }

  get searchPlaceholder() {
    return this.mobileView ? `${this.searchPlaceholderTxt.substring(0, 20)}...` : this.searchPlaceholderTxt;
  }

  ngOnInit() {
    this.tabletView = this.navigationStateService.tabletView;
    this.subscribeOnProjectId();
    this.subscribeOnProjectsItems();
    this.subscribeOnClickedIcon();
    this.handleSearchIconVisibility();
    this.subscribeOnSearch();
    this.subscribeOnQuickListItemCount();
    this.updateBadge(0);
    this.navigationFacade.setIsSidebarExpanded(false);
  }

  private subscribeOnProjectId() {
    this.navigationStateService.projectId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((projectId) => {
      if (projectId) {
        this.showSpinner = true;

        this.projectsService.loadAllProjects().finally(() => {
          this.showSpinner = false;
        });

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
        this.showSpinner = false;
      });
  }

  private subscribeOnClickedIcon() {
    this.navigationStateService.clickedIcon$.subscribe((iconName) => {
      if (iconName === 'quick-list' && !this.isQuickListRoute) {
        this.projectsFacade.setActiveQuickList(this.selectedProjectId);
        this.router.navigate([`/projects/${this.selectedProjectId}/quick-list`]);
        this.showSpinner = true;
      } else if (iconName === 'search') {
        this.onSearchIconClick();
      }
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
        this.navigationStateService.searchIconVisible = data['searchIconVisible'];
        if (!this.navigationStateService.searchIconVisible) {
          this.searchVisible = false;
        }
        this.navigationStateService.projectsDropdownVisible =
          this.navigationStateService.projectsDropdownHiddenUrls.every((url) => this.router.url !== url);
        this.navigationStateService.setNavSettingsIcons();
        if (this.isProjectsRoute) {
          this.updateBadge(0);
        } else {
          this.updateBadge(this.itemCount);
        }
      });
  }

  private subscribeOnSearch() {
    this.searchSubject$.pipe(debounceTime(1000)).subscribe((searchQuery) => {
      this.searchQuery = searchQuery;
      this.projectsFacade.refreshListProducts();
      this.projectsFacade.setSearchQuery(this.searchQuery);
      this.projectsFacade.startProductsLoad$.next(true);
    });
  }

  private subscribeOnQuickListItemCount() {
    this.projectsFacade.getQuickListItemCount$.pipe(takeUntil(this.unsubscribe$)).subscribe((itemCount) => {
      this.itemCount = itemCount;
      this.updateBadge(this.itemCount);
    });
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKeyPress(event: KeyboardEvent) {
    this.onSearchIconClick();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;
  }

  onSearchIconClick(searchVisible: boolean = true) {
    let searchIcon = this.el.nativeElement.querySelector('#search').parentNode;
    let projectsDropdown = this.el.nativeElement.querySelector('#projectsDropdown');
    this.renderer.setStyle(searchIcon, 'display', searchVisible ? 'none' : 'flex');
    this.renderer.setStyle(projectsDropdown, 'display', searchVisible ? 'none' : 'block');

    this.searchVisible = searchVisible;
    if (this.searchVisible) {
      setTimeout(() => {
        this.searchBox.nativeElement.focus();
      });
    }
  }

  onSearch($event) {
    this.searchSubject$.next($event.target.value);
  }

  onSearchCloseIconClick() {
    if (this.searchQuery !== '') {
      this.searchSubject$.next('');
    }
    this.onSearchIconClick(false);
  }

  private updateBadge(itemCount: number): void {
    if (!this.badgeElement) {
      this.badgeElement = this.renderer.createElement('span');
      this.renderer.addClass(this.badgeElement, 'quick-list-badge');
      this.renderer.appendChild(document.body, this.badgeElement);
    }

    this.renderer.setProperty(this.badgeElement, 'textContent', itemCount.toString());

    if (itemCount > 0) {
      this.renderer.setStyle(this.badgeElement, 'display', 'block');
    } else {
      this.renderer.setStyle(this.badgeElement, 'display', 'none');
    }
  }

  projectsDropdownVisible() {
    return this.navigationStateService.projectsDropdownVisible && !this.isRequisitionsRoute;
  }

  changeProject(e: ValueChangedEvent) {
    if (!this.isQuickListRoute) {
      this.router.navigate([`/projects/${e.value}`]);
    } else {
      this.projectsFacade.setActiveQuickList(e.value);
      this.router.navigate([`/projects/${e.value}/quick-list`]);
    }

    this.showSpinner = true;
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
