import { ChangeDetectionStrategy, Component, signal, output, computed, input, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FilterPanelConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  ActiveFilterChip,
  ActiveFiltersBarComponent,
  FilterSectionComponent,
  FilterDateSectionComponent,
} from '@hcworkspace/fabui-design/shared/feature';
import {
  ModusWcTextInputComponent,
  ModusWcCollapseComponent,
  ModusWcInputLabelComponent,
  ModusWcRadioComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  WorkPackageFilter,
  WorkPackageStatus,
  DueDateRange,
  Material,
  STATUS_CONFIG,
  MATERIAL_COLORS,
  MOCK_PROJECTS,
  WorkPackagesService,
  getAllTagsFromPackages,
  getAllWorkPackageGroupNamesFromPackages,
} from '@hcworkspace/fabui-design/work-packages/data-access';

/**
 * WorkPackagesFilterPanelContentComponent - Filter content for the work packages side panel
 * Uses the standardized filter panel pattern with FilterSectionComponent and ActiveFiltersBarComponent
 */
@Component({
  selector: 'fabui-work-packages-filter-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcTextInputComponent,
    ModusWcCollapseComponent,
    ModusWcInputLabelComponent,
    ModusWcRadioComponent,
    ActiveFiltersBarComponent,
    FilterSectionComponent,
    FilterDateSectionComponent,
  ],
  templateUrl: './work-packages-filter-panel-content.component.html',
  styleUrls: ['./work-packages-filter-panel-content.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesFilterPanelContentComponent {
  private readonly wpService = inject(WorkPackagesService);

  // Inputs
  readonly currentFilter = input<WorkPackageFilter>({});
  /** When true, hides the Project filter section (e.g. when already scoped to a single project) */
  readonly hideProjectFilter = input<boolean>(false);
  /** When false, hide shop-operations facets for external profiles. */
  readonly showAdvancedFilters = input<boolean>(true);

  // Outputs
  readonly filterChange = output<WorkPackageFilter>();
  readonly closeRequested = output<void>();

  // Internal filter state - tracks selected values per section
  private filterState = signal<Record<string, string[]>>({});
  private initialized = false;

  // Main search term for filtering sections
  readonly mainSearchTerm = signal<string>('');

  // Package ID search filter
  readonly packageIdSearch = signal<string>('');

  // Released to Shop filter: 'yes' | 'no' | undefined (all)
  readonly releasedToShopFilter = signal<'yes' | 'no' | undefined>(undefined);

  // Assignment status filter: 'assigned' | 'unassigned' | undefined (all)
  readonly assignmentFilter = signal<'assigned' | 'unassigned' | undefined>(undefined);

  // Due date range preset (from dashboard navigation)
  readonly dueDateRangeFilter = signal<DueDateRange | undefined>(undefined);

  // Date range state for Due Date filter
  readonly needByDateFrom = signal<string | null>(null);
  readonly needByDateTo = signal<string | null>(null);

  // VDC Due Date range
  readonly vdcDueDateFrom = signal<string | null>(null);
  readonly vdcDueDateTo = signal<string | null>(null);

  // Fabrication Start Date range
  readonly fabStartDateFrom = signal<string | null>(null);
  readonly fabStartDateTo = signal<string | null>(null);

  constructor() {
    // Initialize internal state from currentFilter input
    effect(
      () => {
        const filter = this.currentFilter();
        if (filter && !this.initialized) {
          this.initialized = true;
          const initialState: Record<string, string[]> = {};

          initialState['project'] = filter.projectIds || [];
          initialState['status'] = filter.statuses || [];
          initialState['material'] = filter.materials || [];
          initialState['workshop'] = filter.workshopSlugs || [];
          initialState['workArea'] = filter.workAreaSlugs || [];
          initialState['tags'] = filter.tags || [];
          initialState['group'] = filter.groupNames || [];
          initialState['projectType'] = filter.projectTypes || [];
          initialState['generalContractor'] = filter.generalContractors || [];
          initialState['projectManager'] = filter.projectManagers || [];
          initialState['foreman'] = filter.foremen || [];
          initialState['superintendent'] = filter.superintendents || [];

          this.filterState.set(initialState);

          // Initialize package ID search if present
          if (filter.packageIdSearch) {
            this.packageIdSearch.set(filter.packageIdSearch);
          }

          // Initialize due date range preset if present (from dashboard navigation)
          if (filter.dueDateRange) {
            this.dueDateRangeFilter.set(filter.dueDateRange);
          }

          // Initialize date range if present
          if (filter.needByDateFrom) {
            const fromDate = new Date(filter.needByDateFrom);
            this.needByDateFrom.set(!isNaN(fromDate.getTime()) ? filter.needByDateFrom : null);
          }
          if (filter.needByDateTo) {
            const toDate = new Date(filter.needByDateTo);
            this.needByDateTo.set(!isNaN(toDate.getTime()) ? filter.needByDateTo : null);
          }

          // Initialize VDC Due Date range
          if (filter.vdcDueDateFrom) {
            this.vdcDueDateFrom.set(filter.vdcDueDateFrom);
          }
          if (filter.vdcDueDateTo) {
            this.vdcDueDateTo.set(filter.vdcDueDateTo);
          }

          // Initialize Fabrication Start Date range
          if (filter.fabricationStartDateFrom) {
            this.fabStartDateFrom.set(filter.fabricationStartDateFrom);
          }
          if (filter.fabricationStartDateTo) {
            this.fabStartDateTo.set(filter.fabricationStartDateTo);
          }

          // Initialize released to shop filter
          if (filter.isReleasedToShop !== undefined) {
            this.releasedToShopFilter.set(filter.isReleasedToShop ? 'yes' : 'no');
          }

          // Initialize assignment filter
          if (filter.isAssigned !== undefined) {
            this.assignmentFilter.set(filter.isAssigned ? 'assigned' : 'unassigned');
          }
        }
      },
      { allowSignalWrites: true }
    );

    // Keep status checkboxes in sync when the table filter changes via the parent (not board chips).
    effect(
      () => {
        if (!this.initialized) return;

        const externalStatuses = this.currentFilter().statuses ?? [];
        const currentStatuses = this.filterState()['status'] ?? [];
        if (!this.sameStringArrays(currentStatuses, externalStatuses)) {
          this.filterState.update((state) => ({
            ...state,
            status: externalStatuses,
          }));
        }
      },
      { allowSignalWrites: true }
    );
  }

  private sameStringArrays(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort();
    const sortedB = [...b].sort();
    return sortedA.every((value, index) => value === sortedB[index]);
  }

  // Filter panel configuration - computed from current filter state
  filterConfig = computed<FilterPanelConfig>(() => {
    const state = this.filterState();

    // Build filter sections
    const sections = [];

    // Project Filter (hidden when already scoped to a single project)
    if (!this.hideProjectFilter()) {
      const projectOptions = MOCK_PROJECTS.map((project) => ({
        value: project.id,
        label: project.name,
      }));

      sections.push({
        id: 'project',
        title: 'Project',
        options: projectOptions,
        selectedValues: state['project'] || [],
        expanded: false,
        showSearch: projectOptions.length > 8,
      });
    }

    // Status Filter
    const statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
      value: value,
      label: config.label,
    }));

    sections.push({
      id: 'status',
      title: 'Status',
      options: statusOptions,
      selectedValues: state['status'] || [],
      expanded: false,
    });

    if (this.showAdvancedFilters()) {
      // Workshop Filter
      const workshopOptions = [
        { value: 'pipe-shop', label: 'Pipe Shop' },
        { value: 'sheet-shop', label: 'Sheet Shop' },
      ];

      sections.push({
        id: 'workshop',
        title: 'Workshop',
        options: workshopOptions,
        selectedValues: state['workshop'] || [],
        expanded: false,
      });

      // Work Area Filter
      const workAreaOptions = [
        { value: 'copper', label: 'Copper' },
        { value: 'carbon-steel', label: 'Carbon Steel' },
        { value: 'pvc', label: 'PVC' },
        { value: 'hangers', label: 'Hangers' },
        { value: 'duct', label: 'Duct' },
      ];

      sections.push({
        id: 'workArea',
        title: 'Work Area',
        options: workAreaOptions,
        selectedValues: state['workArea'] || [],
        expanded: false,
      });
    }

    // Material Filter
    const materialOptions: Material[] = ['Carbon', 'Stainless', 'Copper', 'PVC', 'Aluminum', 'Alloy', 'Malleable'];
    sections.push({
      id: 'material',
      title: 'Materials',
      options: materialOptions.map((m) => ({
        value: m,
        label: m,
      })),
      selectedValues: state['material'] || [],
      expanded: false,
    });

    // Tags Filter
    const allTags = getAllTagsFromPackages(this.wpService.workPackages());
    if (allTags.length > 0) {
      sections.push({
        id: 'tags',
        title: 'Tags',
        options: allTags.map((tag) => ({
          value: tag,
          label: tag,
        })),
        selectedValues: state['tags'] || [],
        expanded: false,
        showSearch: allTags.length > 8,
      });
    }

    const allGroupNames = getAllWorkPackageGroupNamesFromPackages(this.wpService.workPackages());
    if (allGroupNames.length > 0) {
      sections.push({
        id: 'group',
        title: 'Group',
        options: allGroupNames.map((n) => ({ value: n, label: n })),
        selectedValues: state['group'] || [],
        expanded: false,
        showSearch: allGroupNames.length > 8,
      });
    }

    // Project Metadata Filters (master list context)
    const uniqueProjectTypes = [...new Set(MOCK_PROJECTS.map((p) => p.projectType).filter(Boolean))] as string[];
    if (uniqueProjectTypes.length > 0) {
      sections.push({
        id: 'projectType',
        title: 'Project Type',
        options: uniqueProjectTypes.sort().map((t) => ({ value: t, label: t })),
        selectedValues: state['projectType'] || [],
        expanded: false,
      });
    }

    const uniqueGCs = [...new Set(MOCK_PROJECTS.map((p) => p.generalContractor).filter(Boolean))] as string[];
    if (uniqueGCs.length > 0) {
      sections.push({
        id: 'generalContractor',
        title: 'General Contractor',
        options: uniqueGCs.sort().map((gc) => ({ value: gc, label: gc })),
        selectedValues: state['generalContractor'] || [],
        expanded: false,
        showSearch: uniqueGCs.length > 8,
      });
    }

    const uniquePMs = [...new Set(MOCK_PROJECTS.map((p) => p.projectManager).filter(Boolean))] as string[];
    if (uniquePMs.length > 0) {
      sections.push({
        id: 'projectManager',
        title: 'Project Manager',
        options: uniquePMs.sort().map((pm) => ({ value: pm, label: pm })),
        selectedValues: state['projectManager'] || [],
        expanded: false,
      });
    }

    const uniqueForemen = [...new Set(MOCK_PROJECTS.map((p) => p.foreman).filter(Boolean))] as string[];
    if (uniqueForemen.length > 0) {
      sections.push({
        id: 'foreman',
        title: 'Shop Foreman',
        options: uniqueForemen.sort().map((f) => ({ value: f, label: f })),
        selectedValues: state['foreman'] || [],
        expanded: false,
      });
    }

    const uniqueSupers = [...new Set(MOCK_PROJECTS.map((p) => p.superintendent).filter(Boolean))] as string[];
    if (uniqueSupers.length > 0) {
      sections.push({
        id: 'superintendent',
        title: 'Site Superintendent',
        options: uniqueSupers.sort().map((s) => ({ value: s, label: s })),
        selectedValues: state['superintendent'] || [],
        expanded: false,
      });
    }

    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: 'Search filters...',
      chipColors: {
        project: 'primary',
        status: 'secondary',
        workshop: 'tertiary',
        workArea: 'tertiary',
        material: 'tertiary',
        tags: 'tertiary',
        group: 'tertiary',
        needByDate: 'tertiary',
        packageId: 'primary',
      },
    };
  });

  // Computed: All active chips (including date range and package ID chips)
  readonly allActiveChips = computed<ActiveFilterChip[]>(() => {
    const config = this.filterConfig();
    const chips: ActiveFilterChip[] = [];

    // Add Package ID search chip if present
    const packageId = this.packageIdSearch();
    if (packageId && packageId.trim()) {
      chips.push({
        id: 'packageId-search',
        sectionId: 'packageId',
        value: packageId,
        displayLabel: `Package ID: ${packageId}`,
        color: config.chipColors?.['packageId'] || 'primary',
      });
    }

    // Add chips from filter panel sections
    config.sections.forEach((section) => {
      section.selectedValues.forEach((value) => {
        const option = section.options.find((opt) => opt.value === value);
        const displayLabel = option?.label || value;

        chips.push({
          id: `${section.id}-${value}`,
          sectionId: section.id,
          value: value,
          displayLabel: displayLabel,
          color: config.chipColors?.[section.id] || 'tertiary',
        });
      });
    });

    // Add date range chips (only if dates are valid)
    const fromDate = this.needByDateFrom();
    const toDate = this.needByDateTo();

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
          id: 'needByDate-from',
          sectionId: 'needByDate',
          value: 'from',
          displayLabel: `From: ${formattedFrom}`,
          color: config.chipColors?.['needByDate'] || 'tertiary',
        });
      }
    }

    if (toDate) {
      const toDateObj = new Date(toDate);
      // Only create chip if date is valid
      if (!isNaN(toDateObj.getTime())) {
        const formattedTo = toDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        chips.push({
          id: 'needByDate-to',
          sectionId: 'needByDate',
          value: 'to',
          displayLabel: `To: ${formattedTo}`,
          color: config.chipColors?.['needByDate'] || 'tertiary',
        });
      }
    }

    // Add due date range preset chip (from dashboard navigation)
    const dueDateRange = this.dueDateRangeFilter();
    if (dueDateRange) {
      const dueDateLabels: Record<string, string> = {
        overdue: 'Overdue',
        'this-week': 'Due This Week',
        today: 'Due Today',
        'next-week': 'Due Next Week',
        'this-month': 'Due This Month',
        '7days': 'Due in 7 Days',
        '30days': 'Due in 30 Days',
        '60days': 'Due in 60 Days',
      };
      chips.push({
        id: 'dueDateRange-filter',
        sectionId: 'dueDateRange',
        value: dueDateRange,
        displayLabel: dueDateLabels[dueDateRange] ?? dueDateRange,
        color: config.chipColors?.['needByDate'] || 'tertiary',
      });
    }

    // VDC Due Date range chips
    const vdcFrom = this.vdcDueDateFrom();
    const vdcTo = this.vdcDueDateTo();
    if (vdcFrom && !isNaN(new Date(vdcFrom).getTime())) {
      chips.push({
        id: 'vdcDueDate-from',
        sectionId: 'vdcDueDate',
        value: 'from',
        displayLabel: `VDC From: ${new Date(vdcFrom).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        color: 'tertiary',
      });
    }
    if (vdcTo && !isNaN(new Date(vdcTo).getTime())) {
      chips.push({
        id: 'vdcDueDate-to',
        sectionId: 'vdcDueDate',
        value: 'to',
        displayLabel: `VDC To: ${new Date(vdcTo).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        color: 'tertiary',
      });
    }

    // Fabrication Start Date range chips
    const fabFrom = this.fabStartDateFrom();
    const fabTo = this.fabStartDateTo();
    if (fabFrom && !isNaN(new Date(fabFrom).getTime())) {
      chips.push({
        id: 'fabStartDate-from',
        sectionId: 'fabStartDate',
        value: 'from',
        displayLabel: `Fab From: ${new Date(fabFrom).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        color: 'tertiary',
      });
    }
    if (fabTo && !isNaN(new Date(fabTo).getTime())) {
      chips.push({
        id: 'fabStartDate-to',
        sectionId: 'fabStartDate',
        value: 'to',
        displayLabel: `Fab To: ${new Date(fabTo).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        color: 'tertiary',
      });
    }

    // Add Released to Shop chip if not "all"
    const releasedFilter = this.releasedToShopFilter();
    if (releasedFilter !== undefined) {
      chips.push({
        id: 'releasedToShop-filter',
        sectionId: 'releasedToShop',
        value: releasedFilter,
        displayLabel: releasedFilter === 'yes' ? 'Released to Shop' : 'Not Released',
        color: 'secondary',
      });
    }

    // Add Assignment chip if not "all"
    const assignmentValue = this.assignmentFilter();
    if (assignmentValue !== undefined) {
      chips.push({
        id: 'assignment-filter',
        sectionId: 'assignment',
        value: assignmentValue,
        displayLabel: assignmentValue === 'assigned' ? 'Assigned' : 'Unassigned',
        color: 'secondary',
      });
    }

    return chips;
  });

  // Computed: Visible sections based on search
  readonly visibleSections = computed(() => {
    const config = this.filterConfig();
    const search = this.mainSearchTerm().toLowerCase().trim();

    if (!search || !config.showMainSearch) {
      return config.sections.map((s) => ({ ...s, visible: s.visible !== false }));
    }

    return config.sections.map((section) => {
      const titleMatch = section.title.toLowerCase().includes(search);
      const optionMatch = section.options.some(
        (opt) => opt.label.toLowerCase().includes(search) || opt.value.toLowerCase().includes(search)
      );

      return {
        ...section,
        visible: section.visible !== false && (titleMatch || optionMatch),
      };
    });
  });

  // Computed: Should show Package ID search based on main search
  readonly showPackageIdSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'package id'.includes(search) || 'package'.includes(search) || 'id'.includes(search);
  });

  // Computed: Project section (respects search filter)
  readonly projectSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'project');
    return section?.visible !== false ? section : null;
  });

  // Computed: Status section (respects search filter)
  readonly statusSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'status');
    return section?.visible !== false ? section : null;
  });

  // Computed: Workshop section (respects search filter)
  readonly workshopSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'workshop');
    return section?.visible !== false ? section : null;
  });

  // Computed: Work Area section (respects search filter)
  readonly workAreaSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'workArea');
    return section?.visible !== false ? section : null;
  });

  // Computed: Material section (respects search filter)
  readonly materialSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'material');
    return section?.visible !== false ? section : null;
  });

  // Computed: Tags section (respects search filter)
  readonly tagsSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'tags');
    return section?.visible !== false ? section : null;
  });

  readonly groupSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'group');
    return section?.visible !== false ? section : null;
  });

  // Computed: Project metadata sections (respects search filter)
  readonly projectTypeSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'projectType');
    return section?.visible !== false ? section : null;
  });

  readonly generalContractorSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'generalContractor');
    return section?.visible !== false ? section : null;
  });

  readonly projectManagerSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'projectManager');
    return section?.visible !== false ? section : null;
  });

  readonly foremanSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'foreman');
    return section?.visible !== false ? section : null;
  });

  readonly superintendentSection = computed(() => {
    const section = this.visibleSections().find((s) => s.id === 'superintendent');
    return section?.visible !== false ? section : null;
  });

  // Computed: Should show Due Date section based on search
  readonly showNeedByDateSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'due date'.includes(search) || 'date'.includes(search) || 'due'.includes(search);
  });

  // Computed: Should show Released to Shop section based on search
  readonly showReleasedToShopSection = computed(() => {
    if (!this.showAdvancedFilters()) return false;
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'released'.includes(search) || 'shop'.includes(search) || 'release'.includes(search);
  });

  // Computed: Should show Assignment section based on search
  readonly showAssignmentSection = computed(() => {
    if (!this.showAdvancedFilters()) return false;
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'assigned'.includes(search) || 'unassigned'.includes(search) || 'assignment'.includes(search);
  });

  // Computed: Check if date range filter is active (only valid dates)
  readonly hasDateRangeFilter = computed(() => {
    const fromDate = this.needByDateFrom();
    const toDate = this.needByDateTo();

    // Check if dates exist and are valid
    const fromValid = fromDate && !isNaN(new Date(fromDate).getTime());
    const toValid = toDate && !isNaN(new Date(toDate).getTime());

    return !!(fromValid || toValid);
  });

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
    this.packageIdSearch.set('');
    this.dueDateRangeFilter.set(undefined);
    this.needByDateFrom.set(null);
    this.needByDateTo.set(null);
    this.vdcDueDateFrom.set(null);
    this.vdcDueDateTo.set(null);
    this.fabStartDateFrom.set(null);
    this.fabStartDateTo.set(null);
    this.releasedToShopFilter.set(undefined);
    this.assignmentFilter.set(undefined);
    this.emitFilterChange();
  }

  // Released to Shop filter handlers
  onReleasedToShopChange(value: 'yes' | 'no' | 'all'): void {
    this.releasedToShopFilter.set(value === 'all' ? undefined : value);
    this.emitFilterChange();
  }

  // Assignment filter handlers
  onAssignmentChange(value: 'assigned' | 'unassigned' | 'all'): void {
    this.assignmentFilter.set(value === 'all' ? undefined : value);
    this.emitFilterChange();
  }

  // Package ID search change handler
  onPackageIdSearchChange(value: string): void {
    this.packageIdSearch.set(value);
    this.emitFilterChange();
  }

  // Clear Package ID search
  onClearPackageIdSearch(): void {
    this.packageIdSearch.set('');
    this.emitFilterChange();
  }

  // Date range change handler (shared component already emits ISO dates)
  onNeedByDateChanged(event: { dateFrom: string | null; dateTo: string | null }): void {
    this.needByDateFrom.set(event.dateFrom);
    this.needByDateTo.set(event.dateTo);
    this.emitFilterChange();
  }

  // Clear Due Date range
  onClearNeedByDate(): void {
    this.needByDateFrom.set(null);
    this.needByDateTo.set(null);
    this.emitFilterChange();
  }

  // Handle chip removal (including date range and package ID chips)
  onChipRemovedCustom(chip: ActiveFilterChip): void {
    if (chip.sectionId === 'packageId') {
      // Handle Package ID chip removal
      this.packageIdSearch.set('');
      this.emitFilterChange();
    } else if (chip.sectionId === 'needByDate') {
      // Handle date range chip removal
      if (chip.value === 'from') {
        this.needByDateFrom.set(null);
      } else if (chip.value === 'to') {
        this.needByDateTo.set(null);
      }
      this.emitFilterChange();
    } else if (chip.sectionId === 'dueDateRange') {
      // Handle due date range preset chip removal
      this.dueDateRangeFilter.set(undefined);
      this.emitFilterChange();
    } else if (chip.sectionId === 'releasedToShop') {
      // Handle Released to Shop chip removal
      this.releasedToShopFilter.set(undefined);
      this.emitFilterChange();
    } else if (chip.sectionId === 'assignment') {
      // Handle Assignment chip removal
      this.assignmentFilter.set(undefined);
      this.emitFilterChange();
    } else if (chip.sectionId === 'vdcDueDate') {
      if (chip.value === 'from') this.vdcDueDateFrom.set(null);
      else if (chip.value === 'to') this.vdcDueDateTo.set(null);
      this.emitFilterChange();
    } else if (chip.sectionId === 'fabStartDate') {
      if (chip.value === 'from') this.fabStartDateFrom.set(null);
      else if (chip.value === 'to') this.fabStartDateTo.set(null);
      this.emitFilterChange();
    } else {
      // Delegate to regular chip removal handler
      this.onChipRemoved(chip);
    }
  }

  // VDC Due Date range handlers
  onVdcDueDateChanged(event: { dateFrom: string | null; dateTo: string | null }): void {
    this.vdcDueDateFrom.set(event.dateFrom);
    this.vdcDueDateTo.set(event.dateTo);
    this.emitFilterChange();
  }

  onClearVdcDueDate(): void {
    this.vdcDueDateFrom.set(null);
    this.vdcDueDateTo.set(null);
    this.emitFilterChange();
  }

  // Fabrication Start Date range handlers
  onFabStartDateChanged(event: { dateFrom: string | null; dateTo: string | null }): void {
    this.fabStartDateFrom.set(event.dateFrom);
    this.fabStartDateTo.set(event.dateTo);
    this.emitFilterChange();
  }

  onClearFabStartDate(): void {
    this.fabStartDateFrom.set(null);
    this.fabStartDateTo.set(null);
    this.emitFilterChange();
  }

  // Emit filter state to parent
  private emitFilterChange(): void {
    const state = this.filterState();

    // Convert released to shop filter value
    const releasedFilter = this.releasedToShopFilter();
    const isReleasedToShop = releasedFilter === 'yes' ? true : releasedFilter === 'no' ? false : undefined;

    // Convert assignment filter value
    const assignmentValue = this.assignmentFilter();
    const isAssigned = assignmentValue === 'assigned' ? true : assignmentValue === 'unassigned' ? false : undefined;

    const filter: WorkPackageFilter = {
      projectIds: state['project']?.length ? state['project'] : undefined,
      statuses: state['status']?.length ? (state['status'] as WorkPackageStatus[]) : undefined,
      workshopSlugs: state['workshop']?.length ? state['workshop'] : undefined,
      workAreaSlugs: state['workArea']?.length ? state['workArea'] : undefined,
      materials: state['material']?.length ? (state['material'] as Material[]) : undefined,
      tags: state['tags']?.length ? state['tags'] : undefined,
      groupNames: state['group']?.length ? state['group'] : undefined,
      packageIdSearch: this.packageIdSearch() || undefined,
      dueDateRange: this.dueDateRangeFilter(),
      needByDateFrom: this.needByDateFrom(),
      needByDateTo: this.needByDateTo(),
      vdcDueDateFrom: this.vdcDueDateFrom(),
      vdcDueDateTo: this.vdcDueDateTo(),
      fabricationStartDateFrom: this.fabStartDateFrom(),
      fabricationStartDateTo: this.fabStartDateTo(),
      isReleasedToShop,
      isAssigned,
      projectTypes: state['projectType']?.length ? state['projectType'] : undefined,
      generalContractors: state['generalContractor']?.length ? state['generalContractor'] : undefined,
      projectManagers: state['projectManager']?.length ? state['projectManager'] : undefined,
      foremen: state['foreman']?.length ? state['foreman'] : undefined,
      superintendents: state['superintendent']?.length ? state['superintendent'] : undefined,
    };

    this.filterChange.emit(filter);
  }
}
