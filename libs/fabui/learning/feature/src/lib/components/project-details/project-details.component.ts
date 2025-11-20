import { Component, OnInit, signal, computed, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButton,
  ModusWcBadge,
  ModusWcTextInput,
  ModusWcSelect,
} from '@trimble-oss/moduswebcomponents-angular';
import {
  DataAccessFacade,
  Project,
  ProjectFile,
  FileType,
  FileSource,
  formatFileSize,
  findProjectBySlug,
} from '@hcworkspace/fabui/learning/data-access';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcTextInput,
    ModusWcSelect,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  // Expose enums to template
  readonly FileType = FileType;
  readonly FileSource = FileSource;

  // State
  projectSlug = signal<string>('');
  project = signal<Project | null>(null);
  allFiles = signal<ProjectFile[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  activeTab = signal<'models' | 'activity' | 'settings'>('models');
  
  // Filters
  searchQuery = signal<string>('');
  selectedTypeFilter = signal<string>('all');
  selectedStatusFilter = signal<string>('all');
  viewMode = signal<'grid' | 'list'>('grid');
  showTypeDropdown = signal(false);
  showStatusDropdown = signal(false);

  // Filter options
  typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: FileType.RVT, label: 'RVT' },
    { value: FileType.IFC, label: 'IFC' },
    { value: FileType.TRB, label: 'TRB' },
    { value: FileType.PDF, label: 'PDF' },
  ];

  statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'draft', label: 'Draft' },
    { value: 'completed', label: 'Completed' },
  ];

  // File type filters
  bimFiles = computed(() =>
    this.allFiles().filter(
      (file) =>
        file.type === FileType.RVT ||
        file.type === FileType.TRB ||
        file.type === FileType.IFC
    )
  );

  pdfFiles = computed(() =>
    this.allFiles().filter((file) => file.type === FileType.PDF)
  );

  // Filtered files
  filteredFiles = computed(() => {
    let files = this.allFiles();
    
    // Search filter
    const query = this.searchQuery().toLowerCase();
    if (query) {
      files = files.filter(f => f.name.toLowerCase().includes(query));
    }
    
    // Type filter
    const typeFilter = this.selectedTypeFilter();
    if (typeFilter !== 'all') {
      files = files.filter(f => f.type === typeFilter);
    }
    
    return files;
  });

  // Stats
  totalModels = computed(() => this.bimFiles().length);
  totalWorkPackages = computed(() => 8); // Mock data
  progressPercentage = computed(() => this.project()?.completion || 0);
  teamMembers = computed(() => this.project()?.teamSize || 0);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataAccessFacade: DataAccessFacade
  ) {
    console.log('🎯 ProjectDetailsComponent constructor called');
    
    // Get slug from route IMMEDIATELY in constructor
    const slug = this.route.snapshot.paramMap.get('slug');
    console.log('🔍 Constructor - slug from route:', slug);
    if (slug) {
      this.projectSlug.set(slug);
    }
    
    // Subscribe to project files
    this.dataAccessFacade.projectFiles$
      .pipe(takeUntilDestroyed())
      .subscribe((files) => {
        this.allFiles.set(files);
      });

    // Subscribe to loading state
    this.dataAccessFacade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading) => {
        this.loading.set(loading);
      });

    // Subscribe to error state
    this.dataAccessFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe((error) => {
        this.error.set(error ? 'Failed to load project data' : null);
      });

    // Subscribe to projects to get project details by slug
    this.dataAccessFacade.projects$
      .pipe(takeUntilDestroyed())
      .subscribe((projects) => {
        console.log('🔍 Project Details - projects received:', projects.length);
        const currentSlug = this.projectSlug();
        console.log('🔍 Project Details - current slug:', currentSlug);
        if (currentSlug && projects.length > 0) {
          const foundProject = findProjectBySlug(projects, currentSlug);
          console.log('🔍 Project Details - found project:', foundProject?.name || 'NOT FOUND');
          this.project.set(foundProject || null);
          
          // Load files if project found
          if (foundProject) {
            console.log('🔍 Project Details - loading files for project:', foundProject.id);
            this.dataAccessFacade.getProjectFiles(foundProject.id);
          } else {
            console.error('❌ Project Details - Project not found for slug:', currentSlug);
            this.error.set(`Project "${currentSlug}" not found`);
          }
        }
      });
  }

  ngOnInit(): void {
    // Get project slug from route
    const slug = this.route.snapshot.paramMap.get('slug');
    console.log('🔍 Project Details - slug from route:', slug);
    
    if (!slug) {
      console.error('❌ Project Details - No slug found in route!');
      this.error.set('No project specified');
      return;
    }
    
    // Set slug immediately
    this.projectSlug.set(slug);
    console.log('🔍 Project Details - projectSlug set to:', slug);
    
    // Load projects if not already loaded
    this.dataAccessFacade.getProjects();
    console.log('🔍 Project Details - getProjects() called');
  }

  onBackToProjects(): void {
    this.router.navigate(['/projects']);
  }

  onTabChange(tab: 'models' | 'activity' | 'settings'): void {
    this.activeTab.set(tab);
  }

  toggleTypeDropdown(): void {
    this.showTypeDropdown.update(v => !v);
    this.showStatusDropdown.set(false);
  }

  toggleStatusDropdown(): void {
    this.showStatusDropdown.update(v => !v);
    this.showTypeDropdown.set(false);
  }

  selectType(value: string): void {
    this.selectedTypeFilter.set(value);
    this.showTypeDropdown.set(false);
  }

  selectStatus(value: string): void {
    this.selectedStatusFilter.set(value);
    this.showStatusDropdown.set(false);
  }

  getTypeLabel(): string {
    const option = this.typeOptions.find(o => o.value === this.selectedTypeFilter());
    return option?.label || 'All Types';
  }

  getStatusLabel(): string {
    const option = this.statusOptions.find(o => o.value === this.selectedStatusFilter());
    return option?.label || 'All Status';
  }

  onFileClick(file: ProjectFile): void {
    console.log('🎯 File clicked:', file.name);
    // TODO: Implement file viewer
  }

  formatFileSize(bytes: number): string {
    return formatFileSize(bytes);
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  getFileTypeLabel(type: FileType): string {
    return type.toUpperCase();
  }

  getSourceLabel(source: FileSource): string {
    return source;
  }

  getSourceBadge(source: FileSource): { label: string; color: string } {
    switch (source) {
      case FileSource.CORSA:
        return { label: 'CORSA', color: 'primary' };
      case FileSource.Connect:
        return { label: 'Connect', color: 'secondary' };
      case FileSource.ProjectSight:
        return { label: 'ProjectSight', color: 'tertiary' };
      default:
        return { label: source, color: 'default' };
    }
  }

  getStatusBadgeColor(status: string): string {
    if (!status) return 'secondary';
    
    switch (status.toLowerCase()) {
      case 'active':
      case 'in-progress':
        return 'success';
      case 'draft':
        return 'warning';
      case 'completed':
        return 'primary';
      default:
        return 'secondary';
    }
  }

  onImportFiles(): void {
    console.log('Import files clicked');
    // TODO: Implement file import dialog
  }
}
