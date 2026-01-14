import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectsFacade, findProjectBySlug, projectNameToSlug } from '@hcworkspace/fabui-design/projects/data-access';
import { Project, ProjectFile, WorkPackage } from '@hcworkspace/fabui-design/projects/models';
import { formatDateShortMonth } from '@hcworkspace/fabui-design/shared/util';
import { ProjectDetailsSidebarComponent } from '../project-details-sidebar/project-details-sidebar.component';
import { ProjectDetailsHeaderComponent } from './project-details-header/project-details-header.component';
import { ModusWcButtonComponent, ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [
    CommonModule,
    ProjectDetailsSidebarComponent,
    ProjectDetailsHeaderComponent,
    ModusWcButtonComponent,
    ModusWcProgressComponent,
  ],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  // Signals
  projectSlug = signal<string>('');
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
  projectManager = computed(() => this.project()?.projectManager || 'Unassigned');
  foreman = computed(() => this.project()?.foreman || 'Unassigned');
  priority = computed(() => this.project()?.priority || 'medium');

  // Dates
  createdDate = computed(() => {
    const date = this.project()?.createdAt || this.project()?.startDate;
    return date ? this.formatDate(date) : 'Not available';
  });

  lastModifiedDate = computed(() => {
    const date = this.project()?.lastModifiedAt;
    return date ? this.formatDate(date) : 'Not available';
  });

  // Project tags
  projectTags = computed(() => this.project()?.tags || []);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectsFacade = inject(ProjectsFacade);

  constructor() {
    // Get slug from route IMMEDIATELY in constructor
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.projectSlug.set(slug);
    }

    // Subscribe to loading state
    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading) => {
      this.loading.set(loading);
    });

    // Subscribe to error state
    this.projectsFacade.error$.pipe(takeUntilDestroyed()).subscribe((error) => {
      this.error.set(error ? 'Failed to load project data' : null);
    });

    // Subscribe to projects to get project details by slug
    this.projectsFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      const currentSlug = this.projectSlug();
      if (currentSlug && projects.length > 0) {
        // Find project by matching slug
        const foundProject = findProjectBySlug(projects, currentSlug);
        this.project.set(foundProject || null);

        if (!foundProject) {
          this.error.set(`Project "${currentSlug}" not found`);
        }
      }
    });
  }

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.error.set('No project specified');
      return;
    }
    this.projectSlug.set(slug);
    this.projectsFacade.getProjects();
  }

  // Navigate back to main Projects page
  onBackToProjects(): void {
    this.router.navigate(['/projects']);
  }

  // Navigate to project settings
  onNavigateToSettings(): void {
    const currentSlug = this.projectSlug();
    const proj = this.project();
    
    // Determine the slug to use - prefer route slug, fallback to project name
    let slugToUse = currentSlug;
    if (!slugToUse && proj?.name) {
      slugToUse = projectNameToSlug(proj.name);
    }
    
    if (slugToUse) {
      // Navigate to sandbox settings route (settings only exists in sandbox currently)
      this.router.navigate(['/sandbox/projects', slugToUse, 'settings']);
    }
  }

  formatDate(date: string | Date): string {
    return formatDateShortMonth(date);
  }
}
