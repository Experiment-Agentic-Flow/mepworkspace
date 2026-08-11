import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import {
  FilterElement,
  FilterGroup,
  GroupedProjectsRequest,
  Project,
  ProjectsFilterState,
  SearchCriteria,
} from '@hcworkspace/fabui/projects/models';
import {
  ActiveFilterChip,
  applyFiltersExcept,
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
} from '@hcworkspace/fabui/shared/filter-panel';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { combineLatest, debounceTime, skip, take } from 'rxjs';
import { featureScopeFactory } from '../../../transloco.scope';
import {
  FilterAccessorKey,
  PICKLIST_SECTION_CONFIG,
  PicklistKey,
  UNIQUE_SECTION_CONFIG,
} from './projects-filter-panel-content.config';
import {
  buildDateRangeFromProjectsFilterState,
  buildProjectsFilterStateFromSelection,
  buildSelectionStateFromProjectsFilterState,
} from './projects-filter-state.adapter';

type ProjectFilterData = Project & {};
type SectionOption = { value: string; label: string; count: number };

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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./projects-filter-panel-content.component.scss'],
})
export class ProjectsFilterPanelContentComponent {
  private static readonly TAG_LABEL_MAX_LENGTH = 20;
  private readonly filterProjectDefaults: ProjectFilterData = {};
  private readonly normalizeFilterProject = (project: Project): ProjectFilterData => ({
    ...this.filterProjectDefaults,
    ...project,
  });
  private readonly projectsService = inject(ProjectsService);
  private readonly translocoService = inject(TranslocoService);
  private readonly filterAccessors: FilterAccessorMap<ProjectFilterData> = {
    status: (project) => project.status?.toLowerCase() ?? null,
    projectType: (project) => project.projectType,
    assignedShop: (project) => this.normalizeText(project.assignedShop),
    generalContractor: (project) => this.getGeneralContractorName(project),
    tags: (project) => this.getPrimaryTag(project),
  };

  private getGeneralContractorName(project: ProjectFilterData): string | null {
    return project.generalContractor?.name ?? null;
  }

  private getPrimaryTag(project: ProjectFilterData): string | null {
    if (!project.tags || project.tags.length === 0) {
      return null;
    }

    const firstTag = project.tags[0];
    return this.normalizeText(firstTag);
  }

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

  // Options fetched from the API per unique section � populated lazily on first accordion open
  private readonly uniqueSectionOptionsCache = signal<
    Record<string, { value: string; label: string; count: number }[]>
  >({});

  // Counts fetched from the API per picklist section � populated lazily on first accordion open.
  // Inner record maps option value ? count. All picklist options are shown even if their count is 0.
  private readonly picklistCountsCache = signal<Record<string, Record<string, number>>>({});

  // Date range state for Due Date filter
  readonly dueDateFrom = signal<string | null>(null);
  readonly dueDateTo = signal<string | null>(null);

  // Main search term
  readonly mainSearchTerm = signal<string>('');

  // Search criteria passed down from the page � keyword + fields used for grouped-project API calls
  readonly searchCriteria = input<SearchCriteria | undefined>();

  // Picklists
  private readonly pickListFacade = inject(PickListFacade);
  readonly statusPicklist = signal<Array<{ value: string; label: string }>>([]);
  readonly projectTypePicklist = signal<Array<{ value: string; label: string }>>([]);

  constructor() {
    this.pickListFacade.getPickList(['status', 'projectType']);

    this.pickListFacade.picklist$.pipe(takeUntilDestroyed()).subscribe((picklists) => {
      const statusPicklist = picklists.find((picklist) => picklist?.name?.toLowerCase() === 'status')?.items ?? [];
      this.statusPicklist.set(
        statusPicklist.map((item) => ({ value: item.value ?? '', label: item.label ?? item.value ?? '' }))
      );

      const projectTypePicklist =
        picklists.find((picklist) => picklist?.name?.toLowerCase() === 'projecttype')?.items ?? [];

      this.projectTypePicklist.set(
        projectTypePicklist.map((item) => ({ value: item.value ?? '', label: item.label ?? '' }))
      );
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

    // Re-fetch already-loaded sections whenever filters, search criteria or date range change
    combineLatest([
      toObservable(this.filterState),
      toObservable(this.searchCriteria),
      toObservable(this.dueDateFrom),
      toObservable(this.dueDateTo),
    ])
      .pipe(skip(1), debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.refreshCachedSections());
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

    // Guarantee all picklist sections are visible when the picklist has options, regardless of
    // cascading filter results. buildCascadingCheckboxSections drops sections with 0 options,
    // which can happen transiently before the picklist store emits.
    for (const picklistConfig of PICKLIST_SECTION_CONFIG) {
      if (sections.some((s) => s.id === picklistConfig.id)) {
        continue;
      }
      const picklist = this.getPicklist(picklistConfig.picklistKey);
      if (picklist.length === 0) {
        continue;
      }
      const cascadedItems = applyFiltersExcept(
        filteredProjects,
        this.filterState(),
        this.filterAccessors,
        picklistConfig.id
      );
      const cachedCounts = this.picklistCountsCache()[picklistConfig.id];
      const counts = cachedCounts ?? this.countByAccessor(cascadedItems, this.getAccessor(picklistConfig.accessorKey));
      const options = picklist.map((entry) => ({
        value: entry.value,
        label: this.translocoService.translate(`${picklistConfig.labelPrefix}.${entry.value}`),
        count: this.resolveCountForOption(counts, entry.value),
      }));
      const visibleOptions = this.resolveVisiblePicklistOptions(
        options,
        picklistConfig.showZeroCountOptions,
        cachedCounts !== undefined,
        cascadedItems.length
      );
      if (visibleOptions.length === 0) {
        continue;
      }
      const insertAfter = undefined; // Section Id to insert section after (e.g. 'projectType')
      const insertIdx = insertAfter ? sections.findIndex((s) => s.id === insertAfter) : -1;
      const newSection: FilterSectionConfig = {
        id: picklistConfig.id,
        title: this.translocoService.translate(picklistConfig.titleKey),
        options: visibleOptions,
        selectedValues: this.getMultiSelectedValues(
          picklistConfig.id,
          this.normalizeSelectedValue(this.currentFilterState()?.[picklistConfig.selectedKey])
        ),
        expanded: this.sectionExpandedStates()[picklistConfig.id] ?? false,
      };
      if (insertIdx >= 0) {
        sections.splice(insertIdx + 1, 0, newSection);
      } else {
        sections.push(newSection);
      }
    }

    const tagsSectionIndex = sections.findIndex((section) => section.id === 'tags');
    const tagsSection = tagsSectionIndex >= 0 ? sections.splice(tagsSectionIndex, 1)[0] : undefined;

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
    sections.push(dueDateSection);

    if (tagsSection) {
      sections.push(tagsSection);
    }

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: this.translocoService.translate('projects.filter.searchFiltersPlaceholder'),
      chipColors: {
        status: 'primary',
        projectType: 'tertiary',
        dueDate: 'tertiary',
        assignedShop: 'tertiary',
        generalContractor: 'tertiary',
        tags: 'tertiary',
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

  private normalizeText(value: string | null | undefined): string | null {
    if (typeof value !== 'string') {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private truncateTagLabel(label: string): string {
    if (label.length <= ProjectsFilterPanelContentComponent.TAG_LABEL_MAX_LENGTH) {
      return label;
    }

    return `${label.slice(0, ProjectsFilterPanelContentComponent.TAG_LABEL_MAX_LENGTH)}...`;
  }

  private buildPicklistOptions(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined,
    picklist: Array<{ value: string; label: string }>,
    labelPrefix: string,
    sectionId: string,
    showZeroCountOptions?: boolean
  ): SectionOption[] {
    // Use API counts when available; fall back to local project counts so the section is always
    // visible (buildCascadingCheckboxSections drops sections that return no options).
    const cachedCounts = this.picklistCountsCache()[sectionId];
    const counts = cachedCounts ?? this.countByAccessor(projects, accessor);
    const options = picklist.map((entry) => ({
      value: entry.value,
      label: this.translocoService.translate(`${labelPrefix}.${entry.value}`),
      count: this.resolveCountForOption(counts, entry.value),
    }));

    return this.resolveVisiblePicklistOptions(
      options,
      showZeroCountOptions,
      cachedCounts !== undefined,
      projects.length
    );
  }

  private resolveVisiblePicklistOptions(
    options: SectionOption[],
    showZeroCountOptions: boolean | undefined,
    hasApiCounts: boolean,
    sourceItemCount: number
  ): SectionOption[] {
    const visibleOptions = this.filterZeroCountOptions(options, showZeroCountOptions);
    if (visibleOptions.length > 0 || showZeroCountOptions) {
      return visibleOptions;
    }

    // Keep the accordion visible on the initial empty-data render before counts are reliable.
    const allOptionsZero = options.length > 0 && options.every((option) => (option.count ?? 0) <= 0);
    const isInitialLoadState = !hasApiCounts && sourceItemCount === 0 && this.projects().length === 0 && allOptionsZero;
    if (isInitialLoadState) {
      return options;
    }

    return visibleOptions;
  }

  private normalizeCountKey(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  private resolveCountForOption(counts: Record<string, number>, optionValue: string): number {
    const exactMatch = counts[optionValue];
    if (exactMatch !== undefined) {
      return exactMatch;
    }

    const normalizedTarget = this.normalizeCountKey(optionValue);
    for (const [key, count] of Object.entries(counts)) {
      if (this.normalizeCountKey(key) === normalizedTarget) {
        return count;
      }
    }

    return 0;
  }

  private buildUniqueOptions(
    projects: ProjectFilterData[],
    accessor: (project: ProjectFilterData) => string | null | undefined,
    sectionId: string
  ): SectionOption[] {
    const sectionConfig = UNIQUE_SECTION_CONFIG.find((section) => section.id === sectionId);
    const showZeroCountOptions = sectionConfig?.showZeroCountOptions;

    // Check cache first if section has an API field
    if (sectionConfig?.apiField) {
      const cached = this.uniqueSectionOptionsCache()[sectionId];
      if (cached !== undefined) {
        // Unique section counts are sourced from uniqueSectionOptionsCache refreshes.
        return this.filterZeroCountOptions(cached, showZeroCountOptions);
      }
      // Not yet loaded � return placeholder so section is visible and clickable.
      // When the accordion is expanded, fetchUniqueOptions will be called to fetch from the API,
      // and the cache will be updated, causing filterConfig to recompute automatically.
      return [{ value: '', label: '', count: 0 }];
    }

    // Fallback for sections without API field: compute options from input projects
    const counts = this.countByAccessor(projects, accessor);
    const options = Object.entries(counts)
      .filter(([value]) => !!this.normalizeText(value))
      .map(([value, count]) => ({
        value,
        label: sectionId === 'tags' ? this.truncateTagLabel(value) : value,
        count,
      }))
      .sort((left, right) => left.label.localeCompare(right.label));

    return this.filterZeroCountOptions(options, showZeroCountOptions);
  }

  private filterZeroCountOptions(options: SectionOption[], showZeroCountOptions?: boolean): SectionOption[] {
    if (showZeroCountOptions) {
      return options;
    }

    return options.filter((option) => option.count > 0);
  }

  /**
   * Fetches grouped-project options for a unique filter section from the API and stores
   * them in `uniqueSectionOptionsCache`. Called once per section on first accordion open.
   * The cache update causes `filterConfig` to recompute automatically.
   */
  private fetchUniqueOptions(apiField: string, sectionId: string, searchCriteria?: SearchCriteria): void {
    const hadPriorData = this.uniqueSectionOptionsCache()[sectionId] !== undefined;
    const request: GroupedProjectsRequest = {
      search: searchCriteria,
      pagination: {
        type: 'offset',
        pageIndex: 0,
        pageSize: 500,
      },
      grouping: {
        groupBy: [{ field: apiField }],
        includeItems: false,
      },
    };

    this.projectsService
      .getProjectGrouping(request, 'projects.filter-panel')
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          const options = response.data
            .map((group) => {
              const value = group.groupKey[0]?.value ?? '';
              // Empty value represents projects with no value set (e.g. no general contractor assigned)
              return {
                value,
                label: sectionId === 'tags' ? this.truncateTagLabel(value) : value,
                count: group.itemCount,
              };
            })
            .filter((option) => !(sectionId === 'tags' && option.value === ''));
          this.uniqueSectionOptionsCache.update((cache) => ({ ...cache, [sectionId]: options }));
        },
        error: () => {
          if (!hadPriorData) {
            this.uniqueSectionOptionsCache.update((cache) => ({ ...cache, [sectionId]: [] }));
          }
        },
      });
  }

  /**
   * Fetches grouped-project counts for a picklist filter section from the API and stores
   * them in `picklistCountsCache`. Called once per section on first accordion open.
   * All picklist options are always shown; only their counts update when the cache is populated.
   * The cache update causes `filterConfig` to recompute automatically.
   */
  private fetchPicklistCounts(apiField: string, sectionId: string, searchCriteria?: SearchCriteria): void {
    const hadPriorData = this.picklistCountsCache()[sectionId] !== undefined;
    const request: GroupedProjectsRequest = {
      search: searchCriteria,
      pagination: {
        type: 'offset',
        pageIndex: 0,
        pageSize: 500,
      },
      grouping: {
        groupBy: [{ field: apiField }],
        includeItems: false,
      },
    };

    this.projectsService
      .getProjectGrouping(request, 'projects.filter-panel')
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          const counts: Record<string, number> = {};
          response.data.forEach((group) => {
            const value = group.groupKey[0]?.value ?? '';
            if (value) {
              counts[value] = group.itemCount;
            }
          });
          this.picklistCountsCache.update((cache) => ({ ...cache, [sectionId]: counts }));
        },
        error: () => {
          if (!hadPriorData) {
            this.picklistCountsCache.update((cache) => ({ ...cache, [sectionId]: {} }));
          }
        },
      });
  }

  /**
   * Re-fetches every already-loaded accordion section with full cascading search criteria.
   * Each section excludes its own filter so counts reflect "what you could further narrow by".
   */
  private refreshCachedSections(): void {
    for (const section of PICKLIST_SECTION_CONFIG) {
      if (this.picklistCountsCache()[section.id] !== undefined) {
        this.fetchPicklistCounts(section.apiField, section.id, this.buildSearchCriteriaExcluding(section.id));
      }
    }

    for (const section of UNIQUE_SECTION_CONFIG) {
      if (this.uniqueSectionOptionsCache()[section.id] !== undefined) {
        this.fetchUniqueOptions(section.apiField, section.id, this.buildSearchCriteriaExcluding(section.id));
      }
    }
  }

  /**
   * Builds a SearchCriteria that combines the current keyword search with all active filter
   * selections EXCEPT the given section. This gives each section cascading counts � i.e.,
   * "how many projects match all other active filters" for each of its own options.
   */
  private buildSearchCriteriaExcluding(excludeSectionId: string): SearchCriteria | undefined {
    const keyword = this.searchCriteria()?.keyword;
    const activeFilters = this.filterState();

    // Maps internal section IDs to the lowercase API filter field names
    const sectionToApiFilterField: Record<string, string> = {
      status: 'status',
      projectType: 'projecttype',
      assignedShop: 'assignedshop',
      tags: 'tags',
    };

    const conditions: FilterElement[] = [];

    for (const [sectionId, values] of Object.entries(activeFilters)) {
      if (sectionId === excludeSectionId || values.length === 0) {
        continue;
      }
      const apiField = sectionToApiFilterField[sectionId];
      if (!apiField) {
        continue;
      }
      const cleanValues = values.filter((v: string) => v !== '');
      const hasBlank = cleanValues.length !== values.length;
      if (hasBlank) {
        const blankCondition: FilterElement = { field: apiField, operator: 'isBlank' };
        if (cleanValues.length > 0) {
          // Pass non-empty values with 'eq' and also match blank/null fields via 'isBlank'
          conditions.push({
            group: 'OR',
            conditions: [{ field: apiField, operator: 'eq', values: cleanValues }, blankCondition],
          });
        } else {
          conditions.push(blankCondition);
        }
      } else {
        conditions.push({ field: apiField, operator: 'eq', values: cleanValues });
      }
    }

    // Include due date filter
    const dateFrom = this.dueDateFrom();
    const dateTo = this.dueDateTo();
    if (dateFrom && dateTo) {
      conditions.push({ field: 'estimatedcompletion', operator: 'between', values: [dateFrom, dateTo] });
    } else if (dateFrom) {
      conditions.push({ field: 'estimatedcompletion', operator: 'gte', values: [dateFrom] });
    } else if (dateTo) {
      conditions.push({ field: 'estimatedcompletion', operator: 'lte', values: [dateTo] });
    }

    const filters: FilterGroup | undefined = conditions.length > 0 ? { group: 'AND', conditions } : undefined;

    if (!keyword && !filters) {
      return undefined;
    }

    return { keyword, filters };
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
            section.id,
            section.showZeroCountOptions
          ),
        collapseOnSelect: false,
      })
    );

    return [...picklistDefinitions, ...uniqueDefinitions];
  }

  private getPicklist(key: PicklistKey): Array<{ value: string; label: string }> {
    switch (key) {
      case 'statusPicklist':
        return this.statusPicklist();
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

    if (event.expanded) {
      const criteria = this.buildSearchCriteriaExcluding(event.sectionId);

      const uniqueSection = UNIQUE_SECTION_CONFIG.find((s) => s.id === event.sectionId);
      if (uniqueSection && this.uniqueSectionOptionsCache()[event.sectionId] === undefined) {
        this.fetchUniqueOptions(uniqueSection.apiField, event.sectionId, criteria);
      }

      const picklistSection = PICKLIST_SECTION_CONFIG.find((s) => s.id === event.sectionId);
      if (picklistSection && this.picklistCountsCache()[event.sectionId] === undefined) {
        this.fetchPicklistCounts(picklistSection.apiField, event.sectionId, criteria);
      }
    }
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
        const rawLabel = option?.label || value;
        const displayLabel = value === '' ? this.translocoService.translate('projects.filter.none') : rawLabel;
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
      const [fy, fm, fd] = fromDate.split('-').map(Number);
      const fromDateObj = new Date(fy, fm - 1, fd);
      // Only create chip if date is valid
      if (!isNaN(fromDateObj.getTime())) {
        const formattedFrom = fromDateObj.toLocaleDateString(navigator.language, {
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
      const [ty, tm, td] = toDate.split('-').map(Number);
      const toDateObj = new Date(ty, tm - 1, td);
      // Only create chip if date is valid
      if (!isNaN(toDateObj.getTime())) {
        const formattedTo = toDateObj.toLocaleDateString(navigator.language, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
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
