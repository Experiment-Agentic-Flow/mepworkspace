import { Component, OnInit, signal, computed, inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButton,
  ModusWcBadge,
} from '@trimble-oss/moduswebcomponents-angular';
import {
  DataAccessFacade,
  Project,
  projectNameToSlug,
} from '@hcworkspace/fabui/learning/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

// Mock file interface
interface ProjectFile {
  id: string;
  name: string;
  type: 'ifc' | 'trb' | 'rvt' | 'dwg' | 'pdf';
  size: number;
  uploadDate: string;
  uploadedBy: string;
  version?: string;
  source: 'local' | 'trimble-connect' | 'autodesk';
  status: 'active' | 'archived';
  selected?: boolean;
}

// Corsa View interface
interface CorsaView {
  id: string;
  name: string;
  description?: string;
  modelIds: string[]; // IDs of models included in this view
  modelNames: string[]; // Names of models for display
  workPackageCount: number;
  createdDate: string;
  createdBy: string;
  lastModified: string;
}

// Filter option interface
interface FilterOption {
  label: string;
  value: string;
}

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  // ===== Feature Flags - Corsa Project Details =====
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_ProjectDetails Feature Flags: Granular control for each UI section
   * Engineering can implement and remove flags incrementally as features complete
   */
  showCorsaViews = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_CorsaViews');
  showModelsTab = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_ModelsTab');
  showViewToggle = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_ViewToggle');
  showAdvancedFiltering = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_AdvancedFiltering');
  showSidebar = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_Sidebar');
  
  // State
  projectSlug = signal<string>('');
  project = signal<Project | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  activeTab = signal<'corsa-views' | 'models' | 'activity' | 'settings'>('corsa-views');

  // View & Filter State
  viewMode = signal<'grid' | 'list'>('grid');
  selectedTypeFilter = signal<string>('all');
  selectedStatusFilter = signal<string>('all');
  showArchived = signal(false);
  showTypeDropdown = signal(false);
  showStatusDropdown = signal(false);

  // Mock files data
  allFiles = signal<ProjectFile[]>([
    {
      id: 'file-001',
      name: 'Building A - Ground Floor.ifc',
      type: 'ifc',
      size: 45800000,
      uploadDate: '2025-11-10T14:30:00Z',
      uploadedBy: 'John Smith',
      version: 'v2.4',
      source: 'trimble-connect',
      status: 'active',
    },
    {
      id: 'file-002',
      name: 'HVAC System Layout.trb',
      type: 'trb',
      size: 32400000,
      uploadDate: '2025-11-08T09:15:00Z',
      uploadedBy: 'Sarah Johnson',
      version: 'v1.2',
      source: 'trimble-connect',
      status: 'active',
    },
    {
      id: 'file-003',
      name: 'Electrical Plans.dwg',
      type: 'dwg',
      size: 12300000,
      uploadDate: '2025-11-05T16:45:00Z',
      uploadedBy: 'Mike Wilson',
      source: 'autodesk',
      status: 'active',
    },
    {
      id: 'file-004',
      name: 'Structural Model.rvt',
      type: 'rvt',
      size: 87600000,
      uploadDate: '2025-11-01T11:20:00Z',
      uploadedBy: 'Emily Davis',
      version: 'v3.1',
      source: 'autodesk',
      status: 'active',
    },
    {
      id: 'file-005',
      name: 'MEP Coordination.ifc',
      type: 'ifc',
      size: 54200000,
      uploadDate: '2025-10-28T08:00:00Z',
      uploadedBy: 'John Smith',
      version: 'v2.0',
      source: 'local',
      status: 'active',
    },
    {
      id: 'file-006',
      name: 'Site Plan.pdf',
      type: 'pdf',
      size: 2100000,
      uploadDate: '2025-10-25T13:30:00Z',
      uploadedBy: 'Sarah Johnson',
      source: 'local',
      status: 'archived',
    },
  ]);

  // Filter options
  typeOptions: FilterOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'IFC Models', value: 'ifc' },
    { label: 'TRB Models', value: 'trb' },
    { label: 'Revit Files', value: 'rvt' },
    { label: 'AutoCAD', value: 'dwg' },
    { label: 'PDF Documents', value: 'pdf' },
  ];

  statusOptions: FilterOption[] = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Archived', value: 'archived' },
  ];

  // Mock Corsa Views data
  corsaViews = signal<CorsaView[]>([
    {
      id: 'view-001',
      name: 'MEP Coordination View',
      description: 'Combined view of mechanical, electrical, and plumbing systems',
      modelIds: ['file-001', 'file-002', 'file-003'],
      modelNames: ['Building A - Ground Floor.ifc', 'HVAC System Layout.trb', 'Electrical Plans.dwg'],
      workPackageCount: 12,
      createdDate: '2025-11-08T10:00:00Z',
      createdBy: 'John Smith',
      lastModified: '2025-11-10T15:30:00Z',
    },
    {
      id: 'view-002',
      name: 'Structural Analysis',
      description: 'Full structural model for analysis',
      modelIds: ['file-004'],
      modelNames: ['Structural Model.rvt'],
      workPackageCount: 8,
      createdDate: '2025-11-05T14:20:00Z',
      createdBy: 'Emily Davis',
      lastModified: '2025-11-09T09:45:00Z',
    },
    {
      id: 'view-003',
      name: 'Ground Floor Complete',
      description: 'All models for ground floor coordination',
      modelIds: ['file-001', 'file-005'],
      modelNames: ['Building A - Ground Floor.ifc', 'MEP Coordination.ifc'],
      workPackageCount: 15,
      createdDate: '2025-11-01T11:00:00Z',
      createdBy: 'Sarah Johnson',
      lastModified: '2025-11-11T08:20:00Z',
    },
    {
      id: 'view-004',
      name: 'Full Building Coordination',
      description: 'Complete building view with all systems and floors',
      modelIds: ['file-001', 'file-002', 'file-003', 'file-004', 'file-005'],
      modelNames: [
        'Building A - Ground Floor.ifc',
        'HVAC System Layout.trb',
        'Electrical Plans.dwg',
        'Structural Model.rvt',
        'MEP Coordination.ifc',
      ],
      workPackageCount: 24,
      createdDate: '2025-10-30T09:00:00Z',
      createdBy: 'John Smith',
      lastModified: '2025-11-12T16:45:00Z',
    },
  ]);

  // Computed values
  filteredFiles = computed(() => {
    let files = this.allFiles();

    // Filter by type
    const typeFilter = this.selectedTypeFilter();
    if (typeFilter !== 'all') {
      files = files.filter(f => f.type === typeFilter);
    }

    // Filter by status
    const statusFilter = this.selectedStatusFilter();
    if (statusFilter !== 'all') {
      files = files.filter(f => f.status === statusFilter);
    }

    // Filter by archived status
    if (!this.showArchived()) {
      files = files.filter(f => f.status !== 'archived');
    }

    return files;
  });

  totalModels = computed(() => {
    const proj = this.project();
    return proj ? this.allFiles().length : 0;
  });

  totalWorkPackages = computed(() => {
    const proj = this.project();
    return proj ? 3 : 0; // Mock value
  });

  progressPercentage = computed(() => this.project()?.completion || 0);
  teamMembers = computed(() => this.project()?.teamSize || 0);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataAccessFacade: DataAccessFacade
  ) {
    // Get slug from route IMMEDIATELY in constructor
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.projectSlug.set(slug);
    }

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
        const currentSlug = this.projectSlug();
        if (currentSlug && projects.length > 0) {
          // Find project by matching slug
          const foundProject = projects.find(p => projectNameToSlug(p.name) === currentSlug);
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
    this.dataAccessFacade.getProjects();
  }

  // Navigation
  onBackToProjects(): void {
    this.router.navigate(['/projects']);
  }

  onTabChange(tab: 'corsa-views' | 'models' | 'activity' | 'settings'): void {
    this.activeTab.set(tab);
  }

  // Settings Management  
  onSaveSettings(updatedProject: Partial<Project>): void {
    console.log('Saving project settings:', updatedProject);
    // TODO: Implement settings save via facade
    if (this.project()) {
      this.project.set({ ...this.project()!, ...updatedProject });
    }
  }

  // Filter actions
  toggleTypeDropdown(): void {
    this.showTypeDropdown.update(v => !v);
    if (this.showTypeDropdown()) {
      this.showStatusDropdown.set(false);
    }
  }

  toggleStatusDropdown(): void {
    this.showStatusDropdown.update(v => !v);
    if (this.showStatusDropdown()) {
      this.showTypeDropdown.set(false);
    }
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

  onShowArchivedChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.showArchived.set(checkbox.checked);
  }

  // Corsa View actions
  onCorsaViewClick(view: CorsaView): void {
    console.log('Opening Corsa View:', view);
    // TODO: Open view in 3D viewer with models from this view
  }

  onCreateNewView(): void {
    console.log('Create new Corsa View');
    // TODO: Open create view dialog
  }

  /**
   * Get the models to display in a Corsa View card
   * - If ≤3 models: Show all models
   * - If >3 models: Show first 2 models (leave space for +X card)
   * @param view The Corsa View
   * @returns Array of model names to display
   */
  getVisibleModels(view: CorsaView): string[] {
    // If more than 3 models, only show first 2 (to make room for +X card)
    if (view.modelNames.length > 3) {
      return view.modelNames.slice(0, 2);
    }
    // Otherwise show all models (1-3)
    return view.modelNames;
  }

  /**
   * Get the count of additional models not displayed
   * @param view The Corsa View
   * @returns Number of additional models beyond the first 2
   */
  getAdditionalModelCount(view: CorsaView): number {
    // If more than 3, show count of models beyond first 2
    return Math.max(0, view.modelNames.length - 2);
  }

  /**
   * Check if a Corsa View has more than 3 models (needs +X indicator)
   * @param view The Corsa View
   * @returns True if more than 3 models
   */
  hasMoreModels(view: CorsaView): boolean {
    return view.modelNames.length > 3;
  }

  // File selection actions
  onFileCardClick(file: ProjectFile): void {
    const files = this.allFiles();
    const updatedFiles = files.map(f => 
      f.id === file.id ? { ...f, selected: !f.selected } : f
    );
    this.allFiles.set(updatedFiles);
  }

  selectedFilesCount = computed(() => {
    return this.allFiles().filter(f => f.selected).length;
  });

  onLoadSelectedModels(): void {
    const selected = this.allFiles().filter(f => f.selected);
    console.log('Load selected models:', selected);
    // TODO: Load selected models
  }

  onImportFiles(): void {
    console.log('Import files clicked');
    // TODO: Open file import dialog
  }

  // Utility methods
  formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  getFileTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'ifc': 'IFC',
      'trb': 'TRB',
      'rvt': 'Revit',
      'dwg': 'AutoCAD',
      'pdf': 'PDF',
    };
    return labels[type] || type.toUpperCase();
  }

  getSourceBadge(source: string): { label: string; color: string } {
    const badges: Record<string, { label: string; color: string }> = {
      'trimble-connect': { label: 'Trimble Connect', color: 'primary' },
      'autodesk': { label: 'Autodesk', color: 'tertiary' },
      'local': { label: 'Local Upload', color: 'secondary' },
    };
    return badges[source] || { label: source, color: 'secondary' };
  }
}
