import { Injectable, signal, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';
import { debounceTime, filter } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  WorkPackagesService,
  WorkPackage,
  WorkPackageStatus,
  mapFabItemToWorkPackage,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  DataAccessFacade,
  Project,
  ProjectStatus,
  ProjectPriority,
  WpFocusParentProjectRef,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { DashboardMetrics, DashboardProject, DashboardWorkPackage, DashboardIssue } from '../models/dashboard.model';
import { BackgroundViewerWpService } from './background-viewer-wp.service';
import { IssuesService } from './issues.service';

const ACTIVE_WP_STATUSES: WorkPackageStatus[] = ['Ready', 'In Progress', 'At Risk'];

const STATUS_DISPLAY: Record<string, string> = {
  [ProjectStatus.Active]: 'Active',
  [ProjectStatus.OnHold]: 'On Hold',
  [ProjectStatus.Completed]: 'Completed',
  [ProjectStatus.Planning]: 'Planning',
};

const PRIORITY_DISPLAY: Record<string, string> = {
  [ProjectPriority.Low]: 'Low',
  [ProjectPriority.Medium]: 'Medium',
  [ProjectPriority.High]: 'High',
  [ProjectPriority.Critical]: 'Critical',
};

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly authFacade = inject(MepAuthenticateFacade);
  private readonly wpService = inject(WorkPackagesService);
  private readonly issuesService = inject(IssuesService);
  private readonly dataAccessFacade = inject(DataAccessFacade);
  private readonly backgroundWp = inject(BackgroundViewerWpService);
  private readonly projectsFacade = inject(ProjectsFacade);

  private readonly userName = signal('');
  private readonly allIssues = signal<DashboardIssue[]>([]);
  private readonly issuesLoaded = signal(false);
  /**
   * Single source of truth for the projects list shown on the Home dashboard.
   * Driven by `DataAccessFacade.projects$`, which transparently returns mock
   * or real Corsa projects depending on the Settings → Project Data Source toggle.
   */
  private readonly facadeProjects = signal<Project[]>([]);

  /** Trimble Connect project UUID selected in platform store (viewer / model panel). */
  private readonly selectedTcProjectId = toSignal(this.projectsFacade.selectedProjectId$, {
    initialValue: undefined as string | undefined,
  });

  readonly loading = computed(() => {
    if (this.facadeProjects().length === 0) return true;
    return this.backgroundWp.loading();
  });

  readonly greeting = computed(() => {
    const name = this.userName();
    const firstName = name ? name.split(' ')[0] : '';
    return firstName ? `Welcome back, ${firstName}` : 'Welcome to Corsa';
  });

  /** Work packages read from the loaded TC model via background viewer (mapped to Corsa project when linked). */
  readonly allWorkPackages = computed<WorkPackage[]>(() => {
    const tcId = this.selectedTcProjectId();
    const corsaId = this.facadeProjects().find((p) => p.trimbleConnect?.projectId === tcId)?.id;
    if (!corsaId) return [];
    return this.backgroundWp.rawFabWorkPackages().map((wp) => mapFabItemToWorkPackage(wp, corsaId));
  });

  readonly metrics = computed<DashboardMetrics>(() => {
    const wps = this.allWorkPackages();
    const now = new Date();
    const startOfWeek = this.getStartOfWeek(now);
    const endOfWeek = this.getEndOfWeek(now);

    return {
      notReleased: wps.filter((wp) => wp.status === 'Ready' && !wp.isReleasedToShop).length,
      dueThisWeek: wps.filter((wp) => {
        const needBy = wp.needByDate ? new Date(wp.needByDate) : now;
        return needBy >= startOfWeek && needBy <= endOfWeek && wp.status !== 'Complete';
      }).length,
      onHold: wps.filter((wp) => wp.status === 'Hold').length,
      overdue: wps.filter((wp) => {
        if (!wp.needByDate) return false;
        const needBy = new Date(wp.needByDate);
        return needBy < now && wp.status !== 'Complete';
      }).length,
    };
  });

  readonly activeProjects = computed<DashboardProject[]>(() => {
    const wps = this.allWorkPackages();
    const projects = this.facadeProjects();

    return projects.map((project) => {
      const projectWps = wps.filter((wp) => wp.projectId === project.id);
      const completedCount = projectWps.filter((wp) => wp.status === 'Complete').length;
      const total = projectWps.length;

      return {
        id: project.id,
        name: project.name,
        color: project.color ?? '#6b7280',
        number: project.number,
        description: project.description,
        location: project.location,
        status: project.status ? STATUS_DISPLAY[project.status] ?? project.status : undefined,
        priority: project.priority ? PRIORITY_DISPLAY[project.priority] ?? project.priority : undefined,
        estimatedCompletion: project.estimatedCompletion,
        generalContractor: project.generalContractor,
        totalWorkPackages: total,
        completedWorkPackages: completedCount,
        completion: total > 0 ? Math.round((completedCount / total) * 100) : 0,
      };
    });
  });

  readonly activeProjectCount = computed(() => this.activeProjects().length);

  readonly issues = computed<DashboardIssue[]>(() => this.allIssues());
  readonly issuesLoading = computed(() => !this.issuesLoaded());

  readonly subtitle = computed(() => {
    const m = this.metrics();
    const projectCount = this.activeProjectCount();

    if (m.overdue > 0) {
      return `You have ${m.overdue} overdue work package${m.overdue > 1 ? 's' : ''} that need${m.overdue === 1 ? 's' : ''} attention`;
    }
    if (m.dueThisWeek > 0) {
      return `${m.dueThisWeek} work package${m.dueThisWeek > 1 ? 's' : ''} due this week across ${projectCount} project${projectCount > 1 ? 's' : ''}`;
    }
    return `${projectCount} active project${projectCount > 1 ? 's' : ''}, ${m.notReleased} work package${m.notReleased > 1 ? 's' : ''} awaiting release`;
  });

  readonly activeWorkPackages = computed<DashboardWorkPackage[]>(() => {
    const wps = this.allWorkPackages().filter((wp) => ACTIVE_WP_STATUSES.includes(wp.status));

    const wpProjectIndex = new Map(this.wpService.projects().map((p) => [p.id, p]));
    const facadeProjectIndex = new Map(this.facadeProjects().map((p) => [p.id, p]));

    return wps
      .sort((a, b) => {
        const aDate = new Date(a.needByDate ?? 0).getTime();
        const bDate = new Date(b.needByDate ?? 0).getTime();
        return aDate - bDate;
      })
      .slice(0, 10)
      .map((wp) => {
        const wpProject = wpProjectIndex.get(wp.projectId);
        const facadeProject = facadeProjectIndex.get(wp.projectId);
        return {
          ...wp,
          projectName: wpProject?.name ?? facadeProject?.name ?? 'Unknown Project',
          projectColor: wpProject?.color ?? facadeProject?.color,
        };
      });
  });

  constructor() {
    this.authFacade.userName$.pipe(takeUntilDestroyed()).subscribe((name) => this.userName.set(name || ''));

    this.dataAccessFacade.projects$
      .pipe(takeUntilDestroyed())
      .subscribe((projects) => this.facadeProjects.set(projects ?? []));

    combineLatest([this.dataAccessFacade.projects$, this.projectsFacade.selectedProjectId$])
      .pipe(debounceTime(0), takeUntilDestroyed())
      .subscribe(([projects, tcId]) => {
        if (!projects?.length) return;
        if (tcId) {
          void this.backgroundWp.loadWorkPackagesForProject(tcId);
        } else {
          this.backgroundWp.clear();
        }
      });

    this.dataAccessFacade.projects$
      .pipe(
        filter((projects) => !!projects && projects.length > 0),
        takeUntilDestroyed()
      )
      .subscribe((projects) => this.loadIssuesFor(projects));
  }

  loadDashboardData(): void {
    this.dataAccessFacade.getProjects(1, 100);
  }

  /** Maps Corsa project id → Trimble mapping for WP→viewer navigation from Home. */
  resolveWpFocusParent(corsaProjectId: string): WpFocusParentProjectRef | undefined {
    const p = this.facadeProjects().find((x) => x.id === corsaProjectId);
    if (!p) return undefined;
    return {
      id: p.id!,
      name: p.name ?? undefined,
      trimbleConnect: p.trimbleConnect?.projectId ? { projectId: p.trimbleConnect.projectId } : undefined,
    };
  }

  private loadIssuesFor(projects: readonly Project[]): void {
    const localProjectMap = new Map(
      projects
        .filter((p) => !!p.trimbleConnect?.projectId)
        .map((p) => {
          const tcId = p.trimbleConnect!.projectId as string;
          return [tcId, { tcProjectId: tcId, projectName: p.name, projectColor: p.color }];
        })
    );

    this.issuesService.getAllUserIssues(localProjectMap).subscribe((issues) => {
      this.allIssues.set(issues);
      this.issuesLoaded.set(true);
    });
  }

  private getStartOfWeek(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private getEndOfWeek(date: Date): Date {
    const start = this.getStartOfWeek(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return end;
  }
}
