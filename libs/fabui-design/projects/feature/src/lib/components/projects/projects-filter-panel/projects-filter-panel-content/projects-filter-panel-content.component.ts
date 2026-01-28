import { Component, signal, output, computed, input, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterPanelConfig, FilterChangeEvent, FilterSelectAllEvent, ActiveFilterChip, ActiveFiltersBarComponent, FilterSectionComponent } from '@hcworkspace/fabui-design/shared/feature';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterState } from '../../projects-filter/projects-filter.component';
import { ModusWcDateComponent, ModusWcCollapseComponent, ModusWcTextInputComponent, ModusWcButtonComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-projects-filter-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcDateComponent,
    ModusWcCollapseComponent,
    ModusWcButtonComponent,
    ActiveFiltersBarComponent,
    FilterSectionComponent,
    ModusWcTextInputComponent,
    ModusWcDateFormatPipe
  ],
  templateUrl: './projects-filter-panel-content.component.html',
  styleUrls: ['./projects-filter-panel-content.component.scss']
})
export class ProjectsFilterPanelContentComponent {
  // Inputs
  readonly projects = input<Project[]>([]);
  readonly currentFilterState = input<ProjectsFilterState>();
  
  // Outputs
  readonly filterChange = output<ProjectsFilterState>();
  readonly closeRequested = output<void>();
  
  // Internal filter state - tracks selected values per section
  private filterState = signal<Record<string, string[]>>({});
  private initialized = false;
  
  // Date range state for Due Date filter
  readonly dueDateFrom = signal<string | null>(null);
  readonly dueDateTo = signal<string | null>(null);
  
  // Date picker format based on browser locale (US uses mm/dd/yyyy, others use dd/mm/yyyy)
  private readonly isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
  readonly datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'mm-dd-yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>(
    this.isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy'
  );
  
  // Main search term
  readonly mainSearchTerm = signal<string>('');
  
  constructor() {
    // Initialize internal state from currentFilterState input
    effect(() => {
      const state = this.currentFilterState();
      if (state && !this.initialized) {
        this.initialized = true;
        const initialState: Record<string, string[]> = {};
        
        // Helper to convert filter value to array
        const toArray = (val: string | string[] | undefined): string[] => {
          if (!val || val === 'all') return [];
          return Array.isArray(val) ? val : [val];
        };
        
        initialState['status'] = toArray(state.selectedStatus);
        initialState['priority'] = toArray(state.selectedPriority);
        initialState['projectType'] = toArray(state.selectedProjectType);
        initialState['buildingType'] = toArray(state.selectedBuildingType);
        initialState['assignedShop'] = toArray(state.selectedAssignedShop);
        initialState['company'] = toArray(state.selectedCompany);
        initialState['generalContractor'] = toArray(state.selectedGeneralContractor);
        initialState['projectManager'] = toArray(state.selectedProjectManager);
        initialState['shopForeman'] = toArray(state.selectedShopForeman);
        initialState['siteSuperintendent'] = toArray(state.selectedSiteSuperintendent);
        
        this.filterState.set(initialState);
        
        // Initialize date range if present (validate dates)
        if (state.selectedDueDate && state.selectedDueDate !== 'all') {
          const dates = Array.isArray(state.selectedDueDate) ? state.selectedDueDate : [state.selectedDueDate];
          if (dates.length >= 1 && dates[0]) {
            const date1 = new Date(dates[0]);
            this.dueDateFrom.set(!isNaN(date1.getTime()) ? dates[0] : null);
          }
          if (dates.length >= 2 && dates[1]) {
            const date2 = new Date(dates[1]);
            this.dueDateTo.set(!isNaN(date2.getTime()) ? dates[1] : null);
          }
        } else {
          // Ensure dates are cleared if no valid date range
          this.dueDateFrom.set(null);
          this.dueDateTo.set(null);
        }
      }
    });
  }
  
  // Filter panel configuration - computed from projects and current filter state
  // Uses cascading filter logic: each filter shows only options available based on other active filters
  filterConfig = computed<FilterPanelConfig>(() => {
    const filterState = this.currentFilterState();
    
    // Build filter sections with cascading logic
    const sections = [];
    
    // Status Filter - uses projects filtered by all OTHER filters
    const statusProjects = this.getProjectsExcludingFilter('status');
    const statusCounts = this.countByField(statusProjects, 'status');
    const statusOptions = [
      { value: ProjectStatus.Planning, label: 'Planning', count: statusCounts[ProjectStatus.Planning] || 0 },
      { value: ProjectStatus.Active, label: 'Active', count: statusCounts[ProjectStatus.Active] || 0 },
      { value: ProjectStatus.OnHold, label: 'On Hold', count: statusCounts[ProjectStatus.OnHold] || 0 },
      { value: ProjectStatus.Completed, label: 'Completed', count: statusCounts[ProjectStatus.Completed] || 0 },
    ].filter(opt => opt.count > 0); // Only show options with matching projects
    
    if (statusOptions.length > 0) {
      sections.push({
        id: 'status',
        title: 'Status',
        options: statusOptions,
        selectedValues: this.filterState()[`status`] || (filterState?.selectedStatus && filterState.selectedStatus !== 'all' ? [filterState.selectedStatus] : []),
        expanded: true  // Status section expanded by default
      });
    }
    
    // Priority Filter - uses projects filtered by all OTHER filters
    const priorityProjects = this.getProjectsExcludingFilter('priority');
    const priorityCounts = this.countByField(priorityProjects, 'priority');
    const priorityOptions = [
      { value: ProjectPriority.Low, label: 'Low', count: priorityCounts[ProjectPriority.Low] || 0 },
      { value: ProjectPriority.Medium, label: 'Medium', count: priorityCounts[ProjectPriority.Medium] || 0 },
      { value: ProjectPriority.High, label: 'High', count: priorityCounts[ProjectPriority.High] || 0 },
      { value: ProjectPriority.Critical, label: 'Critical', count: priorityCounts[ProjectPriority.Critical] || 0 },
    ].filter(opt => opt.count > 0);
    
    if (priorityOptions.length > 0) {
      sections.push({
        id: 'priority',
        title: 'Priority',
        options: priorityOptions,
        selectedValues: this.filterState()[`priority`] || (filterState?.selectedPriority && filterState.selectedPriority !== 'all' ? [filterState.selectedPriority] : []),
        expanded: true  // Priority section expanded by default
      });
    }
    
    // Project Type Filter - uses projects filtered by all OTHER filters
    const projectTypeProjects = this.getProjectsExcludingFilter('projectType');
    const projectTypeCounts = this.countByField(projectTypeProjects, 'projectType');
    const projectTypeOptions = [
      { value: 'pipe', label: 'Pipe', count: projectTypeCounts['pipe'] || 0 },
      { value: 'mechanical', label: 'Mechanical', count: projectTypeCounts['mechanical'] || 0 },
      { value: 'fire-protection', label: 'Fire Protection', count: projectTypeCounts['fire-protection'] || 0 },
      { value: 'hvac', label: 'HVAC', count: projectTypeCounts['hvac'] || 0 },
      { value: 'plumbing', label: 'Plumbing', count: projectTypeCounts['plumbing'] || 0 },
      { value: 'electrical', label: 'Electrical', count: projectTypeCounts['electrical'] || 0 },
      { value: 'structural', label: 'Structural', count: projectTypeCounts['structural'] || 0 },
      { value: 'sheet-metal', label: 'Sheet Metal', count: projectTypeCounts['sheet-metal'] || 0 },
      { value: 'ductwork', label: 'Ductwork', count: projectTypeCounts['ductwork'] || 0 },
      { value: 'sprinkler', label: 'Sprinkler', count: projectTypeCounts['sprinkler'] || 0 },
      { value: 'commercial', label: 'Commercial', count: projectTypeCounts['commercial'] || 0 },
      { value: 'industrial', label: 'Industrial', count: projectTypeCounts['industrial'] || 0 },
      { value: 'residential', label: 'Residential', count: projectTypeCounts['residential'] || 0 },
      { value: 'infrastructure', label: 'Infrastructure', count: projectTypeCounts['infrastructure'] || 0 },
    ].filter(opt => opt.count > 0);
    
    if (projectTypeOptions.length > 0) {
      sections.push({
        id: 'projectType',
        title: 'Project Type',
        options: projectTypeOptions,
        selectedValues: this.filterState()[`projectType`] || (filterState?.selectedProjectType && filterState.selectedProjectType !== 'all' ? [filterState.selectedProjectType] : []),
        expanded: true  // Project Type section expanded by default
      });
    }
    
    // Building Type Filter - uses projects filtered by all OTHER filters
    const buildingTypeProjects = this.getProjectsExcludingFilter('buildingType');
    const buildingTypeCounts = this.countByField(buildingTypeProjects, 'buildingType');
    const buildingTypeOptions = [
      { value: 'Commercial', label: 'Commercial', count: buildingTypeCounts['Commercial'] || 0 },
      { value: 'Industrial', label: 'Industrial', count: buildingTypeCounts['Industrial'] || 0 },
      { value: 'Residential', label: 'Residential', count: buildingTypeCounts['Residential'] || 0 },
      { value: 'Infrastructure', label: 'Infrastructure', count: buildingTypeCounts['Infrastructure'] || 0 },
    ].filter(opt => opt.count > 0);
    
    if (buildingTypeOptions.length > 0) {
      sections.push({
        id: 'buildingType',
        title: 'Building Type',
        options: buildingTypeOptions,
        selectedValues: this.filterState()[`buildingType`] || (filterState?.selectedBuildingType && filterState.selectedBuildingType !== 'all' ? (Array.isArray(filterState.selectedBuildingType) ? filterState.selectedBuildingType : [filterState.selectedBuildingType]) : []),
        expanded: false
      });
    }
    
    // Due Date Filter - removed from sections, handled separately with date inputs
    
    // Assigned Shop Filter - uses projects filtered by all OTHER filters
    const assignedShopProjects = this.getProjectsExcludingFilter('assignedShop');
    const assignedShops = this.getUniqueValues(assignedShopProjects, 'assignedShop');
    if (assignedShops.length > 0) {
      const shopCounts = this.countByField(assignedShopProjects, 'assignedShop');
      const shopOptions = assignedShops.map(s => ({
        value: s,
        label: s,
        count: shopCounts[s] || 0
      })).filter(opt => opt.count > 0);
      
      if (shopOptions.length > 0) {
        sections.push({
          id: 'assignedShop',
          title: 'Assigned Shop',
          options: shopOptions,
          selectedValues: this.filterState()[`assignedShop`] || (filterState?.selectedAssignedShop && filterState.selectedAssignedShop !== 'all' ? (Array.isArray(filterState.selectedAssignedShop) ? filterState.selectedAssignedShop : [filterState.selectedAssignedShop]) : []),
          expanded: false
        });
      }
    }
    
    // Company Filter - uses projects filtered by all OTHER filters
    const companyProjects = this.getProjectsExcludingFilter('company');
    const companies = this.getUniqueValues(companyProjects, 'company');
    if (companies.length > 0) {
      const companyCounts = this.countByField(companyProjects, 'company');
      const companyOptions = companies.map(c => ({
        value: c,
        label: c,
        count: companyCounts[c] || 0
      })).filter(opt => opt.count > 0);
      
      if (companyOptions.length > 0) {
        sections.push({
          id: 'company',
          title: 'Company',
          options: companyOptions,
          selectedValues: this.filterState()[`company`] || (filterState?.selectedCompany && filterState.selectedCompany !== 'all' ? (Array.isArray(filterState.selectedCompany) ? filterState.selectedCompany : [filterState.selectedCompany]) : []),
          expanded: false
        });
      }
    }
    
    // General Contractor Filter - uses projects filtered by all OTHER filters
    const contractorProjects = this.getProjectsExcludingFilter('generalContractor');
    const generalContractors = this.getUniqueValues(contractorProjects, 'generalContractor');
    if (generalContractors.length > 0) {
      const contractorCounts = this.countByField(contractorProjects, 'generalContractor');
      const contractorOptions = generalContractors.map(c => ({
        value: c,
        label: c,
        count: contractorCounts[c] || 0
      })).filter(opt => opt.count > 0);
      
      if (contractorOptions.length > 0) {
        sections.push({
          id: 'generalContractor',
          title: 'General Contractor',
          options: contractorOptions,
          selectedValues: this.filterState()[`generalContractor`] || (filterState?.selectedGeneralContractor && filterState.selectedGeneralContractor !== 'all' ? [filterState.selectedGeneralContractor] : []),
          expanded: false
        });
      }
    }
    
    // Project Manager Filter - uses projects filtered by all OTHER filters
    const managerProjects = this.getProjectsExcludingFilter('projectManager');
    const projectManagers = this.getUniqueValues(managerProjects, 'projectManager');
    if (projectManagers.length > 0) {
      const managerCounts = this.countByField(managerProjects, 'projectManager');
      const managerOptions = projectManagers.map(m => ({
        value: m,
        label: m,
        count: managerCounts[m] || 0
      })).filter(opt => opt.count > 0);
      
      if (managerOptions.length > 0) {
        sections.push({
          id: 'projectManager',
          title: 'Project Manager',
          options: managerOptions,
          selectedValues: this.filterState()[`projectManager`] || (filterState?.selectedProjectManager && filterState.selectedProjectManager !== 'all' ? [filterState.selectedProjectManager] : []),
          expanded: false
        });
      }
    }
    
    // Shop Foreman Filter - uses projects filtered by all OTHER filters
    const foremanProjects = this.getProjectsExcludingFilter('shopForeman');
    const shopForemen = this.getUniqueValues(foremanProjects, 'foreman');
    if (shopForemen.length > 0) {
      const foremanCounts = this.countByField(foremanProjects, 'foreman');
      const foremanOptions = shopForemen.map(f => ({
        value: f,
        label: f,
        count: foremanCounts[f] || 0
      })).filter(opt => opt.count > 0);
      
      if (foremanOptions.length > 0) {
        sections.push({
          id: 'shopForeman',
          title: 'Shop Foreman',
          options: foremanOptions,
          selectedValues: this.filterState()[`shopForeman`] || (filterState?.selectedShopForeman && filterState.selectedShopForeman !== 'all' ? [filterState.selectedShopForeman] : []),
          expanded: false
        });
      }
    }
    
    // Site Superintendent Filter - uses projects filtered by all OTHER filters
    const superintendentProjects = this.getProjectsExcludingFilter('siteSuperintendent');
    const siteSuperintendents = this.getUniqueValues(superintendentProjects, 'superintendent');
    if (siteSuperintendents.length > 0) {
      const superintendentCounts = this.countByField(superintendentProjects, 'superintendent');
      const superintendentOptions = siteSuperintendents.map(s => ({
        value: s,
        label: s,
        count: superintendentCounts[s] || 0
      })).filter(opt => opt.count > 0);
      
      if (superintendentOptions.length > 0) {
        sections.push({
          id: 'siteSuperintendent',
          title: 'Site Superintendent',
          options: superintendentOptions,
          selectedValues: this.filterState()[`siteSuperintendent`] || (filterState?.selectedSiteSuperintendent && filterState.selectedSiteSuperintendent !== 'all' ? [filterState.selectedSiteSuperintendent] : []),
          expanded: false
        });
      }
    }
    
    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: 'Search filters...',
      chipColors: {
        'status': 'primary',
        'priority': 'secondary',
        'projectType': 'tertiary',
        'buildingType': 'tertiary',
        'dueDate': 'tertiary',
        'assignedShop': 'tertiary',
        'company': 'tertiary',
        'generalContractor': 'tertiary',
        'projectManager': 'tertiary',
        'shopForeman': 'tertiary',
        'siteSuperintendent': 'tertiary'
      }
    };
  });
  
  // Helper methods
  
  /**
   * Get projects filtered by all active filters EXCEPT the specified one.
   * This enables cascading filter behavior where each filter shows options
   * based on what's available given all other active filters.
   */
  private getProjectsExcludingFilter(excludeFilter: string): Project[] {
    let projects = this.projects();
    const state = this.filterState();
    
    // Apply status filter (unless excluded)
    if (excludeFilter !== 'status') {
      const statusValues = state['status'] || [];
      if (statusValues.length > 0) {
        projects = projects.filter(p => p.status && statusValues.includes(p.status));
      }
    }
    
    // Apply priority filter (unless excluded)
    if (excludeFilter !== 'priority') {
      const priorityValues = state['priority'] || [];
      if (priorityValues.length > 0) {
        projects = projects.filter(p => p.priority && priorityValues.includes(p.priority));
      }
    }
    
    // Apply projectType filter (unless excluded)
    if (excludeFilter !== 'projectType') {
      const projectTypeValues = state['projectType'] || [];
      if (projectTypeValues.length > 0) {
        projects = projects.filter(p => p.projectType && projectTypeValues.includes(p.projectType));
      }
    }
    
    // Apply buildingType filter (unless excluded)
    if (excludeFilter !== 'buildingType') {
      const buildingTypeValues = state['buildingType'] || [];
      if (buildingTypeValues.length > 0) {
        projects = projects.filter(p => p.buildingType && buildingTypeValues.includes(p.buildingType));
      }
    }
    
    // Apply assignedShop filter (unless excluded)
    if (excludeFilter !== 'assignedShop') {
      const assignedShopValues = state['assignedShop'] || [];
      if (assignedShopValues.length > 0) {
        projects = projects.filter(p => p.assignedShop && assignedShopValues.includes(p.assignedShop));
      }
    }
    
    // Apply company filter (unless excluded)
    if (excludeFilter !== 'company') {
      const companyValues = state['company'] || [];
      if (companyValues.length > 0) {
        projects = projects.filter(p => p.company && companyValues.includes(p.company));
      }
    }
    
    // Apply generalContractor filter (unless excluded)
    if (excludeFilter !== 'generalContractor') {
      const contractorValues = state['generalContractor'] || [];
      if (contractorValues.length > 0) {
        projects = projects.filter(p => p.generalContractor && contractorValues.includes(p.generalContractor));
      }
    }
    
    // Apply projectManager filter (unless excluded)
    if (excludeFilter !== 'projectManager') {
      const managerValues = state['projectManager'] || [];
      if (managerValues.length > 0) {
        projects = projects.filter(p => p.projectManager && managerValues.includes(p.projectManager));
      }
    }
    
    // Apply shopForeman filter (unless excluded)
    if (excludeFilter !== 'shopForeman') {
      const foremanValues = state['shopForeman'] || [];
      if (foremanValues.length > 0) {
        projects = projects.filter(p => p.foreman && foremanValues.includes(p.foreman));
      }
    }
    
    // Apply siteSuperintendent filter (unless excluded)
    if (excludeFilter !== 'siteSuperintendent') {
      const superintendentValues = state['siteSuperintendent'] || [];
      if (superintendentValues.length > 0) {
        projects = projects.filter(p => p.superintendent && superintendentValues.includes(p.superintendent));
      }
    }
    
    return projects;
  }
  
  private countByField(projects: Project[], field: keyof Project): Record<string, number> {
    const counts: Record<string, number> = {};
    projects.forEach(p => {
      const value = p[field];
      if (value) {
        const key = String(value);
        counts[key] = (counts[key] || 0) + 1;
      }
    });
    return counts;
  }
  
  private getUniqueValues(projects: Project[], field: keyof Project): string[] {
    const values = new Set<string>();
    projects.forEach(p => {
      const value = p[field];
      if (value) {
        values.add(String(value));
      }
    });
    return Array.from(values).sort();
  }
  
  private countOverdue(projects: Project[]): number {
    const now = new Date();
    return projects.filter(p => {
      if (!p.estimatedCompletion) return false;
      return new Date(p.estimatedCompletion) < now;
    }).length;
  }
  
  private countDueThisWeek(projects: Project[]): number {
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return projects.filter(p => {
      if (!p.estimatedCompletion) return false;
      const dueDate = new Date(p.estimatedCompletion);
      return dueDate >= now && dueDate <= weekFromNow;
    }).length;
  }
  
  private countDueThisMonth(projects: Project[]): number {
    const now = new Date();
    const monthFromNow = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return projects.filter(p => {
      if (!p.estimatedCompletion) return false;
      const dueDate = new Date(p.estimatedCompletion);
      return dueDate >= now && dueDate <= monthFromNow;
    }).length;
  }
  
  private countDueThisQuarter(projects: Project[]): number {
    const now = new Date();
    const quarterFromNow = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
    return projects.filter(p => {
      if (!p.estimatedCompletion) return false;
      const dueDate = new Date(p.estimatedCompletion);
      return dueDate >= now && dueDate <= quarterFromNow;
    }).length;
  }
  
  // Event handlers
  onFilterChange(event: FilterChangeEvent): void {
    const currentState = this.filterState();
    const sectionValues = currentState[event.sectionId] || [];
    
    if (event.selected) {
      // Add value to array (allow multiple selections)
      if (!sectionValues.includes(event.value)) {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: [...sectionValues, event.value]
        });
      }
    } else {
      // Remove value from array
      this.filterState.set({
        ...currentState,
        [event.sectionId]: sectionValues.filter(v => v !== event.value)
      });
    }
    
    // Emit filter change
    this.emitFilterChange();
  }
  
  onSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find(s => s.id === event.sectionId);
    const currentState = this.filterState();
    
    if (section) {
      if (event.selectAll) {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: section.options.map(opt => opt.value)
        });
      } else {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: []
        });
      }
      
      // Emit filter change
      this.emitFilterChange();
    }
  }
  
  onChipRemoved(chip: ActiveFilterChip): void {
    this.onFilterChange({
      sectionId: chip.sectionId,
      value: chip.value,
      selected: false
    });
  }
  
  onClearAll(): void {
    this.filterState.set({});
    this.dueDateFrom.set(null);
    this.dueDateTo.set(null);
    this.emitFilterChange();
  }
  
  // Emit filter state to parent
  private emitFilterChange(): void {
    const state = this.filterState();
    
    // Helper function to convert array to single value or 'all'
    const toFilterValue = (values: string[] | undefined): string | string[] => {
      if (!values || values.length === 0) return 'all';
      return values; // Return the full array for multi-select support
    };
    
    // Handle date range - convert to array format for compatibility
    const fromDate = this.dueDateFrom();
    const toDate = this.dueDateTo();
    let selectedDueDate: string | string[] = 'all';
    if (fromDate || toDate) {
      selectedDueDate = [fromDate || '', toDate || ''].filter(d => d).length > 0 
        ? [fromDate || '', toDate || ''].filter(d => d) 
        : 'all';
    }
    
    const filterState: ProjectsFilterState = {
      searchTerm: this.currentFilterState()?.searchTerm || '',
      selectedStatus: toFilterValue(state['status']),
      selectedPriority: toFilterValue(state['priority']),
      selectedProjectType: toFilterValue(state['projectType']),
      selectedBuildingType: toFilterValue(state['buildingType']),
      selectedDueDate: selectedDueDate,
      selectedAssignedShop: toFilterValue(state['assignedShop']),
      selectedCompany: toFilterValue(state['company']),
      selectedGeneralContractor: toFilterValue(state['generalContractor']),
      selectedProjectManager: toFilterValue(state['projectManager']),
      selectedShopForeman: toFilterValue(state['shopForeman']),
      selectedSiteSuperintendent: toFilterValue(state['siteSuperintendent']),
      selectedTags: this.currentFilterState()?.selectedTags || [],
      hideCompleted: this.currentFilterState()?.hideCompleted || false,
      sortBy: this.currentFilterState()?.sortBy || 'number',
    };
    this.filterChange.emit(filterState);
  }
  
  // Inject the date format pipe for converting picker format to ISO
  private modusWcDateFormatPipe = new ModusWcDateFormatPipe();
  
  // Date range change handlers
  onDueDateFromChange(event: any): void {
    // modus-wc-date inputChange event: value can be in event.target.value or event.detail
    const value = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? null;
    
    if (value && typeof value === 'string' && value.trim()) {
      // Convert from picker format to ISO using the pipe
      const isoValue = this.modusWcDateFormatPipe.transform(value, this.datePickerFormat(), 'iso8601');
      if (isoValue) {
        // Store as ISO format (full ISO string from pipe)
        this.dueDateFrom.set(isoValue);
      } else {
        this.dueDateFrom.set(null);
      }
    } else {
      this.dueDateFrom.set(null);
    }
    this.emitFilterChange();
  }
  
  onDueDateToChange(event: any): void {
    // modus-wc-date inputChange event: value can be in event.target.value or event.detail
    const value = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? null;
    
    if (value && typeof value === 'string' && value.trim()) {
      // Convert from picker format to ISO using the pipe
      const isoValue = this.modusWcDateFormatPipe.transform(value, this.datePickerFormat(), 'iso8601');
      if (isoValue) {
        // Store as ISO format (full ISO string from pipe)
        this.dueDateTo.set(isoValue);
      } else {
        this.dueDateTo.set(null);
      }
    } else {
      this.dueDateTo.set(null);
    }
    this.emitFilterChange();
  }
  
  // Clear Due Date range
  onClearDueDate(): void {
    this.dueDateFrom.set(null);
    this.dueDateTo.set(null);
    this.emitFilterChange();
  }
  
  // Computed: Check if date range filter is active (only valid dates)
  readonly hasDateRangeFilter = computed(() => {
    const fromDate = this.dueDateFrom();
    const toDate = this.dueDateTo();
    
    // Check if dates exist and are valid
    const fromValid = fromDate && !isNaN(new Date(fromDate).getTime());
    const toValid = toDate && !isNaN(new Date(toDate).getTime());
    
    return !!(fromValid || toValid);
  });
  
  // Computed: Date range validation error
  readonly dateRangeError = computed(() => {
    const from = this.dueDateFrom();
    const to = this.dueDateTo();
    
    // Only validate if both dates are present
    if (!from || !to) return null;
    
    const fromDate = new Date(from);
    const toDate = new Date(to);
    
    // Check if both dates are valid
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      return null;
    }
    
    // Check if from date is after to date
    if (fromDate > toDate) {
      return 'From date cannot be after To date';
    }
    
    return null;
  });
  
  // Computed: Visible sections based on search (including Due Date)
  readonly visibleSections = computed(() => {
    const config = this.filterConfig();
    const search = this.mainSearchTerm().toLowerCase().trim();
    
    if (!search || !config.showMainSearch) {
      return config.sections.map(s => ({ ...s, visible: s.visible !== false }));
    }
    
    return config.sections.map(section => {
      const titleMatch = section.title.toLowerCase().includes(search);
      const optionMatch = section.options.some(opt => 
        opt.label.toLowerCase().includes(search) ||
        opt.value.toLowerCase().includes(search)
      );
      
      return {
        ...section,
        visible: (section.visible !== false) && (titleMatch || optionMatch)
      };
    });
  });
  
  // Computed: Should show Due Date section based on search
  readonly showDueDateSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'due date'.includes(search) || 'date'.includes(search);
  });
  
  // Computed: Status section (respects search filter)
  readonly statusSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'status');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Priority section (respects search filter)
  readonly prioritySection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'priority');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Other sections (excluding status and priority)
  readonly otherSections = computed(() => {
    return this.visibleSections().filter(s => s.id !== 'status' && s.id !== 'priority');
  });
  
  // Computed: All active chips including date range
  readonly allActiveChips = computed<ActiveFilterChip[]>(() => {
    const config = this.filterConfig();
    const chips: ActiveFilterChip[] = [];
    
    // Add chips from filter panel sections
    config.sections.forEach(section => {
      section.selectedValues.forEach(value => {
        if (section.unassignedValue && value === section.unassignedValue) {
          return;
        }
        
        const option = section.options.find(opt => opt.value === value);
        const displayLabel = option?.label || value;
        const formatter = config.labelFormatters?.[section.id];
        const finalLabel = formatter ? formatter(displayLabel) : displayLabel;
        
        chips.push({
          id: `${section.id}-${value}`,
          sectionId: section.id,
          value: value,
          displayLabel: finalLabel,
          color: config.chipColors?.[section.id] || 'tertiary'
        });
      });
    });
    
    // Add date range chips (only if dates are valid)
    const fromDate = this.dueDateFrom();
    const toDate = this.dueDateTo();
    
    if (fromDate) {
      const fromDateObj = new Date(fromDate);
      // Only create chip if date is valid
      if (!isNaN(fromDateObj.getTime())) {
        const formattedFrom = fromDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        chips.push({
          id: 'dueDate-from',
          sectionId: 'dueDate',
          value: 'from',
          displayLabel: `From: ${formattedFrom}`,
          color: config.chipColors?.['dueDate'] || 'tertiary'
        });
      }
    }
    
    if (toDate) {
      const toDateObj = new Date(toDate);
      // Only create chip if date is valid
      if (!isNaN(toDateObj.getTime())) {
        const formattedTo = toDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        chips.push({
          id: 'dueDate-to',
          sectionId: 'dueDate',
          value: 'to',
          displayLabel: `To: ${formattedTo}`,
          color: config.chipColors?.['dueDate'] || 'tertiary'
        });
      }
    }
    
    return chips;
  });
  
  // Handle chip removal (including date range chips)
  onChipRemovedCustom(chip: ActiveFilterChip): void {
    if (chip.sectionId === 'dueDate') {
      // Handle date range chip removal
      if (chip.value === 'from') {
        this.dueDateFrom.set(null);
      } else if (chip.value === 'to') {
        this.dueDateTo.set(null);
      }
      this.emitFilterChange();
    } else {
      // Delegate to regular chip removal handler
      this.onChipRemoved(chip);
    }
  }
  
  // Handle clear all (including date range)
  onClearAllCustom(): void {
    this.onClearAll();
  }
}
