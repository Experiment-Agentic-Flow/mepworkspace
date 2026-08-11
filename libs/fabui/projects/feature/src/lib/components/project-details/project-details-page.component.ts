import { Component, signal, computed, inject, DestroyRef, effect, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map } from 'rxjs';
import { EMPTY } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectDetailsComponent } from './project-details/project-details.component';
import { FabuiPanelToolbarLayoutComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { ProjectSummaryComponent } from './project-summary/project-summary.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/models';

//--- !!! update work packages data-access
//import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';

import { getReturnUrlParam } from '../../return-url.helper';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickList, PickListItem } from '@hcworkspace/fabui/shared/picklist/models';

@Component({
  selector: 'fabui-project-details-page',
  standalone: true,
  imports: [ProjectDetailsComponent, FabuiPanelToolbarLayoutComponent, ProjectSummaryComponent],
  templateUrl: './project-details-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-details-page.component.scss'],
})
export class ProjectDetailsPageComponent {
  private readonly projectsFacade = inject(ProjectsFacade);
  //private readonly workPackagesFacade = inject(WorkPackagesFacade);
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

  readonly totalWorkPackages = signal<number>(Math.floor(Math.random() * (200 - 100) + 100)); //--- placeholder, replace with real data when available ---
  readonly completedWorkPackages = signal<number>(Math.floor(Math.random() * (20 - 5) + 5)); //--- placeholder, replace with real data when available ---
  readonly activeWorkPackages = signal<number>(Math.floor(Math.random() * (90 - 30) + 30)); //--- placeholder, replace with real data when available ---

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

    /*
    effect(() => {
      const project = this.project();
      if (project?.id) {
        this.workPackagesFacade.getWorkPackagesByProject(project.id, { pagination: { pageIndex: 1, pageSize: 500 } });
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
    */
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

  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'info':
        this.activeTool.set('info');
        this.openPanel();
        break;
      //--- handle other tools as needed ---
      //--- ...
      default:
        this.activeTool.set(null);
        this.closePanel();
    }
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
