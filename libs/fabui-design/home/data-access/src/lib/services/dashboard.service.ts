import { Injectable, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  WorkPackagesService,
  WorkPackage,
  WorkPackageStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  MOCK_PROJECTS as SHARED_PROJECTS,
  projectNameToSlug,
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
  private readonly userName = signal('');
  private readonly allWorkPackages = signal<WorkPackage[]>([]);
  private readonly allIssues = signal<DashboardIssue[]>([]);
  private readonly dataLoaded = signal(false);
  private readonly issuesLoaded = signal(false);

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
    const wpProjects = this.wpService.projects();

    return wpProjects
      .map((project) => {
        const projectWps = wps.filter((wp) => wp.projectId === project.id);
        const completedCount = projectWps.filter((wp) => wp.status === 'Complete').length;
        const total = projectWps.length;

        const sharedProject = SHARED_PROJECTS.find((sp) => sp.id === project.id);

        return {
          id: project.id,
          name: project.name,
          slug: projectNameToSlug(project.name),
          color: project.color,
          number: sharedProject?.number,
          description: sharedProject?.description ?? project.description,
          location: sharedProject?.location,
          status: sharedProject ? STATUS_DISPLAY[sharedProject.status] ?? sharedProject.status : undefined,
          priority: sharedProject ? PRIORITY_DISPLAY[sharedProject.priority] ?? sharedProject.priority : undefined,
          estimatedCompletion: sharedProject?.estimatedCompletion,
          generalContractor: sharedProject?.generalContractor,
          totalWorkPackages: total,
          completedWorkPackages: completedCount,
          completion: total > 0 ? Math.round((completedCount / total) * 100) : 0,
        };
      })
      .filter((p) => p.totalWorkPackages > 0);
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
    const wps = this.allWorkPackages().filter((wp) =>
      ACTIVE_WP_STATUSES.includes(wp.status)
    );

    const projects = this.wpService.projects();

    return wps
      .sort((a, b) => {
        const aDate = new Date(a.needByDate).getTime();
        const bDate = new Date(b.needByDate).getTime();
        return aDate - bDate;
      })
      .slice(0, 10)
      .map((wp) => {
        const project = projects.find((p) => p.id === wp.projectId);
        return {
          ...wp,
          projectName: project?.name ?? 'Unknown Project',
          projectColor: project?.color,
        };
      });
  });

  constructor(
    private authFacade: MepAuthenticateFacade,
    private wpService: WorkPackagesService,
    private issuesService: IssuesService
  ) {
    this.authFacade.userName$
      .pipe(takeUntilDestroyed())
      .subscribe((name) => this.userName.set(name || ''));
  }

  loadDashboardData(): void {
    this.wpService.getWorkPackages().subscribe((wps) => {
      this.allWorkPackages.set(wps);
      this.dataLoaded.set(true);
      this.loadIssues();
    });
  }

  private loadIssues(): void {
    const localProjectMap = new Map(
      SHARED_PROJECTS
        .filter((p) => p.trimbleConnectProjectId)
        .map((p) => [p.trimbleConnectProjectId!, { tcProjectId: p.trimbleConnectProjectId!, projectName: p.name, projectColor: p.color }])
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
