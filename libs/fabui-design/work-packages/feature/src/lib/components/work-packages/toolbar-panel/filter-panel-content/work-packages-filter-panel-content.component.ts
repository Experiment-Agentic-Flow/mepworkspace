import { Component, signal, output, computed, input, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  FilterPanelConfig, 
  FilterChangeEvent, 
  FilterSelectAllEvent, 
  ActiveFilterChip, 
  ActiveFiltersBarComponent, 
  FilterSectionComponent 
} from '@hcworkspace/fabui-design/shared/feature';
import { ModusWcTextInputComponent, ModusWcCollapseComponent, ModusWcButtonComponent, ModusWcDateComponent, ModusWcInputLabelComponent, ModusWcRadioComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';
import { 
  WorkPackageFilter, 
  WorkPackageStatus, 
  Material,
  STATUS_CONFIG,
  MATERIAL_COLORS,
  getAllTags,
  MOCK_PROJECTS,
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
    ModusWcButtonComponent,
    ModusWcDateComponent,
    ModusWcInputLabelComponent,
    ModusWcRadioComponent,
    ActiveFiltersBarComponent,
    FilterSectionComponent,
    ModusWcDateFormatPipe,
  ],
  templateUrl: './work-packages-filter-panel-content.component.html',
  styleUrls: ['./work-packages-filter-panel-content.component.scss']
})
export class WorkPackagesFilterPanelContentComponent {
  // Inputs
  readonly currentFilter = input<WorkPackageFilter>({});
  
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
  
  // Date range state for Need By Date filter
  readonly needByDateFrom = signal<string | null>(null);
  readonly needByDateTo = signal<string | null>(null);
  
  // Date picker format based on browser locale (US uses mm/dd/yyyy, others use dd/mm/yyyy)
  private readonly isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
  readonly datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'mm-dd-yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>(
    this.isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy'
  );
  
  // Inject the date format pipe for converting picker format to ISO
  private modusWcDateFormatPipe = new ModusWcDateFormatPipe();
  
  constructor() {
    // Initialize internal state from currentFilter input
    effect(() => {
      const filter = this.currentFilter();
      if (filter && !this.initialized) {
        this.initialized = true;
        const initialState: Record<string, string[]> = {};
        
        initialState['project'] = filter.projectIds || [];
        initialState['status'] = filter.statuses || [];
        initialState['material'] = filter.materials || [];
        initialState['workshop'] = filter.workshopSlugs || [];
        initialState['tags'] = filter.tags || [];
        
        this.filterState.set(initialState);
        
        // Initialize package ID search if present
        if (filter.packageIdSearch) {
          this.packageIdSearch.set(filter.packageIdSearch);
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
        
        // Initialize released to shop filter
        if (filter.isReleasedToShop !== undefined) {
          this.releasedToShopFilter.set(filter.isReleasedToShop ? 'yes' : 'no');
        }
        
        // Initialize assignment filter
        if (filter.isAssigned !== undefined) {
          this.assignmentFilter.set(filter.isAssigned ? 'assigned' : 'unassigned');
        }
      }
    }, { allowSignalWrites: true });
  }
  
  // Filter panel configuration - computed from current filter state
  filterConfig = computed<FilterPanelConfig>(() => {
    const state = this.filterState();
    
    // Build filter sections
    const sections = [];
    
    // Project Filter
    const projectOptions = MOCK_PROJECTS.map(project => ({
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
      expanded: false
    });
    
    // Workshop Filter
    const workshopOptions = [
      { value: 'threaded', label: 'Threaded' },
      { value: 'copper', label: 'Copper' },
      { value: 'welded', label: 'Welded' },
      { value: 'hangers', label: 'Hangers' },
      { value: 'pvc', label: 'PVC' },
      { value: 'duct', label: 'Duct' },
    ];
    
    sections.push({
      id: 'workshop',
      title: 'Workshop',
      options: workshopOptions,
      selectedValues: state['workshop'] || [],
      expanded: false
    });
    
    // Material Filter
    const materialOptions: Material[] = ['Carbon', 'Stainless', 'Copper', 'PVC', 'Aluminum', 'Alloy', 'Malleable'];
    sections.push({
      id: 'material',
      title: 'Materials',
      options: materialOptions.map(m => ({
        value: m,
        label: m,
      })),
      selectedValues: state['material'] || [],
      expanded: false
    });
    
    // Tags Filter - uses getAllTags() to get all available tags
    const allTags = getAllTags();
    if (allTags.length > 0) {
      sections.push({
        id: 'tags',
        title: 'Tags',
        options: allTags.map(tag => ({
          value: tag,
          label: tag,
        })),
        selectedValues: state['tags'] || [],
        expanded: false,
        showSearch: allTags.length > 8, // Show search if more than 8 tags
      });
    }
    
    return {
      sections,
      showActiveFiltersBar: true,
      showMainSearch: true,
      mainSearchPlaceholder: 'Search filters...',
      chipColors: {
        'project': 'primary',
        'status': 'secondary',
        'workshop': 'tertiary',
        'material': 'tertiary',
        'tags': 'tertiary',
        'needByDate': 'tertiary',
        'packageId': 'primary',
      }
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
        color: config.chipColors?.['packageId'] || 'primary'
      });
    }
    
    // Add chips from filter panel sections
    config.sections.forEach(section => {
      section.selectedValues.forEach(value => {
        const option = section.options.find(opt => opt.value === value);
        const displayLabel = option?.label || value;
        
        chips.push({
          id: `${section.id}-${value}`,
          sectionId: section.id,
          value: value,
          displayLabel: displayLabel,
          color: config.chipColors?.[section.id] || 'tertiary'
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
        const formattedFrom = fromDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        chips.push({
          id: 'needByDate-from',
          sectionId: 'needByDate',
          value: 'from',
          displayLabel: `From: ${formattedFrom}`,
          color: config.chipColors?.['needByDate'] || 'tertiary'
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
          color: config.chipColors?.['needByDate'] || 'tertiary'
        });
      }
    }
    
    // Add Released to Shop chip if not "all"
    const releasedFilter = this.releasedToShopFilter();
    if (releasedFilter !== undefined) {
      chips.push({
        id: 'releasedToShop-filter',
        sectionId: 'releasedToShop',
        value: releasedFilter,
        displayLabel: releasedFilter === 'yes' ? 'Released to Shop' : 'Not Released',
        color: 'secondary'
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
        color: 'secondary'
      });
    }
    
    return chips;
  });
  
  // Computed: Visible sections based on search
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
  
  // Computed: Should show Package ID search based on main search
  readonly showPackageIdSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'package id'.includes(search) || 'package'.includes(search) || 'id'.includes(search);
  });
  
  // Computed: Project section (respects search filter)
  readonly projectSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'project');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Status section (respects search filter)
  readonly statusSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'status');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Workshop section (respects search filter)
  readonly workshopSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'workshop');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Material section (respects search filter)
  readonly materialSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'material');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Tags section (respects search filter)
  readonly tagsSection = computed(() => {
    const section = this.visibleSections().find(s => s.id === 'tags');
    return section?.visible !== false ? section : null;
  });
  
  // Computed: Should show Need By Date section based on search
  readonly showNeedByDateSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'need by date'.includes(search) || 'date'.includes(search) || 'need'.includes(search);
  });
  
  // Computed: Should show Released to Shop section based on search
  readonly showReleasedToShopSection = computed(() => {
    const search = this.mainSearchTerm().toLowerCase().trim();
    if (!search) return true;
    return 'released'.includes(search) || 'shop'.includes(search) || 'release'.includes(search);
  });
  
  // Computed: Should show Assignment section based on search
  readonly showAssignmentSection = computed(() => {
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
  
  // Computed: Date range validation error
  readonly dateRangeError = computed(() => {
    const from = this.needByDateFrom();
    const to = this.needByDateTo();
    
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
    this.packageIdSearch.set('');
    this.needByDateFrom.set(null);
    this.needByDateTo.set(null);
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
  
  // Date range change handlers
  onNeedByDateFromChange(event: any): void {
    // modus-wc-date inputChange event: value can be in event.target.value or event.detail
    const value = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? null;
    
    if (value && typeof value === 'string' && value.trim()) {
      // Convert from picker format to ISO using the pipe
      const isoValue = this.modusWcDateFormatPipe.transform(value, this.datePickerFormat(), 'iso8601');
      if (isoValue) {
        // Store as ISO format (full ISO string from pipe)
        this.needByDateFrom.set(isoValue);
      } else {
        this.needByDateFrom.set(null);
      }
    } else {
      this.needByDateFrom.set(null);
    }
    this.emitFilterChange();
  }
  
  onNeedByDateToChange(event: any): void {
    // modus-wc-date inputChange event: value can be in event.target.value or event.detail
    const value = event?.target?.value ?? event?.detail?.target?.value ?? event?.detail ?? null;
    
    if (value && typeof value === 'string' && value.trim()) {
      // Convert from picker format to ISO using the pipe
      const isoValue = this.modusWcDateFormatPipe.transform(value, this.datePickerFormat(), 'iso8601');
      if (isoValue) {
        // Store as ISO format (full ISO string from pipe)
        this.needByDateTo.set(isoValue);
      } else {
        this.needByDateTo.set(null);
      }
    } else {
      this.needByDateTo.set(null);
    }
    this.emitFilterChange();
  }
  
  // Clear Need By Date range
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
    } else if (chip.sectionId === 'releasedToShop') {
      // Handle Released to Shop chip removal
      this.releasedToShopFilter.set(undefined);
      this.emitFilterChange();
    } else if (chip.sectionId === 'assignment') {
      // Handle Assignment chip removal
      this.assignmentFilter.set(undefined);
      this.emitFilterChange();
    } else {
      // Delegate to regular chip removal handler
      this.onChipRemoved(chip);
    }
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
      statuses: state['status']?.length ? state['status'] as WorkPackageStatus[] : undefined,
      workshopSlugs: state['workshop']?.length ? state['workshop'] : undefined,
      materials: state['material']?.length ? state['material'] as Material[] : undefined,
      tags: state['tags']?.length ? state['tags'] : undefined,
      packageIdSearch: this.packageIdSearch() || undefined,
      needByDateFrom: this.needByDateFrom(),
      needByDateTo: this.needByDateTo(),
      isReleasedToShop,
      isAssigned,
    };
    
    this.filterChange.emit(filter);
  }
}
