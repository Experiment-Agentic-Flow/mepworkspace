import { ChangeDetectionStrategy, Component, signal, output, computed, input, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  DateFilterChangeEvent,
  ActiveFilterChip,
} from '@hcworkspace/fabui-design/shared/feature';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterState } from '../../projects-filter/projects-filter.component';

/**
 * Maps filter section IDs to Project field names for cascading filter logic.
 * Entries where the section ID differs from the field name (e.g. shopForeman -> foreman)
 * are the reason this map exists rather than using section IDs directly.
 */
const FILTER_FIELD_MAP: Record<string, keyof Project> = {
  status: 'status',
  priority: 'priority',
  projectType: 'projectType',
  buildingType: 'buildingType',
  assignedShop: 'assignedShop',
  company: 'company',
  generalContractor: 'generalContractor',
  projectManager: 'projectManager',
  shopForeman: 'foreman',
  siteSuperintendent: 'superintendent',
};

/**
 * Maps filter section IDs to ProjectsFilterState property names.
 * Used to convert between the generic filter state (Record<string, string[]>)
 * and the domain-specific ProjectsFilterState interface.
 */
const STATE_FIELD_MAP: Record<string, keyof ProjectsFilterState> = {
  status: 'selectedStatus',
  priority: 'selectedPriority',
  projectType: 'selectedProjectType',
  buildingType: 'selectedBuildingType',
  assignedShop: 'selectedAssignedShop',
  company: 'selectedCompany',
  generalContractor: 'selectedGeneralContractor',
  projectManager: 'selectedProjectManager',
  shopForeman: 'selectedShopForeman',
  siteSuperintendent: 'selectedSiteSuperintendent',
  tags: 'selectedTags',
};

interface SectionDef {
  id: string;
  title: string;
  options: { value: string; label: string }[];
}

const STATIC_SECTIONS: SectionDef[] = [
  {
    id: 'status',
    title: 'Status',
    options: [
      { value: ProjectStatus.Planning, label: 'Planning' },
      { value: ProjectStatus.Active, label: 'Active' },
      { value: ProjectStatus.OnHold, label: 'On Hold' },
      { value: ProjectStatus.Completed, label: 'Completed' },
    ],
  },
  {
    id: 'priority',
    title: 'Priority',
    options: [
      { value: ProjectPriority.Low, label: 'Low' },
      { value: ProjectPriority.Medium, label: 'Medium' },
      { value: ProjectPriority.High, label: 'High' },
      { value: ProjectPriority.Critical, label: 'Critical' },
    ],
  },
  {
    id: 'projectType',
    title: 'Project Type',
    options: [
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
    ],
  },
  {
    id: 'buildingType',
    title: 'Building Type',
    options: [
      { value: 'Commercial', label: 'Commercial' },
      { value: 'Industrial', label: 'Industrial' },
      { value: 'Residential', label: 'Residential' },
      { value: 'Infrastructure', label: 'Infrastructure' },
    ],
  },
];

const DYNAMIC_SECTIONS: { id: string; title: string; field: keyof Project }[] = [
  { id: 'assignedShop', title: 'Assigned Shop', field: 'assignedShop' },
  { id: 'company', title: 'Company', field: 'company' },
  { id: 'generalContractor', title: 'General Contractor', field: 'generalContractor' },
  { id: 'projectManager', title: 'Project Manager', field: 'projectManager' },
  { id: 'shopForeman', title: 'Shop Foreman', field: 'foreman' },
  { id: 'siteSuperintendent', title: 'Site Superintendent', field: 'superintendent' },
];

@Component({
  selector: 'fabui-projects-filter-panel-content',
  standalone: true,
  imports: [CommonModule, FilterPanelComponent],
  templateUrl: './projects-filter-panel-content.component.html',
  styleUrls: ['./projects-filter-panel-content.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsFilterPanelContentComponent {
  readonly projects = input<Project[]>([]);
  readonly currentFilterState = input<ProjectsFilterState>();

  readonly filterChange = output<ProjectsFilterState>();
  readonly closeRequested = output<void>();

  private filterState = signal<Record<string, string[]>>({});
  private initialized = false;

  readonly dueDateFrom = signal<string | null>(null);
  readonly dueDateTo = signal<string | null>(null);

  constructor() {
    effect(() => {
      const state = this.currentFilterState();
      if (state && !this.initialized) {
        this.initialized = true;
        const initial: Record<string, string[]> = {};

        const toArray = (val: string | string[] | undefined): string[] => {
          if (!val || val === 'all') return [];
          return Array.isArray(val) ? val : [val];
        };

        for (const [sectionId, stateKey] of Object.entries(STATE_FIELD_MAP)) {
          initial[sectionId] = toArray(state[stateKey] as string | string[] | undefined);
        }

        this.filterState.set(initial);

        if (state.selectedDueDate && state.selectedDueDate !== 'all') {
          const dates = Array.isArray(state.selectedDueDate) ? state.selectedDueDate : [state.selectedDueDate];
          if (dates.length >= 1 && dates[0]) {
            this.dueDateFrom.set(!isNaN(new Date(dates[0]).getTime()) ? dates[0] : null);
          }
          if (dates.length >= 2 && dates[1]) {
            this.dueDateTo.set(!isNaN(new Date(dates[1]).getTime()) ? dates[1] : null);
          }
        } else {
          this.dueDateFrom.set(null);
          this.dueDateTo.set(null);
        }
      }
    });
  }

  /**
   * Build the FilterPanelConfig from current projects and filter state.
   * Each section uses cascading logic: options are derived from projects
   * filtered by all OTHER active filters (excluding the section's own filter).
   */
  filterConfig = computed<FilterPanelConfig>(() => {
    const sections: FilterSectionConfig[] = [];

    for (const def of STATIC_SECTIONS) {
      const filteredProjects = this.getProjectsExcludingFilter(def.id);
      const counts = this.countByField(filteredProjects, FILTER_FIELD_MAP[def.id]);
      const options = def.options
        .map((opt) => ({ ...opt, count: counts[opt.value] || 0 }))
        .filter((opt) => opt.count > 0);

      if (options.length > 0) {
        sections.push({
          id: def.id,
          title: def.title,
          options,
          selectedValues: this.getSelectedValues(def.id),
          expanded: false,
        });
      }
    }

    sections.push({
      id: 'dueDate',
      title: 'Due Date',
      sectionType: 'date',
      options: [],
      selectedValues: [],
      dateFrom: this.dueDateFrom(),
      dateTo: this.dueDateTo(),
      expanded: !!(this.dueDateFrom() || this.dueDateTo()),
    });

    for (const def of DYNAMIC_SECTIONS) {
      const filteredProjects = this.getProjectsExcludingFilter(def.id);
      const uniqueValues = this.getUniqueValues(filteredProjects, def.field);

      if (uniqueValues.length > 0) {
        const counts = this.countByField(filteredProjects, def.field);
        const options = uniqueValues
          .map((v) => ({ value: v, label: v, count: counts[v] || 0 }))
          .filter((opt) => opt.count > 0);

        if (options.length > 0) {
          sections.push({
            id: def.id,
            title: def.title,
            options,
            selectedValues: this.getSelectedValues(def.id),
            expanded: false,
          });
        }
      }
    }

    const tagProjects = this.getProjectsExcludingFilter('tags');
    const uniqueTags = this.getUniqueTagValues(tagProjects);
    if (uniqueTags.length > 0) {
      const tagCounts = this.countByTagField(tagProjects);
      const tagOptions = uniqueTags
        .map((t) => ({ value: t, label: t, count: tagCounts[t] || 0 }))
        .filter((opt) => opt.count > 0);

      if (tagOptions.length > 0) {
        sections.push({
          id: 'tags',
          title: 'Tags',
          options: tagOptions,
          selectedValues: this.getSelectedValues('tags'),
          expanded: false,
        });
      }
    }

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: 'Search filters...',
      chipColors: {
        status: 'primary',
        priority: 'secondary',
        projectType: 'tertiary',
        buildingType: 'tertiary',
        dueDate: 'tertiary',
        assignedShop: 'tertiary',
        company: 'tertiary',
        generalContractor: 'tertiary',
        projectManager: 'tertiary',
        shopForeman: 'tertiary',
        siteSuperintendent: 'tertiary',
        tags: 'tertiary',
      },
    };
  });

  // --- Shared filter panel event handlers ---

  onFilterPanelChange(event: FilterChangeEvent): void {
    const currentState = this.filterState();
    const sectionValues = currentState[event.sectionId] || [];

    const updatedValues = event.selected
      ? sectionValues.includes(event.value)
        ? sectionValues
        : [...sectionValues, event.value]
      : sectionValues.filter((v) => v !== event.value);

    this.filterState.set({ ...currentState, [event.sectionId]: updatedValues });
    this.emitFilterChange();
  }

  onFilterPanelSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    if (!section) return;

    const newValues = event.selectAll ? section.options.map((opt) => opt.value) : [];
    this.filterState.set({ ...this.filterState(), [event.sectionId]: newValues });
    this.emitFilterChange();
  }

  onFilterPanelDateChange(event: DateFilterChangeEvent): void {
    if (event.sectionId === 'dueDate') {
      this.dueDateFrom.set(event.dateFrom);
      this.dueDateTo.set(event.dateTo);
      this.emitFilterChange();
    }
  }

  onFilterPanelChipRemoved(chip: ActiveFilterChip): void {
    if (chip.sectionId === 'dueDate') {
      this.dueDateFrom.set(null);
      this.dueDateTo.set(null);
      this.emitFilterChange();
    } else {
      this.onFilterPanelChange({
        sectionId: chip.sectionId,
        value: chip.value,
        selected: false,
      });
    }
  }

  onFilterPanelClearAll(): void {
    this.filterState.set({});
    this.dueDateFrom.set(null);
    this.dueDateTo.set(null);
    this.emitFilterChange();
  }

  // --- Private helpers ---

  private getSelectedValues(sectionId: string): string[] {
    const fromInternal = this.filterState()[sectionId];
    if (fromInternal && fromInternal.length > 0) return fromInternal;

    const externalState = this.currentFilterState();
    const stateKey = STATE_FIELD_MAP[sectionId];
    if (externalState && stateKey) {
      const val = externalState[stateKey];
      if (val && val !== 'all') {
        return Array.isArray(val) ? (val as string[]) : [val as string];
      }
    }
    return [];
  }

  /**
   * Get projects filtered by all active filters EXCEPT the specified one.
   * Enables cascading behavior where each filter shows only options
   * available given all other active filters.
   */
  private getProjectsExcludingFilter(excludeFilter: string): Project[] {
    let projects = this.projects();
    const state = this.filterState();

    for (const [sectionId, field] of Object.entries(FILTER_FIELD_MAP)) {
      if (sectionId === excludeFilter) continue;

      const values = state[sectionId] || [];
      if (values.length > 0) {
        projects = projects.filter((p) => {
          const fieldValue = p[field];
          return fieldValue != null && values.includes(String(fieldValue));
        });
      }
    }

    if (excludeFilter !== 'tags') {
      const selectedTags = state['tags'] || [];
      if (selectedTags.length > 0) {
        projects = projects.filter((p) => {
          if (!p.tags || !Array.isArray(p.tags)) return false;
          return selectedTags.every((tag) => p.tags!.includes(tag));
        });
      }
    }

    return projects;
  }

  private countByField(projects: Project[], field: keyof Project): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const p of projects) {
      const value = p[field];
      if (value != null) {
        const key = String(value);
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    return counts;
  }

  private getUniqueValues(projects: Project[], field: keyof Project): string[] {
    const values = new Set<string>();
    for (const p of projects) {
      const value = p[field];
      if (value != null) {
        values.add(String(value));
      }
    }
    return Array.from(values).sort();
  }

  private getUniqueTagValues(projects: Project[]): string[] {
    const values = new Set<string>();
    for (const p of projects) {
      if (Array.isArray(p.tags)) {
        for (const tag of p.tags) {
          if (tag) values.add(tag);
        }
      }
    }
    return Array.from(values).sort();
  }

  private countByTagField(projects: Project[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const p of projects) {
      if (Array.isArray(p.tags)) {
        for (const tag of p.tags) {
          if (tag) counts[tag] = (counts[tag] || 0) + 1;
        }
      }
    }
    return counts;
  }

  private emitFilterChange(): void {
    const state = this.filterState();

    const toFilterValue = (values: string[] | undefined): string | string[] => {
      if (!values || values.length === 0) return 'all';
      return values;
    };

    const fromDate = this.dueDateFrom();
    const toDate = this.dueDateTo();
    let selectedDueDate: string | string[] = 'all';
    if (fromDate || toDate) {
      const dates = [fromDate || '', toDate || ''].filter((d) => d);
      if (dates.length > 0) {
        selectedDueDate = dates;
      }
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
      selectedTags: state['tags'] || [],
      hideCompleted: this.currentFilterState()?.hideCompleted || false,
      sortBy: this.currentFilterState()?.sortBy || 'number',
    };

    this.filterChange.emit(filterState);
  }
}
