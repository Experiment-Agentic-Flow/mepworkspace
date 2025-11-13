import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, signal, ElementRef, ViewChild, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DataAccessFacade, Project, ProjectPriority, ProjectStatus, projectNameToSlug } from '@hcworkspace/fabui/learning/data-access';
import { 
  ModusWcButton, 
  ModusWcBadge,
  ModusWcProgress,
  ModusWcLoader,
  ModusWcAlert,
  ModusWcTextInput,
  ModusWcTextarea,
  ModusWcSelect,
  ModusWcCheckbox,
  ModusWcRadio,
  ModusWcDate,
  ModusWcNumberInput
} from '@trimble-oss/moduswebcomponents-angular';

// Select options interfaces
interface SelectOption {
  value: string;
  label: string;
}
import { ModalComponent } from '../shared/modal/modal.component';
// import { TrimbleConnectBrowserComponent } from './trimble-connect-browser.component';

@Component({
  selector: 'fabui-projects',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModalComponent,
    // TrimbleConnectBrowserComponent, // TODO: Re-enable when TrimbleConnectService is available
    ModusWcButton, 
    ModusWcBadge,
    ModusWcProgress,
    ModusWcLoader,
    ModusWcAlert,
    ModusWcTextInput,
    ModusWcTextarea,
    ModusWcSelect,
    ModusWcCheckbox,
    ModusWcRadio,
    ModusWcDate,
    ModusWcNumberInput
  ],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  
  // Feature Flags - Epic FAB-6
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa Feature Flags: Granular control for each UI enhancement
   * Engineering can implement and remove flags incrementally as features complete
   */
  showStatsCards = this.featureFlagsApi.getFlagStatus('Corsa_Projects_StatsCards');
  showFiltersToolbar = this.featureFlagsApi.getFlagStatus('Corsa_Projects_FiltersToolbar');
  showViewToggle = this.featureFlagsApi.getFlagStatus('Corsa_Projects_ViewToggle');
  showAdvancedModal = this.featureFlagsApi.getFlagStatus('Corsa_Projects_AdvancedModal');
  showEnhancedCards = this.featureFlagsApi.getFlagStatus('Corsa_Projects_EnhancedCards');

  projects = signal<Project[]>([]);
  filteredProjects = signal<Project[]>([]);
  loading = signal(false);
  selectedStatus = signal<string>('all');
  selectedPriority = signal<string>('all');
  sortBy = signal<string>('name');
  searchTerm = signal<string>('');
  viewMode = signal<'grid' | 'list'>('grid');
  showArchived = signal(false);
  
  // Dropdown visibility signals for custom dropdowns
  showStatusDropdown = signal(false);
  showPriorityDropdown = signal(false);
  showSortDropdown = signal(false);

  // Location options for dropdown
  locationOptions = [
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia', label: 'Asia' },
    { value: 'australia', label: 'Australia' }
  ];

  @ViewChild('filterToolbar', { read: ElementRef }) filterToolbar?: ElementRef;

  // Create project modal state
  showCreateModal = signal(false);
  activeTab = signal<'quick' | 'advanced'>('quick');
  openAccordions = signal<Set<string>>(new Set(['project-identification'])); // First section open by default
  
  newProject = signal<Partial<Project>>({
    name: '',
    location: '',
    locationRegion: '',
    description: '',
    status: ProjectStatus.Planning,
    priority: ProjectPriority.Medium,
    materialType: 'mixed' as const,
    teamSize: 1,
    budget: 0,
    spent: 0,
    completion: 0,
    startDate: new Date().toISOString(),
    estimatedCompletion: '',
    company: '',
    shippingCountry: 'Canada',
    additionalCountry: 'Canada',
    projectSightMode: 'create',
    trimbleConnectMode: 'create',
    autoSyncAccess: true,
  });

  // Computed signal for project number - automatically updates when prefix/sequence/suffix change
  projectNumber = computed(() => {
    const project = this.newProject();
    const parts = [
      project.prefix || '',
      project.sequence || '',
      project.suffix || ''
    ].filter(part => part.trim() !== '');
    
    return parts.length > 0 ? parts.join('-') : '';
  });

  // Expose enums to template
  ProjectStatus = ProjectStatus;
  ProjectPriority = ProjectPriority;

  // Select options for dropdowns
  shopOptions: SelectOption[] = [
    { value: '', label: 'No shop assigned' },
    { value: 'shop-1', label: 'Shop 1' },
    { value: 'shop-2', label: 'Shop 2' },
    { value: 'shop-3', label: 'Shop 3' }
  ];

  statusOptions: SelectOption[] = [
    { value: 'all', label: 'All Status' },
    { value: ProjectStatus.Planning, label: 'Planning' },
    { value: ProjectStatus.Active, label: 'Active' },
    { value: ProjectStatus.OnHold, label: 'On Hold' },
    { value: ProjectStatus.Completed, label: 'Completed' }
  ];

  priorityOptions: SelectOption[] = [
    { value: 'all', label: 'All Priority' },
    { value: ProjectPriority.Low, label: 'Low' },
    { value: ProjectPriority.Medium, label: 'Medium' },
    { value: ProjectPriority.High, label: 'High' },
    { value: ProjectPriority.Critical, label: 'Critical' }
  ];

  sortOptions: SelectOption[] = [
    { value: 'name', label: 'Name' },
    { value: 'completion', label: 'Completion' },
    { value: 'dueDate', label: 'Due Date' }
  ];

  buildingTypeOptions: SelectOption[] = [
    { value: '', label: 'Select type' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'residential', label: 'Residential' },
    { value: 'infrastructure', label: 'Infrastructure' }
  ];

  materialOptions: SelectOption[] = [
    { value: '', label: 'Select material' },
    { value: 'steel', label: 'Steel' },
    { value: 'concrete', label: 'Concrete' },
    { value: 'aluminum', label: 'Aluminum' },
    { value: 'composite', label: 'Composite' }
  ];

  materialTypeOptions: SelectOption[] = [
    { value: 'steel', label: 'Steel' },
    { value: 'piping', label: 'Piping' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'mixed', label: 'Mixed' }
  ];

  countryOptions: SelectOption[] = [
    { value: 'Canada', label: 'Canada' },
    { value: 'USA', label: 'United States' },
    { value: 'Mexico', label: 'Mexico' }
  ];

  contractTypeOptions: SelectOption[] = [
    { value: '', label: 'Select type' },
    { value: 'fixed-price', label: 'Fixed Price' },
    { value: 'time-material', label: 'Time & Material' },
    { value: 'cost-plus', label: 'Cost Plus' }
  ];

  // Computed properties for counts
  get totalProjects(): number {
    return this.projects().length;
  }

  get filteredCount(): number {
    return this.filteredProjects().length;
  }

  // Stats computed properties
  get activeProjectsCount(): number {
    return this.projects().filter(p => p.status === ProjectStatus.Active).length;
  }

  get averageCompletion(): number {
    const projects = this.projects();
    if (projects.length === 0) return 0;
    const total = projects.reduce((sum, p) => sum + p.completion, 0);
    return Math.round(total / projects.length);
  }

  constructor(
    private dataAccessFacade: DataAccessFacade,
    private router: Router
  ) {
    console.log('[ProjectsComponent] constructor called');
    // Subscribe to projects from the store
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects: Project[]) => {
      console.log('[ProjectsComponent] Received projects from store:', projects.length, 'projects');
      this.projects.set(projects);
      this.filteredProjects.set(projects);
    });

    // Subscribe to loading state
    this.dataAccessFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading: boolean) => {
      console.log('[ProjectsComponent] Loading state changed:', loading);
      this.loading.set(loading);
    });
  }

  ngOnInit(): void {
    console.log('[ProjectsComponent] ngOnInit called');
    console.log('[ProjectsComponent] Modus components imported:', {
      Badge: ModusWcBadge,
      Progress: ModusWcProgress
    });
    
    // Check if web components are defined
    console.log('[ProjectsComponent] Web components defined:', {
      'modus-wc-badge': customElements.get('modus-wc-badge'),
      'modus-wc-progress': customElements.get('modus-wc-progress')
    });
    
    this.loadProjects();
  }

  private loadProjects(): void {
    console.log('[ProjectsComponent] loadProjects called, dispatching action');
    this.dataAccessFacade.getProjects(true);
  }

  // Dropdown toggle methods
  toggleStatusDropdown(): void {
    this.showStatusDropdown.update(value => !value);
    this.showPriorityDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  togglePriorityDropdown(): void {
    this.showPriorityDropdown.update(value => !value);
    this.showStatusDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  toggleSortDropdown(): void {
    this.showSortDropdown.update(value => !value);
    this.showStatusDropdown.set(false);
    this.showPriorityDropdown.set(false);
  }

  // Select value methods (single-select, closes dropdown)
  selectStatus(value: string): void {
    this.selectedStatus.set(value);
    this.showStatusDropdown.set(false);
    this.applyFilters();
  }

  selectPriority(value: string): void {
    this.selectedPriority.set(value);
    this.showPriorityDropdown.set(false);
    this.applyFilters();
  }

  selectSort(value: string): void {
    this.sortBy.set(value);
    this.showSortDropdown.set(false);
    this.applyFilters();
  }

  // Get label for dropdowns (no parameters - for dropdown trigger display)
  getDropdownStatusLabel(): string {
    const option = this.statusOptions.find(opt => opt.value === this.selectedStatus());
    return option?.label || 'All Status';
  }

  getDropdownPriorityLabel(): string {
    const option = this.priorityOptions.find(opt => opt.value === this.selectedPriority());
    return option?.label || 'All Priority';
  }

  getDropdownSortLabel(): string {
    const option = this.sortOptions.find(opt => opt.value === this.sortBy());
    return option?.label || 'Name';
  }

  // Close all dropdowns
  closeAllDropdowns(): void {
    this.showStatusDropdown.set(false);
    this.showPriorityDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  // Handle mouse leave on filter toolbar
  onFilterToolbarMouseLeave(): void {
    this.closeAllDropdowns();
  }

  // Handle clicks outside dropdowns
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.filterToolbar?.nativeElement.contains(event.target as Node)) {
      this.closeAllDropdowns();
    }
  }

  // Legacy methods for compatibility (if needed)
  onStatusFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedStatus.set(value);
    this.applyFilters();
  }

  onPriorityFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedPriority.set(value);
    this.applyFilters();
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.sortBy.set(value);
    this.applyFilters();
  }

  onSearchChange(event: Event): void {
    const customEvent = event as CustomEvent;
    const searchTerm = customEvent.detail?.toLowerCase() || '';
    this.searchTerm.set(searchTerm);
    this.applyFilters();
  }

  onViewModeChange(mode: 'grid' | 'list'): void {
    this.viewMode.set(mode);
  }

  onShowArchivedChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.showArchived.set(checked);
    this.applyFilters();
  }

  // Toggle methods removed - using native select elements now

  private applyFilters(): void {
    let filtered = this.projects();
    
    // Apply status filter
    const status = this.selectedStatus();
    if (status !== 'all') {
      filtered = filtered.filter((p) => p.status === status);
    }

    // Apply priority filter
    const priority = this.selectedPriority();
    if (priority !== 'all') {
      filtered = filtered.filter((p) => p.priority === priority);
    }

    // Apply search filter
    const search = this.searchTerm();
    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.location.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search)
      );
    }

    // Apply sorting
    const sort = this.sortBy();
    filtered = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'completion':
          return b.completion - a.completion;
        case 'dueDate':
          if (!a.estimatedCompletion || !b.estimatedCompletion) return 0;
          return new Date(a.estimatedCompletion).getTime() - new Date(b.estimatedCompletion).getTime();
        default:
          return 0;
      }
    });

    this.filteredProjects.set(filtered);
  }

  getStatusBadgeColor(status: ProjectStatus): string {
    if (!status) return 'secondary';
    
    switch (status) {
      case ProjectStatus.Active:
        return 'success';
      case ProjectStatus.Completed:
        return 'primary';
      case ProjectStatus.OnHold:
        return 'warning';
      case ProjectStatus.Planning:
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  getPriorityBadgeColor(priority: ProjectPriority): string {
    if (!priority) return 'secondary';
    
    switch (priority) {
      case ProjectPriority.Critical:
        return 'danger';
      case ProjectPriority.High:
        return 'warning';
      case ProjectPriority.Medium:
        return 'secondary';
      case ProjectPriority.Low:
        return 'tertiary';
      default:
        return 'secondary';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateStr));
  }

  getStatusLabel(status: string | ProjectStatus): string {
    if (status === 'all') return 'All Status';
    if (!status) return 'Unknown';
    
    switch (status) {
      case ProjectStatus.Active:
        return 'Active';
      case ProjectStatus.Completed:
        return 'Completed';
      case ProjectStatus.OnHold:
        return 'On Hold';
      case ProjectStatus.Planning:
        return 'Planning';
      default:
        return status || 'Unknown';
    }
  }

  getPriorityLabel(priority: string | ProjectPriority): string {
    if (priority === 'all') return 'All Priority';
    switch (priority) {
      case ProjectPriority.Critical:
        return 'Critical';
      case ProjectPriority.High:
        return 'High';
      case ProjectPriority.Medium:
        return 'Medium';
      case ProjectPriority.Low:
        return 'Low';
      default:
        return priority;
    }
  }

  getProjectThumbnail(project: Project): string {
    // Return a placeholder gradient if no photo is available
    return `linear-gradient(135deg, ${project.color || '#0e416c'} 0%, ${this.darkenColor(project.color || '#0e416c')} 100%)`;
  }

  getProjectAddress(project: Project): string {
    // Build full address from shipping fields
    const parts: string[] = [];
    
    if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
    if (project.shippingCity) parts.push(project.shippingCity);
    if (project.shippingProvinceState) parts.push(project.shippingProvinceState);
    if (project.shippingPostalCode) parts.push(project.shippingPostalCode);
    if (project.shippingCountry) parts.push(project.shippingCountry);
    
    // If we have address fields, return formatted address
    if (parts.length > 0) {
      return parts.join(', ');
    }
    
    // Fallback to location field if no address fields
    return project.location || 'No location specified';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    console.warn('Failed to load project image:', img.src);
    // Hide the broken image
    img.style.display = 'none';
  }

  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    console.log('Successfully loaded project image:', img.src);
  }

  private darkenColor(color: string): string {
    // Simple color darkening - convert hex to rgb and darken
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 40);
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 40);
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 40);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // Modal handlers
  openCreateModal(): void {
    this.showCreateModal.set(true);
    this.activeTab.set('quick'); // Reset to quick tab
    this.openAccordions.set(new Set(['project-identification'])); // Reset accordions
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    // Reset form
    this.newProject.set({
      name: '',
      location: '',
      description: '',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      materialType: 'mixed',
      teamSize: 1,
      budget: 0,
      spent: 0,
      completion: 0,
      startDate: new Date().toISOString(),
      estimatedCompletion: '',
      company: '',
      shippingCountry: 'Canada',
      additionalCountry: 'Canada',
      projectSightMode: 'create',
      trimbleConnectMode: 'create',
      autoSyncAccess: true,
    });
  }

  // Tab handlers
  switchTab(tab: 'quick' | 'advanced'): void {
    this.activeTab.set(tab);
  }

  // Accordion handlers
  toggleAccordion(sectionId: string): void {
    const current = this.openAccordions();
    const newSet = new Set(current);
    if (newSet.has(sectionId)) {
      newSet.delete(sectionId);
    } else {
      newSet.add(sectionId);
    }
    this.openAccordions.set(newSet);
  }

  isAccordionOpen(sectionId: string): boolean {
    return this.openAccordions().has(sectionId);
  }

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean): void {
    const current = this.newProject();
    const updated = {
      ...current,
      [field]: value,
    };
    
    this.newProject.set(updated);
  }

  // Event handlers for form inputs
  onInputChange(field: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.updateProjectField(field, value);
  }

  // Modus component event handlers
  onModusInputChange(field: string, event: CustomEvent): void {
    console.log('onModusInputChange called:', { field, event, detail: event.detail });
    // For modus-wc-text-input, the value is on event.target.value, not event.detail
    const value = (event.target as any).value || event.detail;
    console.log('Extracted value:', value);
    this.updateProjectField(field, value);
    console.log('After update, newProject:', this.newProject());
  }

  onModusSelectChange(field: string, event: CustomEvent): void {
    const value = event.detail;
    this.updateProjectField(field, value);
  }

  onModusNumberChange(field: string, event: CustomEvent): void {
    const value = Number(event.detail);
    this.updateProjectField(field, value);
  }

  onModusCheckboxChange(field: string, event: CustomEvent): void {
    const checked = event.detail;
    this.updateProjectField(field, checked);
  }

  onModusDateChange(field: string, event: CustomEvent): void {
    const value = event.detail;
    this.updateProjectField(field, value);
  }

  onSelectChange(field: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.updateProjectField(field, value);
  }

  onNumberChange(field: string, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.updateProjectField(field, value);
  }

  onCheckboxChange(field: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.updateProjectField(field, checked);
  }

  // Generate project number from prefix-sequence-suffix
  getProjectNumber(): string {
    const project = this.newProject();
    const parts = [
      project.prefix || '',
      project.sequence || '',
      project.suffix || ''
    ].filter(part => part.trim() !== '');
    
    return parts.length > 0 ? parts.join('-') : '';
  }

  // Form validation
  isFormValid(): boolean {
    const project = this.newProject();
    return !!(
      project.name &&
      project.name.trim().length > 0 &&
      project.location &&
      project.location.trim().length > 0 &&
      project.description &&
      project.description.trim().length > 0 &&
      project.teamSize &&
      project.teamSize > 0 &&
      project.estimatedCompletion
    );
  }

  // Create project
  createProject(): void {
    if (!this.isFormValid()) {
      return;
    }

    const project = this.newProject();
    const newProjectData: Project = {
      id: `PROJ-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      name: project.name!,
      location: project.location!,
      description: project.description!,
      status: project.status!,
      priority: project.priority!,
      materialType: project.materialType!,
      teamSize: project.teamSize!,
      budget: project.budget!,
      spent: project.spent || 0,
      completion: project.completion || 0,
      startDate: project.startDate || new Date().toISOString(),
      estimatedCompletion: project.estimatedCompletion!,
    };

    // Add to projects list
    const currentProjects = this.projects();
    this.projects.set([...currentProjects, newProjectData]);
    this.applyFilters();

    // Close modal
    this.closeCreateModal();
  }

  // Navigate to project details
  onProjectClick(project: Project): void {
    const slug = projectNameToSlug(project.name);
    this.router.navigate(['/projects', slug]);
  }

  /**
   * Get badge color based on project status
   * Used in simple fallback card when Corsa_Projects_EnhancedCards is disabled
   */
  getStatusColor(status: string): 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' {
    switch (status.toLowerCase()) {
      case 'active':
      case 'in progress':
        return 'primary';
      case 'planning':
        return 'secondary';
      case 'completed':
        return 'success';
      case 'on hold':
        return 'warning';
      case 'delayed':
      case 'at risk':
        return 'danger';
      default:
        return 'tertiary';
    }
  }
}

