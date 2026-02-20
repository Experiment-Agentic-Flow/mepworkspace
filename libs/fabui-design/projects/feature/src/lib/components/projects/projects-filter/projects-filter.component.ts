import { CommonModule } from '@angular/common';
import { Component, computed, input, output, signal, AfterViewInit } from '@angular/core';
import {
  Project,
  ProjectPriority,
  ProjectStatus,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ModusWcButtonComponent, ModusWcButtonGroupComponent, ModusWcTextInputComponent, ModusWcSelectComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

// Select options interface
interface SelectOption {
  value: string;
  label: string;
}

// Filter state interface
export interface ProjectsFilterState {
  searchTerm: string;
  selectedStatus: string | string[]; // Support both single and multi-select
  selectedPriority: string | string[]; // Support both single and multi-select
  selectedProjectType: string | string[]; // Support both single and multi-select
  selectedDueDate: string | string[]; // Support both single and multi-select
  selectedBuildingType: string | string[]; // Support both single and multi-select
  selectedAssignedShop: string | string[]; // Support both single and multi-select
  selectedCompany: string | string[]; // Support both single and multi-select
  selectedGeneralContractor: string | string[]; // Support both single and multi-select
  selectedProjectManager: string | string[]; // Support both single and multi-select
  selectedShopForeman: string | string[]; // Support both single and multi-select
  selectedSiteSuperintendent: string | string[]; // Support both single and multi-select
  selectedTags: string[];
  hideCompleted: boolean;
  sortBy: string;
}

@Component({
  selector: 'fabui-projects-filter',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcButtonGroupComponent,
    ModusWcTextInputComponent,
    ModusWcSelectComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './projects-filter.component.html',
  styleUrl: './projects-filter.component.scss',
})
export class ProjectsFilterComponent implements AfterViewInit {
  // Inputs from parent
  readonly projects = input.required<Project[]>();
  readonly totalProjects = input.required<number>();
  readonly filteredCount = input.required<number>();
  readonly viewMode = input.required<'grid' | 'list' | 'table'>();
  readonly showViewToggle = input<boolean>(true);
  readonly filterPanelOpenInput = input<boolean>(false); // Input for filter panel open state from parent
  readonly externalActiveFilterCount = input<number>(0); // Input for active filter count from parent
  
  // Outputs to parent
  readonly filterChange = output<ProjectsFilterState>();
  readonly viewModeChange = output<'grid' | 'list' | 'table'>();
  readonly sortChange = output<string>();
  
  // View transitions
  transitionsEnabled = signal(false);
  
  ngAfterViewInit(): void {
    // Enable transitions after initial render to prevent flicker
    // Slightly longer delay to ensure web components are fully initialized
    setTimeout(() => this.transitionsEnabled.set(true), 150);
  }
  
  // Filter state signals
  searchTerm = signal<string>('');
  selectedStatus = signal<string>('all');
  selectedPriority = signal<string>('all');
  selectedProjectType = signal<string>('all');
  selectedBuildingType = signal<string>('all');
  selectedDueDate = signal<string>('all');
  selectedAssignedShop = signal<string>('all');
  selectedCompany = signal<string>('all');
  selectedGeneralContractor = signal<string>('all');
  selectedProjectManager = signal<string>('all');
  selectedShopForeman = signal<string>('all');
  selectedSiteSuperintendent = signal<string>('all');
  selectedTags = signal<string[]>([]);
  hideCompleted = signal(false);
  sortBy = signal<string>('number');
  
  // UI state signals
  showFilterPanel = signal(false);
  
  // Computed filter panel open state (uses input from parent if provided, otherwise local)
  filterPanelOpen = computed(() => this.filterPanelOpenInput());
  
  // Output for filter panel toggle
  readonly filterPanelToggle = output<void>();
  
  // Computed signal for active filter count (uses external count if provided, otherwise local)
  activeFilterCount = computed(() => {
    // If external count is provided, use it
    const external = this.externalActiveFilterCount();
    if (external > 0) return external;
    
    // Otherwise compute from local state
    let count = 0;
    if (this.searchTerm()) count++;
    if (this.selectedStatus() !== 'all') count++;
    if (this.selectedPriority() !== 'all') count++;
    if (this.selectedProjectType() !== 'all') count++;
    if (this.selectedBuildingType() !== 'all') count++;
    if (this.selectedDueDate() !== 'all') count++;
    if (this.selectedAssignedShop() !== 'all') count++;
    if (this.selectedCompany() !== 'all') count++;
    if (this.selectedGeneralContractor() !== 'all') count++;
    if (this.selectedProjectManager() !== 'all') count++;
    if (this.selectedShopForeman() !== 'all') count++;
    if (this.selectedSiteSuperintendent() !== 'all') count++;
    if (this.selectedTags().length > 0) count++;
    if (this.hideCompleted()) count++;
    return count;
  });
  
  // Filter options
  statusOptions: SelectOption[] = [
    { value: 'all', label: 'All Status' },
    { value: ProjectStatus.Planning, label: 'Planning' },
    { value: ProjectStatus.Active, label: 'Active' },
    { value: ProjectStatus.OnHold, label: 'On Hold' },
    { value: ProjectStatus.Completed, label: 'Completed' },
  ];

  priorityOptions: SelectOption[] = [
    { value: 'all', label: 'All Priority' },
    { value: ProjectPriority.Low, label: 'Low' },
    { value: ProjectPriority.Medium, label: 'Medium' },
    { value: ProjectPriority.High, label: 'High' },
    { value: ProjectPriority.Critical, label: 'Critical' },
  ];

  sortOptions: SelectOption[] = [
    { value: 'number', label: 'Project Number' },
    { value: 'name', label: 'Project Name' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'projectType', label: 'Project Type' },
  ];
  
  dueDateOptions: SelectOption[] = [
    { value: 'all', label: 'All Dates' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'this-week', label: 'Due This Week' },
    { value: 'this-month', label: 'Due This Month' },
    { value: 'this-quarter', label: 'Due This Quarter' },
  ];
  
  projectTypeOptions: SelectOption[] = [
    { value: 'all', label: 'All Types' },
    { value: 'pipe', label: 'Pipe' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'fire-protection', label: 'Fire Protection' },
    { value: 'hvac', label: 'HVAC' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'structural', label: 'Structural' },
    { value: 'sheet-metal', label: 'Sheet Metal' },
    { value: 'ductwork', label: 'Ductwork' },
    { value: 'sprinkler', label: 'Sprinkler' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'residential', label: 'Residential' },
    { value: 'infrastructure', label: 'Infrastructure' },
  ];
  
  // Dynamic options - populated from project data
  generalContractorOptions = computed<SelectOption[]>(() => {
    const contractors = new Set<string>();
    this.projects().forEach(p => {
      if (p.generalContractor) contractors.add(p.generalContractor);
    });
    return [
      { value: 'all', label: 'All Contractors' },
      ...Array.from(contractors).sort().map(c => ({ value: c, label: c }))
    ];
  });
  
  projectManagerOptions = computed<SelectOption[]>(() => {
    const managers = new Set<string>();
    this.projects().forEach(p => {
      if (p.projectManager) managers.add(p.projectManager);
    });
    return [
      { value: 'all', label: 'All Project Managers' },
      ...Array.from(managers).sort().map(m => ({ value: m, label: m }))
    ];
  });
  
  shopForemanOptions = computed<SelectOption[]>(() => {
    const foremen = new Set<string>();
    this.projects().forEach(p => {
      if (p.foreman) foremen.add(p.foreman);
    });
    return [
      { value: 'all', label: 'All Shop Foremen' },
      ...Array.from(foremen).sort().map(f => ({ value: f, label: f }))
    ];
  });
  
  siteSuperintendentOptions = computed<SelectOption[]>(() => {
    const superintendents = new Set<string>();
    this.projects().forEach(p => {
      if (p.superintendent) superintendents.add(p.superintendent);
    });
    return [
      { value: 'all', label: 'All Site Superintendents' },
      ...Array.from(superintendents).sort().map(s => ({ value: s, label: s }))
    ];
  });
  
  allTagsOptions = computed<string[]>(() => {
    const tags = new Set<string>();
    this.projects().forEach(p => {
      if (p.tags && Array.isArray(p.tags)) {
        p.tags.forEach(tag => tags.add(tag));
      }
    });
    return Array.from(tags).sort();
  });
  
  
  // Filter panel toggle
  toggleFilterPanel(): void {
    this.showFilterPanel.update((value) => !value);
  }
  
  // Filter button click handler - emits event to parent to open side panel
  onFilterButtonClick(): void {
    this.filterPanelToggle.emit();
  }
  
  // Clear all filters
  clearAllFilters(): void {
    this.searchTerm.set('');
    this.selectedStatus.set('all');
    this.selectedPriority.set('all');
    this.selectedProjectType.set('all');
    this.selectedBuildingType.set('all');
    this.selectedDueDate.set('all');
    this.selectedAssignedShop.set('all');
    this.selectedCompany.set('all');
    this.selectedGeneralContractor.set('all');
    this.selectedProjectManager.set('all');
    this.selectedShopForeman.set('all');
    this.selectedSiteSuperintendent.set('all');
    this.selectedTags.set([]);
    this.hideCompleted.set(false);
    this.emitFilterChange();
  }
  
  // Search input change
  onSearchInputChange(event: any): void {
    // For inputChange event, value is at event.detail.target.value (InputEvent wrapped in CustomEvent)
    const value = event.detail?.target?.value ?? event.detail?.value ?? event.target?.value ?? '';
    const searchTerm = typeof value === 'string' ? value.toLowerCase().trim() : '';
    this.searchTerm.set(searchTerm);
    this.emitFilterChange();
  }
  
  // Filter change handlers for Modus components
  // modus-wc-select emits CustomEvent with detail: { value: string }
  onStatusFilterChange(event: any): void {
    // Extract value from CustomEvent.detail.value
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedStatus.set(value);
    this.emitFilterChange();
  }

  onPriorityFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedPriority.set(value);
    this.emitFilterChange();
  }

  onSortChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.sortBy.set(value);
    this.sortChange.emit(value);
    this.emitFilterChange();
  }

  onProjectTypeFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedProjectType.set(value);
    this.emitFilterChange();
  }

  onDueDateFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedDueDate.set(value);
    this.emitFilterChange();
  }

  onGeneralContractorFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedGeneralContractor.set(value);
    this.emitFilterChange();
  }

  onProjectManagerFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedProjectManager.set(value);
    this.emitFilterChange();
  }

  onShopForemanFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedShopForeman.set(value);
    this.emitFilterChange();
  }

  onSiteSuperintendentFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.selectedSiteSuperintendent.set(value);
    this.emitFilterChange();
  }
  
  // View mode change
  onViewModeChange(mode: 'grid' | 'list' | 'table'): void {
    this.viewModeChange.emit(mode);
  }
  
  // Emit filter state to parent
  private emitFilterChange(): void {
    const filterState: ProjectsFilterState = {
      searchTerm: this.searchTerm(),
      selectedStatus: this.selectedStatus(),
      selectedPriority: this.selectedPriority(),
      selectedProjectType: this.selectedProjectType(),
      selectedBuildingType: this.selectedBuildingType(),
      selectedDueDate: this.selectedDueDate(),
      selectedAssignedShop: this.selectedAssignedShop(),
      selectedCompany: this.selectedCompany(),
      selectedGeneralContractor: this.selectedGeneralContractor(),
      selectedProjectManager: this.selectedProjectManager(),
      selectedShopForeman: this.selectedShopForeman(),
      selectedSiteSuperintendent: this.selectedSiteSuperintendent(),
      selectedTags: this.selectedTags(),
      hideCompleted: this.hideCompleted(),
      sortBy: this.sortBy(),
    };
    this.filterChange.emit(filterState);
  }
}
