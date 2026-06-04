import { Component, signal, computed, inject, DestroyRef, effect } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs';
import { EMPTY } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { FabuiToolbarComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { ProjectSummaryComponent } from './project-summary/project-summary.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { getReturnUrlParam } from '../../return-url.helper';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickList, PickListItem } from '@hcworkspace/fabui/shared/picklist/model';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';
const BREAKPOINT_QUERIES: Record<'horizontal' | 'vertical', Record<Breakpoint, string>> = {
  horizontal: {
    sm: '(max-width: 768px)',
    md: '(min-width: 769px) and (max-width: 992px)',
    lg: '(min-width: 993px) and (max-width: 1200px)',
    xl: '(min-width: 1201px)',
  },
  vertical: {
    sm: '(max-height: 768px)',
    md: '(min-height: 769px) and (max-height: 992px)',
    lg: '(min-height: 993px) and (max-height: 1200px)',
    xl: '(min-height: 1201px)',
  },
};

function resolveBreakpoint(
  breakpoints: Record<string, boolean>,
  queries: Record<Breakpoint, string>
): Breakpoint {
  if (breakpoints[queries.sm]) return 'sm';
  if (breakpoints[queries.md]) return 'md';
  if (breakpoints[queries.lg]) return 'lg';
  return 'xl';
}

@Component({
  selector: 'fabui-project-details-page',
  standalone: true,
  imports: [
    ProjectDetailsComponent,
    DxSplitterModule,
    FabuiLayoutComponent,
    FabuiToolbarComponent,
    ProjectSummaryComponent,
  ],
  templateUrl: './project-details-page.component.html',
  styleUrls: ['./project-details-page.component.scss'],
})
export class ProjectDetailsPageComponent {
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly workPackagesFacade = inject(WorkPackagesFacade);
  private readonly pickListFacade = inject(PickListFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly projectId = signal<string | null>(null);
  readonly project = signal<Project | null>(null);
  readonly loading = signal(false);
  readonly error = signal<unknown | null>(null);
  readonly returnUrl = signal<string | null>(null);

  readonly activeTabIndex = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => {
        //--- explicit list for better readability, can be extended as needed when more tabs are added ---
        const tab = params.get('tab');
        if (tab === 'dashboard') return 0;
        if (tab === 'work-packages') return 1;
        return 0;
      })
    ),
    { initialValue: 0 }
  );

  readonly totalWorkPackages = signal<number>(0);
  readonly completedWorkPackages = signal<number>(0);
  readonly activeWorkPackages = signal<number>(0);

  readonly pickLists = toSignal(this.pickListFacade.picklist$, { initialValue: [] as PickList[] });
  readonly mappedPickLists = computed(() => {
    const mapped: Record<string, PickListItem[]> = {};
    this.pickLists().forEach((list) => {
      const key = list?.name?.toLowerCase();
      if (key) {
        mapped[key] = list.items ?? [];
      }
    });
    return mapped;
  });

  private readonly projectId$ = toObservable(this.projectId);

  toolbarTools = computed((): readonly ToolbarToolId[] => ['info']);
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);

  private breakpointObserver = inject(BreakpointObserver);

  private readonly allBreakpoints = toSignal(
    this.breakpointObserver
      .observe([
        ...Object.values(BREAKPOINT_QUERIES.horizontal),
        ...Object.values(BREAKPOINT_QUERIES.vertical),
      ])
      .pipe(
        map((result) => ({
          horizontal: resolveBreakpoint(result.breakpoints, BREAKPOINT_QUERIES.horizontal),
          vertical: resolveBreakpoint(result.breakpoints, BREAKPOINT_QUERIES.vertical),
        }))
      ),
    { initialValue: { horizontal: 'xl' as Breakpoint, vertical: 'xl' as Breakpoint } }
  );

  public panelOrientation = toSignal(
    this.breakpointObserver
      .observe([BREAKPOINT_QUERIES.horizontal.sm])
      .pipe(map((result) => (result.matches ? 'vertical' : 'horizontal'))),
    { initialValue: 'horizontal' }
  );
  public toolbarOrientation = toSignal(
    this.breakpointObserver
      .observe([BREAKPOINT_QUERIES.horizontal.sm])
      .pipe(map((result) => (result.matches ? 'horizontal' : 'vertical'))),
    { initialValue: 'horizontal' }
  );

  private readonly currentBreakpoint = computed(() => {
    const all = this.allBreakpoints();
    return this.panelOrientation() === 'vertical' ? all.vertical : all.horizontal;
  });

  readonly panelSize = computed(() => {
    if (!this.isPanelOpen()) return '0%';
    const bp = this.currentBreakpoint();
    if (bp === 'sm') return '75%';
    if (bp === 'md') return '50%';
    return '25%'; // lg, xl
  });

  readonly panelMinSize = computed(() => {
    const bp = this.currentBreakpoint();
    if (bp === 'sm') return '50%';
    if (bp === 'md') return '30%';
    return '20%'; // lg, xl
  });

  readonly panelMaxSize = computed(() => {
    const bp = this.currentBreakpoint();
    if (bp === 'sm') return '90%';
    if (bp === 'md') return '75%';
    return '50%'; // lg, xl
  });

  constructor() {
    //--- add all picklists needed in project details page and its children
    this.pickListFacade.getPickList(['Status']);

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('projectId');
      if (!id || id === this.projectId()) {
        return;
      }
      this.projectId.set(id);
      this.projectsFacade.getProjectById(id, 'project-details');
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const returnUrl = getReturnUrlParam(params);
      if (returnUrl !== this.returnUrl()) {
        this.returnUrl.set(returnUrl);
      }
    });

    this.projectsFacade.selectedProjectLoading$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loading) => this.loading.set(loading));

    this.projectsFacade.error$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((error) => this.error.set(error ?? null));

    this.projectsFacade.selectedProject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((project) => {
      const currentId = this.projectId();
      if (!project || !currentId || project.id !== currentId) {
        return;
      }
      this.project.set(project);
    });

    effect(() => {
      const project = this.project();
      if (project?.id) {
        this.workPackagesFacade.getWorkPackagesByProject(project.id, { pagination: { pageNumber: 1, pageSize: 500 } });
      }
    });

    this.projectId$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap((id) => (id ? this.workPackagesFacade.selectTotalWorkPackagesForProject(id) : EMPTY))
      )
      .subscribe((total) => this.totalWorkPackages.set(total));

    this.projectId$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap((id) => (id ? this.workPackagesFacade.selectCompletedWorkPackagesForProject(id) : EMPTY))
      )
      .subscribe((completed) => this.completedWorkPackages.set(completed));

    this.projectId$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap((id) => (id ? this.workPackagesFacade.selectInProgressWorkPackagesForProject(id) : EMPTY))
      )
      .subscribe((active) => this.activeWorkPackages.set(active));
  }

  togglePanel(): void {
    this.isPanelOpen.set(!this.isPanelOpen());
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
  }

  onToolbarToolSelected(tool: { id: ToolbarToolId }): void {
    if (tool.id === 'info') {
      this.togglePanel();
      this.activeTool.set(this.isPanelOpen() ? 'info' : null);
    }
    // Handle other tools as needed...
  }

  onTabChange(tabIndex: number): void {
    let tab = '';
    switch (tabIndex) {
      case 0:
        tab = 'dashboard';
        break;
      case 1:
        tab = 'work-packages';
        break;
      default:
        tab = 'dashboard';
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      queryParamsHandling: 'merge',
    });
  }
}
