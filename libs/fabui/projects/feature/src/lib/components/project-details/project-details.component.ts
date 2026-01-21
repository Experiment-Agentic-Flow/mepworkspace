import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { findProjectById, ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectFile, WorkPackage } from '@hcworkspace/fabui/projects/models';
import { formatDateShortMonth } from '@hcworkspace/fabui/shared/util';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectDetailsSidebarComponent } from '../project-details-sidebar/project-details-sidebar.component';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [CommonModule, ProjectDetailsSidebarComponent, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  // Signals
  projectId = signal<string>('');
  project = signal<Project | null>(null);
  loading = signal(true); // Start as true to prevent flash while loading
  error = signal<string | null>(null);

  allFiles = signal<ProjectFile[]>([]);
  workPackages = signal<WorkPackage[]>([]);
  totalModels = computed(() => {
    const proj = this.project();
    return proj ? this.allFiles().length : 0;
  });

  totalWorkPackages = computed(() => {
    return this.workPackages().length;
  });

  completedWorkPackages = computed(() => {
    return this.workPackages().filter((wp) => wp.status === 'Completed').length;
  });

  activeWorkPackages = computed(() => {
    return this.workPackages().filter((wp) => wp.status === 'In Progress' || wp.status === 'On Hold').length;
  });

  progressPercentage = computed(() => this.project()?.completion || 0);
  teamMembers = computed(() => this.project()?.teamSize || 0);

  // Project metadata
  projectManager = computed(() => this.project()?.projectManager || this.translocoService.translate('projects.common.unassigned'));
  foreman = computed(() => this.project()?.foreman || this.translocoService.translate('projects.common.unassigned'));
  priority = computed(() => this.project()?.priority || 'medium');

  // Dates
  createdDate = computed(() => {
    const date = this.project()?.createdAt || this.project()?.startDate;
    return date ? this.formatDate(date) : this.translocoService.translate('projects.common.notAvailable');
  });

  lastModifiedDate = computed(() => {
    const date = this.project()?.lastModifiedAt;
    return date ? this.formatDate(date) : this.translocoService.translate('projects.common.notAvailable');
  });

  // Project tags
  projectTags = computed(() => this.project()?.tags || []);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly translocoService = inject(TranslocoService);

  constructor() {
    // Get projectId from route IMMEDIATELY in constructor
    const id = this.route.snapshot.paramMap.get('projectId');
    if (id) {
      this.projectId.set(id);
    }

    // Subscribe to loading state
    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading) => {
      this.loading.set(loading);
    });

    // Subscribe to error state
    this.projectsFacade.error$.pipe(takeUntilDestroyed()).subscribe((error) => {
      this.error.set(error ? this.translocoService.translate('projects.common.failedToLoadProjectData') : null);
    });

    // Subscribe to projects to get project details by Id
    this.projectsFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      const currentId = this.projectId();
      if (currentId && projects.length > 0) {
        // Find project by matching Id
        const foundProject = findProjectById(projects, currentId);
        this.project.set(foundProject || null);

        if (!foundProject) {
          this.error.set(this.translocoService.translate('projects.common.projectNotFound', { projectId: currentId }));
        }
      }
    });
  }

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (!projectId) {
      this.error.set(this.translocoService.translate('projects.common.noProjectSpecified'));
      return;
    }
    this.projectId.set(projectId);
    this.projectsFacade.getProjects();
  }

  // Navigate back to main Projects page
  onBackToProjects(): void {
    this.router.navigate(['/projects']);
  }

  formatDate(date: string | Date): string {
    return formatDateShortMonth(date, (key: string) => this.translocoService.translate(key));
  }
}
