import { Component, signal, output, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterPanelComponent, FilterPanelConfig, FilterChangeEvent, FilterSelectAllEvent, ActiveFilterChip } from '@hcworkspace/fabui-design/shared/feature';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterState } from '../../projects-filter/projects-filter.component';

@Component({
  selector: 'fabui-projects-filter-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    FilterPanelComponent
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
  
  // Filter panel configuration - computed from projects and current filter state
  filterConfig = computed<FilterPanelConfig>(() => {
    const projects = this.projects();
    const filterState = this.currentFilterState();
    
    // Build filter sections
    const sections = [];
    
    // Status Filter
    const statusCounts = this.countByField(projects, 'status');
    sections.push({
      id: 'status',
      title: 'Status',
      options: [
        { value: ProjectStatus.Planning, label: 'Planning', count: statusCounts[ProjectStatus.Planning] || 0 },
        { value: ProjectStatus.Active, label: 'Active', count: statusCounts[ProjectStatus.Active] || 0 },
        { value: ProjectStatus.OnHold, label: 'On Hold', count: statusCounts[ProjectStatus.OnHold] || 0 },
        { value: ProjectStatus.Completed, label: 'Completed', count: statusCounts[ProjectStatus.Completed] || 0 },
      ],
      selectedValues: this.filterState()[`status`] || (filterState?.selectedStatus && filterState.selectedStatus !== 'all' ? [filterState.selectedStatus] : []),
      expanded: true
    });
    
    // Priority Filter
    const priorityCounts = this.countByField(projects, 'priority');
    sections.push({
      id: 'priority',
      title: 'Priority',
      options: [
        { value: ProjectPriority.Low, label: 'Low', count: priorityCounts[ProjectPriority.Low] || 0 },
        { value: ProjectPriority.Medium, label: 'Medium', count: priorityCounts[ProjectPriority.Medium] || 0 },
        { value: ProjectPriority.High, label: 'High', count: priorityCounts[ProjectPriority.High] || 0 },
        { value: ProjectPriority.Critical, label: 'Critical', count: priorityCounts[ProjectPriority.Critical] || 0 },
      ],
      selectedValues: this.filterState()[`priority`] || (filterState?.selectedPriority && filterState.selectedPriority !== 'all' ? [filterState.selectedPriority] : []),
      expanded: true
    });
    
    // Project Type Filter
    const projectTypeCounts = this.countByField(projects, 'projectType');
    sections.push({
      id: 'projectType',
      title: 'Project Type',
      options: [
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
      ],
      selectedValues: this.filterState()[`projectType`] || (filterState?.selectedProjectType && filterState.selectedProjectType !== 'all' ? [filterState.selectedProjectType] : []),
      expanded: false
    });
    
    // Due Date Filter
    sections.push({
      id: 'dueDate',
      title: 'Due Date',
      options: [
        { value: 'overdue', label: 'Overdue', count: this.countOverdue(projects) },
        { value: 'this-week', label: 'Due This Week', count: this.countDueThisWeek(projects) },
        { value: 'this-month', label: 'Due This Month', count: this.countDueThisMonth(projects) },
        { value: 'this-quarter', label: 'Due This Quarter', count: this.countDueThisQuarter(projects) },
      ],
      selectedValues: this.filterState()[`dueDate`] || (filterState?.selectedDueDate && filterState.selectedDueDate !== 'all' ? [filterState.selectedDueDate] : []),
      expanded: false
    });
    
    // General Contractor Filter
    const generalContractors = this.getUniqueValues(projects, 'generalContractor');
    if (generalContractors.length > 0) {
      const contractorCounts = this.countByField(projects, 'generalContractor');
      sections.push({
        id: 'generalContractor',
        title: 'General Contractor',
        options: generalContractors.map(c => ({
          value: c,
          label: c,
          count: contractorCounts[c] || 0
        })),
        selectedValues: this.filterState()[`generalContractor`] || (filterState?.selectedGeneralContractor && filterState.selectedGeneralContractor !== 'all' ? [filterState.selectedGeneralContractor] : []),
        expanded: false
      });
    }
    
    // Project Manager Filter
    const projectManagers = this.getUniqueValues(projects, 'projectManager');
    if (projectManagers.length > 0) {
      const managerCounts = this.countByField(projects, 'projectManager');
      sections.push({
        id: 'projectManager',
        title: 'Project Manager',
        options: projectManagers.map(m => ({
          value: m,
          label: m,
          count: managerCounts[m] || 0
        })),
        selectedValues: this.filterState()[`projectManager`] || (filterState?.selectedProjectManager && filterState.selectedProjectManager !== 'all' ? [filterState.selectedProjectManager] : []),
        expanded: false
      });
    }
    
    // Shop Foreman Filter
    const shopForemen = this.getUniqueValues(projects, 'foreman');
    if (shopForemen.length > 0) {
      const foremanCounts = this.countByField(projects, 'foreman');
      sections.push({
        id: 'shopForeman',
        title: 'Shop Foreman',
        options: shopForemen.map(f => ({
          value: f,
          label: f,
          count: foremanCounts[f] || 0
        })),
        selectedValues: this.filterState()[`shopForeman`] || (filterState?.selectedShopForeman && filterState.selectedShopForeman !== 'all' ? [filterState.selectedShopForeman] : []),
        expanded: false
      });
    }
    
    // Site Superintendent Filter
    const siteSuperintendents = this.getUniqueValues(projects, 'superintendent');
    if (siteSuperintendents.length > 0) {
      const superintendentCounts = this.countByField(projects, 'superintendent');
      sections.push({
        id: 'siteSuperintendent',
        title: 'Site Superintendent',
        options: siteSuperintendents.map(s => ({
          value: s,
          label: s,
          count: superintendentCounts[s] || 0
        })),
        selectedValues: this.filterState()[`siteSuperintendent`] || (filterState?.selectedSiteSuperintendent && filterState.selectedSiteSuperintendent !== 'all' ? [filterState.selectedSiteSuperintendent] : []),
        expanded: false
      });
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
        'dueDate': 'tertiary',
        'generalContractor': 'tertiary',
        'projectManager': 'tertiary',
        'shopForeman': 'tertiary',
        'siteSuperintendent': 'tertiary'
      }
    };
  });
  
  // Helper methods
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
    
    const filterState: ProjectsFilterState = {
      searchTerm: this.currentFilterState()?.searchTerm || '',
      selectedStatus: toFilterValue(state['status']),
      selectedPriority: toFilterValue(state['priority']),
      selectedProjectType: toFilterValue(state['projectType']),
      selectedDueDate: toFilterValue(state['dueDate']),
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
}
