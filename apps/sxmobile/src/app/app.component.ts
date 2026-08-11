import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  AfterViewInit,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subject, takeUntil, timer } from 'rxjs';
import { ActivatedRoute, NavigationEnd, NavigationStart, Router } from '@angular/router';
import {
  DeviceHeight,
  DeviceWidth,
  ProcurementProject,
  requisitionTabsConst,
  RoutesEnum,
} from '@hcworkspace/sxmobile/shared/model';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { filter, map, mergeMap } from 'rxjs/operators';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { environment } from '../environments/environment';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SwUpdate } from '@angular/service-worker';
import { CustomToastComponent, CustomToastControlService } from '@hcworkspace/sxmobile/shared/feature';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('toast') toastComponent!: CustomToastComponent;

  private readonly unsubscribe$ = new Subject<void>();
  private mobileView = window.innerWidth < DeviceWidth.cardViewMobileMaxWidth;

  tabletView = false;
  selectedProjectId: string;
  allUserProjectsItems: ProcurementProject[];
  navigationBar: boolean = false;
  search: boolean = false;
  isSidebarExpanded: boolean = false;
  windowRef = window;

  constructor(
    private readonly router: Router,
    public navigationStateService: NavigationStateService,
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly projectsService: ProjectsService,
    private readonly aptrinsicService: AptrinsicService,
    private readonly activatedRoute: ActivatedRoute,
    public navigationFacade: NavigationFacade,
    private readonly requisitionsFacade: SxmobileRequisitionsFacade,
    private readonly swUpdate: SwUpdate,
    private readonly customToastControlService: CustomToastControlService
  ) {}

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
    this.navigationFacade.setIsSidebarExpanded(false);

    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(() => {
      if (!this.isRequisitionRoute()) {
        this.requisitionsFacade.setActiveTabId(requisitionTabsConst.All.id);
      }
    });

    if (this.swUpdate.isEnabled) {
      this.handleVersionUpdates();
      this.schedulePeriodicUpdateChecks();

      this.router.events.subscribe((event) => {
        if (event instanceof NavigationStart) {
          this.swUpdate.checkForUpdate();
        }
      });
    }
  }

  ngAfterViewInit() {
    this.customToastControlService.registerToast(this.toastComponent);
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
        this.navigationBar = data['navigationBar'];
      });
  }

  @HostListener('window:resize')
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
        alert('A new version is available. The page will now reload.');
        this.windowRef.location.reload();
      }
    });
  }

  schedulePeriodicUpdateChecks(): void {
    // check for the new version every 10min, in case it was not automatically checked
    timer(0, 10 * 60 * 1000).subscribe(() => this.swUpdate.checkForUpdate());
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
