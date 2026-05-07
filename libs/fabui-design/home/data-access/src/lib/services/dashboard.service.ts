import { Injectable, signal, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  WorkPackagesService,
  WorkPackage,
  WorkPackageStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  DataAccessFacade,
  Project,
  ProjectStatus,
  ProjectPriority,
} from '@hcworkspace/fabui-design/shared/data-access';
import { DashboardMetrics, DashboardProject, DashboardWorkPackage, DashboardIssue } from '../models/dashboard.model';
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

  private readonly userName = signal('');
  private readonly allWorkPackages = signal<WorkPackage[]>([]);
  private readonly allIssues = signal<DashboardIssue[]>([]);
  private readonly dataLoaded = signal(false);
  private readonly issuesLoaded = signal(false);
  /**
   * Single source of truth for the projects list shown on the Home dashboard.
   * Driven by `DataAccessFacade.projects$`, which transparently returns mock
   * or real Corsa projects depending on the Settings → Project Data Source toggle.
   */
  private readonly facadeProjects = signal<Project[]>([]);

  readonly loading = computed(() => !this.dataLoaded());

  readonly greeting = computed(() => {
    const name = this.userName();
    const firstName = name ? name.split(' ')[0] : '';
    return firstName ? `Welcome back, ${firstName}` : 'Welcome to Corsa';
  });

  readonly metrics = computed<DashboardMetrics>(() => {
    const wps = this.allWorkPackages();
    const now = new Date();
    const startOfWeek = this.getStartOfWeek(now);
    const endOfWeek = this.getEndOfWeek(now);

    return {
      notReleased: wps.filter((wp) => wp.status === 'Ready' && !wp.isReleasedToShop).length,
      dueThisWeek: wps.filter((wp) => {
        const needBy = new Date(wp.needByDate);
        return needBy >= startOfWeek && needBy <= endOfWeek && wp.status !== 'Complete';
      }).length,
      onHold: wps.filter((wp) => wp.status === 'Hold').length,
      overdue: wps.filter((wp) => {
        const needBy = new Date(wp.needByDate);
        return needBy < now && wp.status !== 'Complete';
      }).length,
    };
  });

  readonly activeProjects = computed<DashboardProject[]>(() => {
    const wps = this.allWorkPackages();
    const projects = this.facadeProjects();
    const mockMode = this.dataAccessFacade.mockDataMode();

    return projects
      .map((project) => {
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
      })
      // In mock mode, preserve legacy behaviour of hiding projects with no work packages
      // (the mock WP fixtures only cover a handful of seed projects). In DB mode we show
      // every real Corsa project even when its WP count is 0 — work packages are still
      // sourced from mocks until the WP Corsa endpoint is wired up.
      .filter((p) => !mockMode || p.totalWorkPackages > 0);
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
        const aDate = new Date(a.needByDate).getTime();
        const bDate = new Date(b.needByDate).getTime();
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

    // Fire issue lookup as soon as the facade has any projects. Re-firing on every
    // subsequent emission would re-hit Trimble Connect unnecessarily, so we gate on
    // the first non-empty list. A page navigation back to home triggers a refresh.
    this.dataAccessFacade.projects$
      .pipe(
        filter((projects) => !!projects && projects.length > 0),
        takeUntilDestroyed()
      )
      .subscribe((projects) => this.loadIssuesFor(projects));
  }

  loadDashboardData(): void {
    this.dataAccessFacade.getProjects(1, 100);

    this.wpService.getWorkPackages().subscribe((wps) => {
      this.allWorkPackages.set(wps);
      this.dataLoaded.set(true);
    });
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
