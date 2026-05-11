import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GroupedProjectsRequest, GroupedProjectsResponse, Project, ProjectsFilterState, ProjectStatus, SearchCriteria } from '@hcworkspace/fabui/projects/model';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import {
  ActiveFilterChip,
  buildCascadingCheckboxSections,
  CascadingSectionDefinition,
  countByAccessor,
  DateFilterChangeEvent,
  FilterAccessorMap,
  FilterChangeEvent,
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterSelectAllEvent,
  SectionExpandedChangeEvent,
  uniqueValuesByAccessor,
} from '@hcworkspace/fabui/shared/filter-panel';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { combineLatest, firstValueFrom } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import {
  FilterAccessorKey,
  PICKLIST_SECTION_CONFIG,
  PicklistKey,
  STATUS_OPTION_CONFIG,
  UNIQUE_SECTION_CONFIG,
} from './projects-filter-panel-content.config';
import {
  buildDateRangeFromProjectsFilterState,
  buildProjectsFilterStateFromSelection,
  buildSelectionStateFromProjectsFilterState,
} from './projects-filter-state.adapter';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';

type ProjectFilterData = Project & {};

@Component({
  selector: 'fabui-projects-filter-panel-content',
  standalone: true,
  imports: [CommonModule, TranslocoModule, FilterPanelComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './projects-filter-panel-content.component.html',
  styleUrls: ['./projects-filter-panel-content.component.scss'],
})
export class ProjectsFilterPanelContentComponent {
  private readonly filterProjectDefaults: ProjectFilterData = {};
  private readonly normalizeFilterProject = (project: Project): ProjectFilterData => ({
    ...this.filterProjectDefaults,
    ...project,
  });
  private readonly projectsService = inject(ProjectsService);
  private readonly translocoService = inject(TranslocoService);
  private readonly filterAccessors: FilterAccessorMap<ProjectFilterData> = {
    status: (project) => this.normalizeStatus(project.status),
    priority: (project) => project.priority,
    projectType: (project) => project.projectType,
    assignedShop: (project) => this.normalizeText(project.assignedShop),
    company: (project) => project.company,
  };

  // Inputs
  readonly projects = input<ProjectFilterData[]>([]);
  readonly currentFilterState = input<ProjectsFilterState>();

  // Outputs
  readonly filterChange = output<ProjectsFilterState>();
  readonly closeRequested = output<void>();

  // Internal filter state - tracks selected values per section
  private filterState = signal<Record<string, string[]>>({});
  private initialized = false;

  // Section expanded state - tracks which sections are expanded
  private readonly sectionExpandedStates = signal<Record<string, boolean>>({});

  // Date range state for Due Date filter
  readonly dueDateFrom = signal<string | null>(null);
  readonly dueDateTo = signal<string | null>(null);

  // Main search term
  readonly mainSearchTerm = signal<string>('');

  // Picklists
  public readonly sharedFacade = inject(DataAccessFacade);
  readonly priorityPicklist = signal<Array<{ value: string; label: string }>>([]);
  readonly projectTypePicklist = signal<Array<{ value: string; label: string }>>([]);

  constructor() {
    combineLatest({
      priorityPicklist: this.sharedFacade.priorityPicklist$,
      projectTypePicklist: this.sharedFacade.projectTypePicklist$,
    })
      .pipe(takeUntilDestroyed())
      .subscribe(({ priorityPicklist, projectTypePicklist }) => {
        this.priorityPicklist.set(priorityPicklist.map((p) => ({ value: p.key, label: p.value })));
        this.projectTypePicklist.set(projectTypePicklist.map((p) => ({ value: p.key, label: p.value })));
      });

    // Initialize internal state from currentFilterState input
    effect(() => {
      const state = this.currentFilterState();
      if (state && !this.initialized) {
        this.initialized = true;

        this.filterState.set(buildSelectionStateFromProjectsFilterState(state));

        const dateRange = buildDateRangeFromProjectsFilterState(state);
        this.dueDateFrom.set(dateRange.dateFrom);
        this.dueDateTo.set(dateRange.dateTo);
      }
    });
  }

  // Filter panel configuration - computed from projects and current filter state
  // Uses cascading filter logic: each filter shows only options available based on other active filters
  filterConfig = computed<FilterPanelConfig>(() => {
    const filterState = this.currentFilterState();
    const definitions = this.buildDefinitions(filterState);
    const filteredProjects = this.applyDueDateFilter(this.projects(), this.dueDateFrom(), this.dueDateTo());

    const sections = buildCascadingCheckboxSections(
      filteredProjects,
      this.filterState(),
      this.filterAccessors,
      definitions
    );

    const dueDateSection: FilterSectionConfig = {
      id: 'dueDate',
      title: this.translocoService.translate('projects.filter.dueDate'),
      sectionType: 'date',
      options: [],
      selectedValues: [],
      expanded: false,
      dateFrom: this.dueDateFrom(),
      dateTo: this.dueDateTo(),
    };

    const insertIndex = sections.findIndex((section) => section.id === 'priority');
    if (insertIndex >= 0) {
      sections.splice(insertIndex + 1, 0, dueDateSection);
    } else {
      sections.push(dueDateSection);
    }

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: this.translocoService.translate('projects.filter.searchFiltersPlaceholder'),
      chipColors: {
        status: 'primary',
        priority: 'secondary',
        projectType: 'tertiary',
        dueDate: 'tertiary',
        assignedShop: 'tertiary',
        company: 'tertiary',
      },
    };
  });

  private getSingleSelectedValues(sectionId: string, filterValue: unknown): string[] {
    const selected = this.filterState()[sectionId];
    if (selected !== undefined) {
      return selected;
    }

    const normalized = this.normalizeSelectedValue(filterValue);
    if (!normalized || normalized === 'all') {
      return [];
    }

    return [Array.isArray(normalized) ? normalized[0] : normalized];
  }

  private getMultiSelectedValues(sectionId: string, filterValue: unknown): string[] {
    const selected = this.filterState()[sectionId];
    if (selected !== undefined) {
      return selected;
    }

    const normalized = this.normalizeSelectedValue(filterValue);
    if (!normalized || normalized === 'all') {
      return [];
    }

    return Array.isArray(normalized) ? normalized.filter((value) => value !== 'all') : [normalized];
  }

  // Helper methods

  private countByAccessor(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined
  ): Record<string, number> {
    return countByAccessor(projects, accessor);
  }

  private getUniqueValuesByAccessor(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined
  ): string[] {
    return uniqueValuesByAccessor(projects, accessor);
  }

  private buildStatusOptions(projects: ProjectFilterData[]): { value: string; label: string; count: number }[] {
    console.log('\nbuildStatusOptions()'); //!MW!
    const isExpanded = this.sectionExpandedStates()['status'] ?? false;
    console.log('isExpanded =', isExpanded); //!MW!

    const counts = this.countByAccessor(projects, (project) => this.normalizeStatus(project.status));
    return STATUS_OPTION_CONFIG.map((status) => ({
      value: status.value,
      label: this.translocoService.translate(status.labelKey),
      count: counts[status.value] || 0,
    }));
  }

  private normalizeText(value: string | null | undefined): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private normalizeStatus(value: string | null | undefined): string | null {
    const normalized = this.normalizeText(value)?.toLowerCase();
    if (!normalized) {
      return null;
    }

    // !MW! TODO: Only use the hardcoded status strings that match the ones returned by the picklist API
    // (The ProjectStatus enum will need to be switched to the picklist ones at some point)
    switch (normalized) {
      case 'active':
      case 'in-progress':
      case 'in progress':
        return ProjectStatus.Active;
      case 'on-hold':
      case 'on hold':
      case 'onhold':
        return ProjectStatus.OnHold;
      case 'completed':
      case 'complete':
        return ProjectStatus.Completed;
      case 'planning':
      case 'pending':
        return ProjectStatus.Planning;
      default:
        return normalized;
    }
  }

  private buildPicklistOptions(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined,
    picklist: Array<{ value: string; label: string }>,
    labelPrefix: string,
    sectionId: string
  ): { value: string; label: string; count: number }[] {
    console.log('\nbuildPicklistOptions()'); //!MW!
    console.log('accessor =', accessor); //!MW!
    const isExpanded = this.sectionExpandedStates()[sectionId] ?? false;
    console.log('isExpanded =', isExpanded); //!MW!

    const counts = this.countByAccessor(projects, accessor);
    return picklist.map((entry) => ({
      value: entry.value,
      label: this.translocoService.translate(`${labelPrefix}.${entry.value}`),
      count: counts[entry.value] || 0,
    }));
  }

  private buildUniqueOptions(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined,
    sectionId: string
  ): { value: string; label: string; count: number }[] {
    console.log('\nbuildUniqueOptions()'); //!MW!
    console.log('accessor =', accessor); //!MW!
    console.log('accessor.name =', accessor.name); //!MW!
    const isExpanded = this.sectionExpandedStates()[sectionId];
    console.log('isExpanded =', isExpanded); //!MW!

    //!MW! WIP...
    /*
    if (isExpanded) {
      const options: { value: string; label: string; count: number }[] = [];
      await this.getGroupedProjects(accessor).then((groupedResponse) => {
        groupedResponse.data.forEach((group) => {
          const value = group.groupKey[0]?.value ?? '';
          options.push({
            value: value,
            label: value,
            count: group.itemCount,
          });
        });
        console.log('groupedResponse =', groupedResponse); //!MW!
      });
      return options;
    }
    // If not expanded (and it's not been expanded before - use an array from accessor.name),
    // add a dummy option with a value of "" to force the section to appear
    return [{
      value: '',
      label: '',
      count: 0,
    }];
    */

    const counts = this.countByAccessor(projects, accessor);
    return this.getUniqueValuesByAccessor(projects, accessor)
      .map((value) => {
        console.log(`Unique value: ${value}, count: ${counts[value] || 0}`); //!MW!
        return {
          value,
          label: value,
          count: counts[value] || 0,
        };
      })
      .filter((option) => (option.count || 0) > 0);
  }

  //!MW! WIP: Move this to the shared lib in order to be reusable...
  private async getGroupedProjects(accessor: (project: ProjectFilterData) => string | null | undefined): Promise<GroupedProjectsResponse> {
    const search: SearchCriteria = {}; //!MW! TODO: Need to acquire this somehow
    const groupedRequest: GroupedProjectsRequest = {
      search,
      pagination: {
        type: 'offset',
        pageIndex: 0,
        pageSize: 500,
      },
      grouping: {
        groupBy: [{ field: accessor.name }],
        includeItems: false,
      },
    };
    const groupedResponse = await firstValueFrom(
      this.projectsService.getProjectGrouping(groupedRequest, 'projects.filter-panel')
    );
    return groupedResponse;
  }

  private buildDefinitions(filterState: ProjectsFilterState | undefined): CascadingSectionDefinition<Project>[] {
    const uniqueDefinitions = UNIQUE_SECTION_CONFIG.map((section) =>
      this.createDefinition({
        id: section.id,
        titleKey: section.titleKey,
        getSelectedValues: () =>
          section.mode === 'multi'
            ? this.getMultiSelectedValues(section.id, this.normalizeSelectedValue(filterState?.[section.selectedKey]))
            : this.getSingleSelectedValues(section.id, this.normalizeSelectedValue(filterState?.[section.selectedKey])),
        getOptions: (projects: ProjectFilterData[]) =>
          this.buildUniqueOptions(projects, this.getAccessor(section.accessorKey), section.id),
        collapseOnSelect: false,
      })
    );

    const picklistDefinitions = PICKLIST_SECTION_CONFIG.map((section) =>
      this.createDefinition({
        id: section.id,
        titleKey: section.titleKey,
        getSelectedValues: () =>
          section.mode === 'multi'
            ? this.getMultiSelectedValues(section.id, this.normalizeSelectedValue(filterState?.[section.selectedKey]))
            : this.getSingleSelectedValues(section.id, this.normalizeSelectedValue(filterState?.[section.selectedKey])),
        getOptions: (projects: ProjectFilterData[]) =>
          this.buildPicklistOptions(
            projects,
            this.getAccessor(section.accessorKey),
            this.getPicklist(section.picklistKey),
            section.labelPrefix,
            section.id
          ),
        collapseOnSelect: false,
      })
    );

    return [
      this.createDefinition({
        id: 'status',
        titleKey: 'projects.sidebar.status',
        getSelectedValues: () => this.getMultiSelectedValues('status', filterState?.selectedStatus),
        getOptions: (projects) => this.buildStatusOptions(projects),
        collapseOnSelect: false,
      }),
      ...picklistDefinitions,
      ...uniqueDefinitions,
    ];
  }

  private getPicklist(key: PicklistKey): Array<{ value: string; label: string }> {
    switch (key) {
      case 'priorityPicklist':
        return this.priorityPicklist();
      case 'projectTypePicklist':
        return this.projectTypePicklist();
      default:
        return [];
    }
  }

  private createDefinition(input: {
    id: string;
    titleKey: string;
    getSelectedValues: () => string[];
    getOptions: (projects: ProjectFilterData[]) => { value: string; label: string; count: number }[];
    collapseOnSelect: boolean;
  }): CascadingSectionDefinition<Project> {
    return {
      id: input.id,
      title: this.translocoService.translate(input.titleKey),
      getSelectedValues: input.getSelectedValues,
      getOptions: (projects: ProjectFilterData[]) => {
        const options = input.getOptions(projects);
        if (!input.collapseOnSelect) {
          return options;
        }

        const selectedValues = input.getSelectedValues();
        if (selectedValues.length === 0) {
          return options;
        }

        return options.filter((option) => selectedValues.includes(option.value));
      },
    };
  }

  private getAccessor(key: FilterAccessorKey): (project: ProjectFilterData) => string | null | undefined {
    return this.filterAccessors[key] as (project: ProjectFilterData) => string | null | undefined;
  }

  private normalizeSelectedValue(value: unknown): string | string[] | undefined {
    if (typeof value === 'string') {
      return value;
    }

    if (Array.isArray(value)) {
      const normalized = value.filter((entry): entry is string => typeof entry === 'string');
      return normalized.length > 0 ? normalized : undefined;
    }

    return undefined;
  }

  private applyDueDateFilter(
    projects: ProjectFilterData[],
    dateFrom: string | null,
    dateTo: string | null
  ): ProjectFilterData[] {
    const fromValue = dateFrom?.trim() ?? '';
    const toValue = dateTo?.trim() ?? '';

    if (!fromValue && !toValue) {
      return projects;
    }

    const fromTime = fromValue ? Date.parse(fromValue) : null;
    const toTime = toValue ? Date.parse(toValue) : null;
    const hasValidFrom = typeof fromTime === 'number' && !Number.isNaN(fromTime);
    const hasValidTo = typeof toTime === 'number' && !Number.isNaN(toTime);

    return projects.filter((project) => {
      if (!project.estimatedCompletion) {
        return false;
      }

      const dueTime = Date.parse(project.estimatedCompletion);
      if (Number.isNaN(dueTime)) {
        return false;
      }

      if (hasValidFrom && dueTime < (fromTime as number)) {
        return false;
      }

      if (hasValidTo && dueTime > (toTime as number)) {
        return false;
      }

      return true;
    });
  }

  private getSectionMode(sectionId: string): 'single' | 'multi' {
    if (sectionId === 'status') {
      return 'multi';
    }

    const picklist = PICKLIST_SECTION_CONFIG.find((section) => section.id === sectionId);
    if (picklist) {
      return picklist.mode;
    }

    const unique = UNIQUE_SECTION_CONFIG.find((section) => section.id === sectionId);
    if (unique) {
      return unique.mode;
    }

    return 'multi';
  }

  // Event handlers
  onFilterChange(event: FilterChangeEvent): void {
    const currentState = this.filterState();
    const sectionValues = currentState[event.sectionId] || [];
    const sectionMode = this.getSectionMode(event.sectionId);

    if (event.selected) {
      if (sectionMode === 'single') {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: [event.value],
        });
      } else if (!sectionValues.includes(event.value)) {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: [...sectionValues, event.value],
        });
      }
    } else {
      // Remove value from array
      this.filterState.set({
        ...currentState,
        [event.sectionId]: sectionValues.filter((v) => v !== event.value),
      });
    }

    // Emit filter change
    this.emitFilterChange();
  }

  onSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find((s) => s.id === event.sectionId);
    const currentState = this.filterState();

    if (this.getSectionMode(event.sectionId) === 'single') {
      if (!event.selectAll) {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: [],
        });
        this.emitFilterChange();
      }
      return;
    }

    if (section) {
      if (event.selectAll) {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: section.options.map((opt) => opt.value),
        });
      } else {
        this.filterState.set({
          ...currentState,
          [event.sectionId]: [],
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
      selected: false,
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
    const filterState = buildProjectsFilterStateFromSelection(
      this.filterState(),
      { dateFrom: this.dueDateFrom(), dateTo: this.dueDateTo() },
      this.currentFilterState()
    );
    this.filterChange.emit(filterState);
  }

  // Date range change handler
  onDueDateChanged(event: { dateFrom: string | null; dateTo: string | null }): void {
    this.dueDateFrom.set(event.dateFrom);
    this.dueDateTo.set(event.dateTo);
    this.emitFilterChange();
  }

  onDateSectionChanged(event: DateFilterChangeEvent): void {
    if (event.sectionId !== 'dueDate') {
      return;
    }

    this.onDueDateChanged({ dateFrom: event.dateFrom, dateTo: event.dateTo });
  }

  onSectionExpandedChanged(event: SectionExpandedChangeEvent): void {
    this.sectionExpandedStates.update((states) => ({ ...states, [event.sectionId]: event.expanded }));
  }

  // Clear Due Date range
  onClearDueDate(): void {
    this.dueDateFrom.set(null);
    this.dueDateTo.set(null);
    this.emitFilterChange();
  }

  // Computed: All active chips including date range
  readonly allActiveChips = computed<ActiveFilterChip[]>(() => {
    const config = this.filterConfig();
    const chips: ActiveFilterChip[] = [];

    // Add chips from filter panel sections
    config.sections.forEach((section) => {
      section.selectedValues.forEach((value) => {
        if (section.unassignedValue && value === section.unassignedValue) {
          return;
        }

        const option = section.options.find((opt) => opt.value === value);
        const displayLabel = option?.label || value;
        const formatter = config.labelFormatters?.[section.id];
        const finalLabel = formatter ? formatter(displayLabel) : displayLabel;

        chips.push({
          id: `${section.id}-${value}`,
          sectionId: section.id,
          value: value,
          displayLabel: finalLabel,
          color: config.chipColors?.[section.id] || 'tertiary',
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
        const formattedFrom = fromDateObj.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        chips.push({
          id: 'dueDate-from',
          sectionId: 'dueDate',
          value: 'from',
          displayLabel: `${this.translocoService.translate('projects.from')}: ${formattedFrom}`,
          color: config.chipColors?.['dueDate'] || 'tertiary',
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
          displayLabel: `${this.translocoService.translate('projects.to')}: ${formattedTo}`,
          color: config.chipColors?.['dueDate'] || 'tertiary',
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
