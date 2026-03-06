import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Project, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import {
  ActiveFilterChip,
  applyFiltersExcept,
  buildCascadingCheckboxSections,
  CascadingSectionDefinition,
  countByAccessor,
  DateFilterChangeEvent,
  FilterChangeEvent,
  FilterPanelComponent,
  FilterPanelDateSection,
  FilterPanelConfig,
  FilterAccessorMap,
  FilterSelectAllEvent,
  uniqueValuesByAccessor,
} from '@hcworkspace/fabui/shared/feature';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { combineLatest } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import {
  buildDateRangeFromProjectsFilterState,
  buildProjectsFilterStateFromSelection,
  buildSelectionStateFromProjectsFilterState,
} from './projects-filter-state.adapter';

@Component({
  selector: 'fabui-projects-filter-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    FilterPanelComponent,
  ],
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
  private readonly translocoService = inject(TranslocoService);
  private readonly filterAccessors: FilterAccessorMap<Project> = {
    status: (project) => project.status,
    priority: (project) => project.priority,
    projectType: (project) => project.projectType,
    buildingType: (project) => project.buildingType,
    assignedShop: (project) => project.assignedShop,
    company: (project) => project.company,
    generalContractor: (project) => project.generalContractor,
    projectManager: (project) => project.projectManager,
    shopForeman: (project) => project.foreman,
    siteSuperintendent: (project) => project.superintendent,
  };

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

  // Main search term
  readonly mainSearchTerm = signal<string>('');

  readonly dueDateSection = computed<FilterPanelDateSection>(() => ({
    id: 'dueDate',
    title: this.translocoService.translate('projects.filter.dueDate'),
    dateFrom: this.dueDateFrom(),
    dateTo: this.dueDateTo(),
    expanded: false,
  }));

  // Picklists
  public readonly sharedFacade = inject(DataAccessFacade);
  public priorityPicklist: Array<{ value: string; label: string }> = [];
  public projectTypePicklist: Array<{ value: string; label: string }> = [];
  public buildingTypePicklist: Array<{ value: string; label: string }> = [];

  constructor() {
    combineLatest({
      priorityPicklist: this.sharedFacade.priorityPicklist$,
      projectTypePicklist: this.sharedFacade.projectTypePicklist$,
      buildingTypePicklist: this.sharedFacade.buildingTypePicklist$,
    })
      .pipe(takeUntilDestroyed())
      .subscribe(({ priorityPicklist, projectTypePicklist, buildingTypePicklist }) => {
        this.priorityPicklist = priorityPicklist.map((p) => ({ value: p.key, label: p.value }));
        this.projectTypePicklist = projectTypePicklist.map((p) => ({ value: p.key, label: p.value }));
        this.buildingTypePicklist = buildingTypePicklist.map((p) => ({ value: p.key, label: p.value }));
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
    const definitions: CascadingSectionDefinition<Project>[] = [
      {
        id: 'status',
        title: this.translocoService.translate('projects.sidebar.status'),
        getSelectedValues: () => this.getSingleSelectedValues('status', filterState?.selectedStatus),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'status');
          return [
            {
              value: ProjectStatus.Planning,
              label: this.translocoService.translate('projects.picklists.status.planning'),
              count: counts[ProjectStatus.Planning] || 0,
            },
            {
              value: ProjectStatus.Active,
              label: this.translocoService.translate('projects.picklists.status.active'),
              count: counts[ProjectStatus.Active] || 0,
            },
            {
              value: ProjectStatus.OnHold,
              label: this.translocoService.translate('projects.picklists.status.onHold'),
              count: counts[ProjectStatus.OnHold] || 0,
            },
            {
              value: ProjectStatus.Completed,
              label: this.translocoService.translate('projects.picklists.status.completed'),
              count: counts[ProjectStatus.Completed] || 0,
            },
          ].filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'priority',
        title: this.translocoService.translate('projects.sidebar.priority'),
        getSelectedValues: () => this.getSingleSelectedValues('priority', filterState?.selectedPriority),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'priority');
          return this.priorityPicklist
            .map((priority) => ({
              value: priority.value,
              label: this.translocoService.translate(`projects.picklists.priority.${priority.value}`),
              count: counts[priority.value] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'projectType',
        title: this.translocoService.translate('projects.filter.projectType'),
        getSelectedValues: () => this.getSingleSelectedValues('projectType', filterState?.selectedProjectType),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'projectType');
          return this.projectTypePicklist
            .map((projectType) => ({
              value: projectType.value,
              label: this.translocoService.translate(`projects.picklists.projectType.${projectType.value}`),
              count: counts[projectType.value] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'buildingType',
        title: this.translocoService.translate('projects.filter.buildingType'),
        getSelectedValues: () => this.getMultiSelectedValues('buildingType', filterState?.selectedBuildingType),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'buildingType');
          return this.buildingTypePicklist
            .map((buildingType) => ({
              value: buildingType.value,
              label: this.translocoService.translate(`projects.picklists.buildingType.${buildingType.value}`),
              count: counts[buildingType.value] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'assignedShop',
        title: this.translocoService.translate('projects.filter.assignedShop'),
        getSelectedValues: () => this.getMultiSelectedValues('assignedShop', filterState?.selectedAssignedShop),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'assignedShop');
          return this.getUniqueValues(projects, 'assignedShop')
            .map((assignedShop) => ({
              value: assignedShop,
              label: assignedShop,
              count: counts[assignedShop] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'company',
        title: this.translocoService.translate('projects.filter.company'),
        getSelectedValues: () => this.getMultiSelectedValues('company', filterState?.selectedCompany),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'company');
          return this.getUniqueValues(projects, 'company')
            .map((company) => ({
              value: company,
              label: company,
              count: counts[company] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'generalContractor',
        title: this.translocoService.translate('projects.filter.generalContractor'),
        getSelectedValues: () =>
          this.getSingleSelectedValues('generalContractor', filterState?.selectedGeneralContractor),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'generalContractor');
          return this.getUniqueValues(projects, 'generalContractor')
            .map((generalContractor) => ({
              value: generalContractor,
              label: generalContractor,
              count: counts[generalContractor] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'projectManager',
        title: this.translocoService.translate('projects.filter.projectManager'),
        getSelectedValues: () => this.getSingleSelectedValues('projectManager', filterState?.selectedProjectManager),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'projectManager');
          return this.getUniqueValues(projects, 'projectManager')
            .map((projectManager) => ({
              value: projectManager,
              label: projectManager,
              count: counts[projectManager] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'shopForeman',
        title: this.translocoService.translate('projects.filter.shopForeman'),
        getSelectedValues: () => this.getSingleSelectedValues('shopForeman', filterState?.selectedShopForeman),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'foreman');
          return this.getUniqueValues(projects, 'foreman')
            .map((foreman) => ({
              value: foreman,
              label: foreman,
              count: counts[foreman] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
      {
        id: 'siteSuperintendent',
        title: this.translocoService.translate('projects.filter.siteSuperintendent'),
        getSelectedValues: () =>
          this.getSingleSelectedValues('siteSuperintendent', filterState?.selectedSiteSuperintendent),
        getOptions: (projects) => {
          const counts = this.countByField(projects, 'superintendent');
          return this.getUniqueValues(projects, 'superintendent')
            .map((superintendent) => ({
              value: superintendent,
              label: superintendent,
              count: counts[superintendent] || 0,
            }))
            .filter((option) => (option.count || 0) > 0);
        },
      },
    ];

    const sections = buildCascadingCheckboxSections(
      this.projects(),
      this.filterState(),
      this.filterAccessors,
      definitions
    );

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: this.translocoService.translate('projects.filter.searchFiltersPlaceholder'),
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
      },
    };
  });

  private getSingleSelectedValues(sectionId: string, filterValue: string | string[] | undefined): string[] {
    const selected = this.filterState()[sectionId];
    if (selected !== undefined) {
      return selected;
    }

    if (!filterValue || filterValue === 'all') {
      return [];
    }

    return [Array.isArray(filterValue) ? filterValue[0] : filterValue];
  }

  private getMultiSelectedValues(sectionId: string, filterValue: string | string[] | undefined): string[] {
    const selected = this.filterState()[sectionId];
    if (selected !== undefined) {
      return selected;
    }

    if (!filterValue || filterValue === 'all') {
      return [];
    }

    return Array.isArray(filterValue) ? filterValue : [filterValue];
  }

  // Helper methods

  private getProjectsExcludingFilter(excludeFilter: string): Project[] {
    return applyFiltersExcept(this.projects(), this.filterState(), this.filterAccessors, excludeFilter);
  }

  private countByField(projects: Project[], field: keyof Project): Record<string, number> {
    return countByAccessor(projects, (project) => project[field]);
  }

  private getUniqueValues(projects: Project[], field: keyof Project): string[] {
    return uniqueValuesByAccessor(projects, (project) => project[field]);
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
