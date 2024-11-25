import { Component, ElementRef, Inject, Input, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { DOCUMENT } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Router } from '@angular/router';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/quick-list/data-access';

@Component({
  selector: 'mep-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit, OnDestroy {
  @ViewChild('sidebar') sidebar: ElementRef;
  @Input() projects: ProcurementProject[];
  mainRoutes = [
    {
      id: 'projects',
      route: '/projects',
      title: 'Projects',
      active: false,
      expanded: false,
      img: './assets/icons/folder-outline-black.svg',
    },
    {
      id: 'requisitions',
      title: 'Requisitions',
      route: 'requisitions',
      active: false,
      expanded: false,
      img: './assets/icons/clipboard-black.svg',
    },
  ];
  projectsExpanded: boolean = false;
  allUserProjectsItems: ProcurementProject[];
  private activeProject: ProcurementProject;
  private activeQuickList: string;
  private activeMainRoute: string;
  private documentClickListener: () => void;
  private unsubscribe$ = new Subject<void>();
  private firstLoad: boolean = true;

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
    this.subscribeOnProjectsItems();
    this.projectsFacade.getActiveMainRoute$.pipe(takeUntil(this.unsubscribe$)).subscribe((next) => {
      if (this.firstLoad) {
        this.projectsExpanded = next === this.mainRoutes[0].id;
        this.firstLoad = false;
      }
      this.activeMainRoute = next;
    });
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((next) => {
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

  isActiveMainRoute(route: string, routeId: string): boolean {
    return this.router.url === route || this.activeMainRoute === routeId;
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
