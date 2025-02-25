import { Component, ElementRef, Inject, Input, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { mainRoutes, ProcurementProject, RoutesEnum } from '@hcworkspace/sxmobile/shared/model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { DOCUMENT } from '@angular/common';
import { Subject, take, takeUntil } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { NavigationEnd, Router } from '@angular/router';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  standalone: false
})
export class SidebarComponent implements OnInit, OnDestroy {
  @ViewChild('sidebar') sidebar: ElementRef;
  @Input() projects: ProcurementProject[];
  projectsExpanded: boolean = false;
  allUserProjectsItems: ProcurementProject[];
  private activeProject: ProcurementProject;
  private activeQuickList: string;
  private activeMainRoute: string;
  private documentClickListener: () => void;
  private unsubscribe$ = new Subject<void>();
  protected readonly mainRoutes = mainRoutes;

  constructor(
    private navigationFacade: NavigationFacade,
    private renderer: Renderer2,
    public router: Router,
    public projectsFacade: SxmobileProjectsFacade,
    private quickListFacade: SxmobileQuickListFacade,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.documentClickListener = this.renderer.listen('document', 'click', (event: MouseEvent) => {
      this.onClickOutside(event);
    });
  }

  ngOnInit() {
    this.mainRouteInitial();
    this.subscribeOnProjectsItems();
    this.projectsFacade.getActiveMainRoute$.pipe(takeUntil(this.unsubscribe$), take(1)).subscribe((next) => {
      this.projectsExpanded = next === this.mainRoutes[0].id;
      this.activeMainRoute = next;
    });
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((next) => {
      if (next && Object.keys(next).length > 0) {
        this.activeMainRoute = RoutesEnum.Projects;
        this.projectsExpanded = true;
      }
      this.changeActiveProject(next, false);
    });
    this.quickListFacade.getActiveQuickList$.pipe(takeUntil(this.unsubscribe$)).subscribe((next) => {
      this.changeActiveQuickList(next, false);
    });
  }

  private subscribeOnProjectsItems() {
    this.projectsFacade.allUserProjectsItems$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((projects: ProcurementProject[]) => {
        this.allUserProjectsItems = [...projects];
      });
  }

  mainRouteInitial(): void {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      const paramsArray = this.router.url.split('/');
      const mainRouteName = paramsArray[1];
      this.handleRouteChange(mainRouteName, paramsArray);
    });
  }

  private handleRouteChange(mainRouteName: string, paramsArray: string[]): void {
    switch (mainRouteName) {
      case RoutesEnum.Requisitions:
        this.projectsFacade.resetSelectedProject();
        this.setActiveRoute(RoutesEnum.Requisitions);
        break;
      case RoutesEnum.Projects:
        this.selectProject(paramsArray[2]);
        this.setActiveRoute(RoutesEnum.Projects);
        break;
      case RoutesEnum.QuickList:
        this.activeQuickList = paramsArray[2];
        break;
    }
  }

  private setActiveRoute(routeId: string): void {
    this.activeMainRoute = routeId;
    this.projectsFacade.setActiveMainRoute(routeId);
  }

  private selectProject(projectId: string): void {
    const activeProject = this.projects.find((project) => project.id === projectId);
    this.projectsFacade.setSelectedProject(activeProject);
  }

  changeMainRoute(routeId: string, updateState = true) {
    this.activeMainRoute = routeId;
    if (updateState) this.projectsFacade.setActiveMainRoute(routeId);
    if (routeId === this.mainRoutes[1].id) {
      this.projectsExpanded = false;
      this.projectsFacade.resetSelectedProject();
      this.router.navigate([this.mainRoutes[1].route]);
      this.hideSidebar();
    }
  }

  changeExpanded() {
    this.projectsExpanded = !this.projectsExpanded;
  }

  changeActiveProject(project: ProcurementProject, updateState = true) {
    this.activeProject = project;
    this.activeQuickList = '';
    if (updateState) {
      this.quickListFacade.resetActiveQuickList();
      this.projectsFacade.setSelectedProject(project);
      this.router.navigate([`projects/${project.id}`]);
    }
  }

  changeActiveQuickList(projectId: string, updateState = true) {
    this.activeQuickList = projectId;
    if (updateState) {
      this.quickListFacade.setActiveQuickList(projectId);
      this.router.navigate([`quick-list/${projectId}`]);
      this.hideSidebar();
    }
  }

  isActiveMainRoute(routeId: string): boolean {
    return this.activeMainRoute === routeId;
  }

  isActiveProject(projectId: string): boolean {
    return this.activeProject?.id === projectId;
  }

  isActiveQuickList(projectId: string): boolean {
    return this.activeQuickList === projectId;
  }

  onClickOutside(event: MouseEvent) {
    const hamburgerElement = this.document.querySelector('#topNavigationHamburger');
    if (!this.sidebar.nativeElement?.contains(event.target) && !hamburgerElement?.contains(event.target as any)) {
      this.hideSidebar();
    }
  }

  hideSidebar() {
    this.navigationFacade.setIsSidebarExpanded(false);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
}
