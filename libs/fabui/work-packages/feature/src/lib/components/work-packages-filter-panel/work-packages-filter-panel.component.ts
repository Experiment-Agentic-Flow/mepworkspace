import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  ActiveFilterChip,
  countByAccessor,
  DateFilterChangeEvent,
  FilterChangeEvent,
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterSelectAllEvent,
  SectionExpandedChangeEvent,
} from '@hcworkspace/fabui/shared/filter-panel';
import { SettingsFacade } from '@hcworkspace/fabui/shared/settings/data-access';
import { Workshop } from '@hcworkspace/fabui/shared/settings/models';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import {
  FilterGroup,
  IWorkPackage,
  SearchCriteria,
  STATUS_CONFIG,
  WorkPackageStatus,
} from '@hcworkspace/fabui/work-packages/models';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { combineLatest, debounceTime, skip, take } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import {
  buildGroupedWorkPackagesRequest,
  buildWorkPackageFilterGroup,
  buildWorkPackageFilterStateFromGroup,
  mapGroupedWorkPackageOptions,
  matchesParsedWorkPackageDateRange,
  mergeSelectedFilterOptions,
  prepareWorkPackageDateRange,
  WorkPackageDateRange,
  WorkPackageFilterOption,
} from './work-packages-filter-panel.adapter';
import { WORK_PACKAGE_DATE_SECTION_CONFIG, WORK_PACKAGE_SECTION_IDS } from './work-packages-filter-panel.config';

const SECTION_STATUS = WORK_PACKAGE_SECTION_IDS.status;
const SECTION_WORKSHOP = WORK_PACKAGE_SECTION_IDS.workshop;
const SECTION_DUE_DATE = WORK_PACKAGE_SECTION_IDS.dueDate;
const SECTION_VDC_DUE_DATE = WORK_PACKAGE_SECTION_IDS.vdcDueDate;
const SECTION_FAB_START = WORK_PACKAGE_SECTION_IDS.fabricationStartDate;
const SECTION_TAGS = WORK_PACKAGE_SECTION_IDS.tags;
const SECTION_PROJECT = WORK_PACKAGE_SECTION_IDS.project;

@Component({
  selector: 'fabui-work-packages-filter-panel',
  standalone: true,
  imports: [TranslocoModule, FilterPanelComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-packages-filter-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterPanelComponent implements OnInit {
  private readonly settingsFacade = inject(SettingsFacade);
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly translocoService = inject(TranslocoService);

  readonly viewMode = input<'table' | 'group'>('table');
  readonly workPackages = input<IWorkPackage[]>([]);
  readonly keywordSearchCriteria = input<SearchCriteria | undefined>(undefined);
  readonly filterGroup = input<FilterGroup | undefined>(undefined);

  readonly filterChanged = output<FilterChangeEvent>();
  readonly selectAllChanged = output<FilterSelectAllEvent>();
  readonly dateChanged = output<DateFilterChangeEvent>();
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly cleared = output<void>();
  readonly filterGroupChanged = output<FilterGroup | undefined>();

  private readonly selectedValues = signal<Record<string, string[]>>({});
  private readonly dateSections = signal<Record<string, WorkPackageDateRange>>({
    [SECTION_DUE_DATE]: { dateFrom: null, dateTo: null },
    [SECTION_VDC_DUE_DATE]: { dateFrom: null, dateTo: null },
    [SECTION_FAB_START]: { dateFrom: null, dateTo: null },
  });

  private readonly workshops = signal<Workshop[]>([]);
  private readonly projectNamesById = signal<Record<string, string>>({});

  private readonly sectionExpandedStates = signal<Record<string, boolean>>({});
  private readonly optionCountsCache = signal<Record<string, Record<string, number>>>({});
  private readonly sectionOptionsCache = signal<Record<string, WorkPackageFilterOption[]>>({});
  private readonly projectOptionsCache = signal<WorkPackageFilterOption[] | undefined>(undefined);
  private readonly statusOrderByValue = new Map<string, number>(
    Object.values(WorkPackageStatus).map((status, index) => [status, index])
  );
  readonly mainSearchTerm = signal<string>('');

  readonly filterConfig = computed<FilterPanelConfig>(() => {
    const selected = this.selectedValues();
    const dates = this.dateSections();

    const sections: FilterSectionConfig[] = [
      this.buildStatusSection(selected[SECTION_STATUS] ?? []),
      this.buildWorkshopSection(selected[SECTION_WORKSHOP] ?? []),
      ...WORK_PACKAGE_DATE_SECTION_CONFIG.map(({ id, title }) => this.buildDateSection(id, title, dates[id])),
      this.buildProjectSection(selected[SECTION_PROJECT] ?? []),
      this.buildTagsSection(selected[SECTION_TAGS] ?? []),
    ];

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
    };
  });

  readonly activeChips = computed<ActiveFilterChip[]>(() => {
    const selected = this.selectedValues();
    const dates = this.dateSections();
    const chips: ActiveFilterChip[] = [];

    for (const [sectionId, values] of Object.entries(selected)) {
      for (const value of values) {
        chips.push({
          id: `${sectionId}-${value}`,
          sectionId,
          value,
          displayLabel: this.resolveDisplayLabel(sectionId, value),
        });
      }
    }

    for (const [sectionId, range] of Object.entries(dates)) {
      if (range.dateFrom || range.dateTo) {
        chips.push({
          id: `${sectionId}-range`,
          sectionId,
          value: `${range.dateFrom ?? ''}|${range.dateTo ?? ''}`,
          displayLabel: this.formatDateRangeLabel(range.dateFrom, range.dateTo),
        });
      }
    }

    return chips;
  });

  constructor() {
    this.settingsFacade.workshops$.pipe(takeUntilDestroyed()).subscribe((ws) => this.workshops.set(ws));
    toObservable(this.workPackages)
      .pipe(takeUntilDestroyed())
      .subscribe((items) => {
        if (items.length === 0) {
          return;
        }
        this.projectNamesById.update((current) => {
          const next = { ...current };
          for (const item of items) {
            next[item.project.id] = item.project.name;
          }
          return next;
        });
      });

    combineLatest([
      toObservable(this.selectedValues),
      toObservable(this.dateSections),
      toObservable(this.keywordSearchCriteria),
    ])
      .pipe(skip(1), debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.refreshLoadedSections());
  }

  ngOnInit(): void {
    this.hydrateFromFilterGroup(this.filterGroup());
    this.settingsFacade.getWorkshops();
  }

  private hydrateFromFilterGroup(group: FilterGroup | undefined): void {
    const state = buildWorkPackageFilterStateFromGroup(group);
    this.selectedValues.set(this.normalizeSelectedValues(state.selectedValues));
    this.dateSections.set({
      [SECTION_DUE_DATE]: state.dateSections[SECTION_DUE_DATE] ?? { dateFrom: null, dateTo: null },
      [SECTION_VDC_DUE_DATE]: state.dateSections[SECTION_VDC_DUE_DATE] ?? { dateFrom: null, dateTo: null },
      [SECTION_FAB_START]: state.dateSections[SECTION_FAB_START] ?? { dateFrom: null, dateTo: null },
    });
  }

  onFilterChanged(event: FilterChangeEvent): void {
    const normalizedEvent =
      event.sectionId === SECTION_STATUS
        ? { ...event, value: this.normalizeStatusValue(event.value) }
        : event;

    if (normalizedEvent.sectionId === SECTION_STATUS && !this.isSupportedStatus(normalizedEvent.value)) {
      return;
    }

    this.selectedValues.update((current) => {
      const values = current[normalizedEvent.sectionId] ?? [];
      const next = normalizedEvent.selected
        ? values.includes(normalizedEvent.value)
          ? values
          : [...values, normalizedEvent.value]
        : values.filter((v) => v !== normalizedEvent.value);
      return { ...current, [normalizedEvent.sectionId]: next };
    });
    this.filterChanged.emit(normalizedEvent);
    this.emitFilterGroup();
  }

  onSelectAllChanged(event: FilterSelectAllEvent): void {
    if (event.selectAll) {
      const section = this.filterConfig().sections.find((s) => s.id === event.sectionId);
      if (section) {
        this.selectedValues.update((current) => ({
          ...current,
          [event.sectionId]: section.options.filter((o) => !o.disabled).map((o) => o.value),
        }));
      }
    } else {
      this.selectedValues.update((current) => ({ ...current, [event.sectionId]: [] }));
    }

    this.selectAllChanged.emit(event);
    this.emitFilterGroup();
  }

  onDateChanged(event: DateFilterChangeEvent): void {
    this.dateSections.update((current) => ({
      ...current,
      [event.sectionId]: { dateFrom: event.dateFrom, dateTo: event.dateTo },
    }));
    this.dateChanged.emit(event);
    this.emitFilterGroup();
  }

  onChipRemoved(chip: ActiveFilterChip): void {
    if (chip.sectionId in this.dateSections()) {
      this.dateSections.update((current) => ({
        ...current,
        [chip.sectionId]: { dateFrom: null, dateTo: null },
      }));
      this.dateChanged.emit({ sectionId: chip.sectionId, dateFrom: null, dateTo: null });
    } else {
      const chipValue = chip.sectionId === SECTION_STATUS ? this.normalizeStatusValue(chip.value) : chip.value;
      this.selectedValues.update((current) => ({
        ...current,
        [chip.sectionId]: (current[chip.sectionId] ?? []).filter((v) => v !== chipValue),
      }));
      this.filterChanged.emit({ sectionId: chip.sectionId, value: chipValue, selected: false });
    }

    this.chipRemoved.emit(chip);
    this.emitFilterGroup();
  }

  onClearAll(): void {
    this.selectedValues.set({});
    this.dateSections.set({
      [SECTION_DUE_DATE]: { dateFrom: null, dateTo: null },
      [SECTION_VDC_DUE_DATE]: { dateFrom: null, dateTo: null },
      [SECTION_FAB_START]: { dateFrom: null, dateTo: null },
    });
    this.cleared.emit();
    this.filterGroupChanged.emit(undefined);
  }

  onSectionExpandedChanged(event: SectionExpandedChangeEvent): void {
    this.sectionExpandedStates.update((current) => ({
      ...current,
      [event.sectionId]: event.expanded,
    }));

    if (!event.expanded) {
      return;
    }

    switch (event.sectionId) {
      case SECTION_STATUS:
        this.fetchGroupedSectionOptions(
          SECTION_STATUS,
          'status',
          this.buildGroupedSearchCriteriaExcluding(SECTION_STATUS)
        );
        break;
      case SECTION_WORKSHOP:
        this.fetchGroupedSectionOptions(
          SECTION_WORKSHOP,
          'workshop.name',
          this.buildGroupedSearchCriteriaExcluding(SECTION_WORKSHOP)
        );
        break;
      case SECTION_TAGS:
        this.fetchGroupedSectionOptions(SECTION_TAGS, 'tags', this.buildGroupedSearchCriteriaExcluding(SECTION_TAGS));
        break;
      case SECTION_PROJECT:
        this.fetchProjectOptions(this.buildGroupedSearchCriteriaExcluding(SECTION_PROJECT));
        break;
      default:
        break;
    }
  }

  private emitFilterGroup(): void {
    this.filterGroupChanged.emit(this.buildFilterGroup());
  }

  private buildFilterGroup(): FilterGroup | undefined {
    return buildWorkPackageFilterGroup(this.selectedValues(), this.dateSections());
  }

  private buildStatusSection(selected: string[]): FilterSectionConfig {
    const normalizedSelected = this.normalizeStatusSelection(selected);
    const cachedOptions = this.sectionOptionsCache()[SECTION_STATUS];
    const options = cachedOptions ?? this.getLocalStatusOptions();
    const mergedOptions = mergeSelectedFilterOptions(options, normalizedSelected, (value) =>
      this.resolveDisplayLabel(SECTION_STATUS, value)
    );

    return {
      id: SECTION_STATUS,
      title: 'Status',
      sectionType: 'checkbox',
      options: this.sortStatusOptionsByEnumOrder(mergedOptions),
      selectedValues: normalizedSelected,
      preserveInputOrder: true,
      expanded: this.sectionExpandedStates()[SECTION_STATUS] ?? false,
    };
  }

  private buildWorkshopSection(selected: string[]): FilterSectionConfig {
    const cachedOptions = this.sectionOptionsCache()[SECTION_WORKSHOP];
    const options = cachedOptions ?? this.getLocalWorkshopOptions();

    return {
      id: SECTION_WORKSHOP,
      title: 'Workshop',
      sectionType: 'checkbox',
      options: mergeSelectedFilterOptions(options, selected, (value) =>
        this.resolveDisplayLabel(SECTION_WORKSHOP, value)
      ),
      selectedValues: selected,
      expanded: this.sectionExpandedStates()[SECTION_WORKSHOP] ?? false,
    };
  }

  private buildDateSection(
    id: string,
    title: string,
    range: { dateFrom: string | null; dateTo: string | null }
  ): FilterSectionConfig {
    return {
      id,
      title,
      sectionType: 'date',
      options: [],
      selectedValues: [],
      expanded: this.sectionExpandedStates()[id] ?? false,
      dateFrom: range.dateFrom,
      dateTo: range.dateTo,
    };
  }

  private buildTagsSection(selected: string[]): FilterSectionConfig {
    const cachedOptions = this.sectionOptionsCache()[SECTION_TAGS];
    const options = cachedOptions ?? this.getLocalTagOptions();

    return {
      id: SECTION_TAGS,
      title: 'Tags',
      sectionType: 'checkbox',
      showSearch: true,
      options: mergeSelectedFilterOptions(options, selected, (value) => this.resolveDisplayLabel(SECTION_TAGS, value)),
      selectedValues: selected,
      expanded: this.sectionExpandedStates()[SECTION_TAGS] ?? false,
    };
  }

  private getLocalTagCounts(): Record<string, number> {
    const counts: Record<string, number> = {};

    for (const workPackage of this.getCascadedWorkPackagesExcluding(SECTION_TAGS)) {
      for (const tag of workPackage.tags ?? []) {
        counts[tag] = (counts[tag] ?? 0) + 1;
      }
    }

    return counts;
  }

  private buildProjectSection(selected: string[]): FilterSectionConfig {
    const cachedOptions = this.projectOptionsCache();
    const counts = this.optionCountsCache()[SECTION_PROJECT] ?? this.getLocalCountsForSection(SECTION_PROJECT);
    const options = cachedOptions
      ? [...cachedOptions]
      : this.getUniqueProjects()
          .filter((project) => (counts[project.value] ?? 0) > 0)
          .map((project) => ({
            value: project.value,
            label: project.label,
            count: counts[project.value] ?? 0,
          }));
    const optionValues = new Set(options.map((option) => option.value));

    for (const value of selected) {
      if (!optionValues.has(value)) {
        options.push({ value, label: this.resolveDisplayLabel(SECTION_PROJECT, value), count: 0 });
        optionValues.add(value);
      }
    }

    return {
      id: SECTION_PROJECT,
      title: 'Project',
      sectionType: 'checkbox',
      showSearch: true,
      options,
      selectedValues: selected,
      expanded: this.sectionExpandedStates()[SECTION_PROJECT] ?? false,
    };
  }

  private getUniqueProjects(): { value: string; label: string }[] {
    const seen = new Set<string>();
    const options: { value: string; label: string }[] = [];
    for (const wp of this.workPackages()) {
      if (!seen.has(wp.project.id)) {
        seen.add(wp.project.id);
        options.push({ value: wp.project.id, label: wp.project.name });
      }
    }
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }

  private getLocalCountsForSection(sectionId: string): Record<string, number> {
    const workPackages = this.getCascadedWorkPackagesExcluding(sectionId);

    switch (sectionId) {
      case SECTION_STATUS:
        return countByAccessor(workPackages, (workPackage) => workPackage.status);
      case SECTION_WORKSHOP:
        return countByAccessor(workPackages, (workPackage) => workPackage.workshop?.id ?? null);
      case SECTION_PROJECT:
        return countByAccessor(workPackages, (workPackage) => workPackage.project.id);
      default:
        return {};
    }
  }

  private fetchProjectOptions(searchCriteria?: SearchCriteria): void {
    const nameToId = new Map<string, string>();
    const currentProjectNamesById = this.projectNamesById();
    const currentWorkPackages = this.workPackages();

    for (const [id, name] of Object.entries(currentProjectNamesById)) {
      if (!nameToId.has(name)) {
        nameToId.set(name, id);
      }
    }

    for (const workPackage of currentWorkPackages) {
      if (!nameToId.has(workPackage.project.name)) {
        nameToId.set(workPackage.project.name, workPackage.project.id);
      }
    }

    const request = buildGroupedWorkPackagesRequest(searchCriteria, 'project.name');

    this.workPackagesService
      .getWorkPackageGrouping(request, 'work-packages.filter-panel')
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          const projectNames: Record<string, string> = {};
          const options = (response.data ?? [])
            .map((group) => {
              const label = group.groupKey?.find((key) => key.field === 'project.name')?.value ?? '';
              const id = label ? (nameToId.get(label) ?? '') : '';

              if (!id || !label) {
                return undefined;
              }

              projectNames[id] = label;
              return {
                value: id,
                label,
                count: group.itemCount ?? 0,
              };
            })
            .filter((option): option is { value: string; label: string; count: number } => !!option)
            .sort((left, right) => left.label.localeCompare(right.label));

          if (Object.keys(projectNames).length > 0) {
            this.projectNamesById.update((current) => ({ ...current, ...projectNames }));
          }

          this.projectOptionsCache.set(options);
        },
      });
  }

  private fetchGroupedSectionOptions(sectionId: string, apiField: string, searchCriteria?: SearchCriteria): void {
    const request = buildGroupedWorkPackagesRequest(searchCriteria, apiField);

    this.workPackagesService
      .getWorkPackageGrouping(request, 'work-packages.filter-panel')
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          const options =
            sectionId === SECTION_WORKSHOP
              ? this.mapGroupedWorkshopOptions(response.data)
              : sectionId === SECTION_STATUS
                ? this.mapGroupedStatusOptions(response.data)
              : mapGroupedWorkPackageOptions(response.data, (value) => this.resolveDisplayLabel(sectionId, value));

          this.sectionOptionsCache.update((current) => ({
            ...current,
            [sectionId]: options,
          }));
        },
      });
  }

  private mapGroupedStatusOptions(
    groups: { groupKey: Array<{ field: string; value: string }>; itemCount: number }[] | undefined
  ): WorkPackageFilterOption[] {
    const counts = new Map<string, number>();

    for (const group of groups ?? []) {
      const rawStatus = group.groupKey?.find((key) => key.field === 'status')?.value ?? '';
      const normalizedStatus = this.normalizeStatusValue(rawStatus);
      if (!this.isSupportedStatus(normalizedStatus)) {
        continue;
      }

      counts.set(normalizedStatus, (counts.get(normalizedStatus) ?? 0) + (group.itemCount ?? 0));
    }

    const options = Array.from(counts.entries())
      .map(([value, count]) => ({
        value,
        label: this.resolveStatusLabel(value),
        count,
      }));

    return this.sortStatusOptionsByEnumOrder(options);
  }

  private mapGroupedWorkshopOptions(
    groups: { groupKey: Array<{ field: string; value: string }>; itemCount: number }[] | undefined
  ): WorkPackageFilterOption[] {
    const workshopByName = new Map<string, Workshop>();

    for (const workshop of this.workshops()) {
      if (!workshopByName.has(workshop.name)) {
        workshopByName.set(workshop.name, workshop);
      }
    }

    return (groups ?? [])
      .map((group) => {
        const name = group.groupKey?.find((key) => key.field === 'workshop.name')?.value ?? '';
        if (!name) {
          return undefined;
        }

        const workshop = workshopByName.get(name);
        if (!workshop) {
          return undefined;
        }

        return {
          value: workshop.id,
          label: workshop.name,
          count: group.itemCount ?? 0,
        };
      })
      .filter((option): option is WorkPackageFilterOption => !!option)
      .sort((left, right) => left.label.localeCompare(right.label));
  }

  private getLocalStatusOptions(): WorkPackageFilterOption[] {
    const statuses = Object.values(WorkPackageStatus).filter((status) => this.isSupportedStatus(status));
    const counts = this.getLocalCountsForSection(SECTION_STATUS);

    return statuses.map((status) => ({
      value: status,
      label: this.resolveStatusLabel(status),
      count: counts[status] ?? 0,
    }));
  }

  private getLocalWorkshopOptions(): WorkPackageFilterOption[] {
    const counts = this.getLocalCountsForSection(SECTION_WORKSHOP);

    return this.workshops()
      .filter((workshop) => (counts[workshop.id] ?? 0) > 0)
      .map((workshop) => ({
        value: workshop.id,
        label: workshop.name,
        count: counts[workshop.id] ?? 0,
      }))
      .sort((left, right) => left.label.localeCompare(right.label));
  }

  private getLocalTagOptions(): WorkPackageFilterOption[] {
    const counts = this.getLocalTagCounts();

    return Object.keys(counts)
      .filter((tag) => counts[tag] > 0)
      .sort((left, right) => left.localeCompare(right))
      .map((tag) => ({
        value: tag,
        label: tag,
        count: counts[tag] ?? 0,
      }));
  }

  private getCascadedWorkPackagesExcluding(excludeSectionId: string): IWorkPackage[] {
    const selected = this.selectedValues();
    const dates = this.dateSections();
    const dueDateRange = prepareWorkPackageDateRange(dates[SECTION_DUE_DATE]);
    const vdcDueDateRange = prepareWorkPackageDateRange(dates[SECTION_VDC_DUE_DATE]);
    const fabricationStartRange = prepareWorkPackageDateRange(dates[SECTION_FAB_START]);

    return this.workPackages().filter((workPackage) => {
      if (excludeSectionId !== SECTION_STATUS) {
        const statusValues = selected[SECTION_STATUS] ?? [];
        if (statusValues.length > 0 && !statusValues.includes(workPackage.status)) {
          return false;
        }
      }

      if (excludeSectionId !== SECTION_WORKSHOP) {
        const workshopValues = selected[SECTION_WORKSHOP] ?? [];
        if (
          workshopValues.length > 0 &&
          (!workPackage.workshop?.id || !workshopValues.includes(workPackage.workshop.id))
        ) {
          return false;
        }
      }

      if (excludeSectionId !== SECTION_PROJECT) {
        const projectValues = selected[SECTION_PROJECT] ?? [];
        if (projectValues.length > 0 && !projectValues.includes(workPackage.project.id)) {
          return false;
        }
      }

      if (excludeSectionId !== SECTION_TAGS) {
        const tagValues = selected[SECTION_TAGS] ?? [];
        if (tagValues.length > 0 && !tagValues.some((tag) => (workPackage.tags ?? []).includes(tag))) {
          return false;
        }
      }

      return (
        matchesParsedWorkPackageDateRange(workPackage.dueDate, dueDateRange) &&
        matchesParsedWorkPackageDateRange(workPackage.vdcDueDate, vdcDueDateRange) &&
        matchesParsedWorkPackageDateRange(workPackage.fabricationStartDate, fabricationStartRange)
      );
    });
  }

  private refreshLoadedSections(): void {
    const expanded = this.sectionExpandedStates();

    if (expanded[SECTION_STATUS]) {
      this.fetchGroupedSectionOptions(
        SECTION_STATUS,
        'status',
        this.buildGroupedSearchCriteriaExcluding(SECTION_STATUS)
      );
    }

    if (expanded[SECTION_WORKSHOP]) {
      this.fetchGroupedSectionOptions(
        SECTION_WORKSHOP,
        'workshop.name',
        this.buildGroupedSearchCriteriaExcluding(SECTION_WORKSHOP)
      );
    }

    if (expanded[SECTION_TAGS]) {
      this.fetchGroupedSectionOptions(SECTION_TAGS, 'tags', this.buildGroupedSearchCriteriaExcluding(SECTION_TAGS));
    }

    if (expanded[SECTION_PROJECT]) {
      this.fetchProjectOptions(this.buildGroupedSearchCriteriaExcluding(SECTION_PROJECT));
    }
  }

  private buildGroupedSearchCriteriaExcluding(excludeSectionId: string): SearchCriteria | undefined {
    const keyword = this.keywordSearchCriteria()?.keyword;
    const conditions =
      buildWorkPackageFilterGroup(this.selectedValues(), this.dateSections(), excludeSectionId)?.conditions ?? [];
    const filters = conditions.length > 0 ? ({ group: 'AND', conditions } as FilterGroup) : undefined;

    if (!keyword && !filters) {
      return undefined;
    }

    return {
      ...(keyword ? { keyword } : {}),
      ...(filters ? { filters } : {}),
    };
  }

  private resolveDisplayLabel(sectionId: string, value: string): string {
    switch (sectionId) {
      case SECTION_STATUS:
        return this.resolveStatusLabel(value);
      case SECTION_WORKSHOP: {
        const workshop = this.workshops().find((w) => w.id === value);
        return workshop?.name ?? value;
      }
      case SECTION_PROJECT: {
        return (
          this.projectOptionsCache()?.find((option) => option.value === value)?.label ??
          this.projectNamesById()[value] ??
          value
        );
      }
      default:
        return value;
    }
  }

  private resolveStatusLabel(status: string): string {
    const normalizedStatus = this.normalizeStatusValue(status);
    if (!normalizedStatus) {
      return status;
    }
    const translationKey = `workPackages.status.${normalizedStatus}`;
    const translated = this.translocoService.translate(translationKey);
    return translated === translationKey ? status : translated;
  }

  private normalizeSelectedValues(selectedValues: Record<string, string[]>): Record<string, string[]> {
    return {
      ...selectedValues,
      [SECTION_STATUS]: this.normalizeStatusSelection(selectedValues[SECTION_STATUS] ?? []),
    };
  }

  private normalizeStatusSelection(values: string[]): string[] {
    const normalizedValues: string[] = [];
    const seen = new Set<string>();

    for (const value of values) {
      const normalizedValue = this.normalizeStatusValue(value);
      if (!this.isSupportedStatus(normalizedValue) || seen.has(normalizedValue)) {
        continue;
      }

      seen.add(normalizedValue);
      normalizedValues.push(normalizedValue);
    }

    return normalizedValues;
  }

  private normalizeStatusValue(status: string | null | undefined): string {
    return (status ?? '').trim().toLowerCase();
  }

  private isSupportedStatus(status: string | null | undefined): status is WorkPackageStatus {
    return Object.values(WorkPackageStatus).includes(this.normalizeStatusValue(status) as WorkPackageStatus);
  }

  private sortStatusOptionsByEnumOrder(options: WorkPackageFilterOption[]): WorkPackageFilterOption[] {
    const unknownStatusOrder = Number.MAX_SAFE_INTEGER;

    return [...options].sort((left, right) => {
      const leftOrder = this.statusOrderByValue.get(left.value) ?? unknownStatusOrder;
      const rightOrder = this.statusOrderByValue.get(right.value) ?? unknownStatusOrder;

      if (leftOrder !== rightOrder) {
        return leftOrder - rightOrder;
      }

      return left.label.localeCompare(right.label);
    });
  }

  private formatDateRangeLabel(dateFrom: string | null, dateTo: string | null): string {
    if (dateFrom && dateTo) {
      return `${dateFrom} - ${dateTo}`;
    }
    if (dateFrom) {
      return `From ${dateFrom}`;
    }
    if (dateTo) {
      return `To ${dateTo}`;
    }
    return '';
  }
}
