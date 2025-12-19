import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  DataAccessFacade,
  ICard,
  Project,
  ProjectPriority,
  ProjectStatus,
  projectNameToSlug,
} from '@hcworkspace/fabui/shared/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import { LabelBadgeComponent } from '../tag-badge';
import { ProjectDetailsSidebarComponent } from '../project-details-sidebar/project-details-sidebar.component';
import {
  ModusWcButton,
  ModusWcCheckbox,
  ModusWcDate,
  ModusWcNumberInput,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcTextarea,
} from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule } from 'devextreme-angular';
import { combineLatest } from 'rxjs';
import { CardComponent } from '../../../../../../shared/feature/src/lib/components/card/card.component';
import { ModalComponent } from '../../../../../../shared/feature/src/lib/components/modal/modal.component';
import { ModusWcDateFormatPipe } from '../../../../../../shared/util/src/lib/pipes/modus-wc-date.pipe';

// Select options interfaces
interface SelectOption {
  value: string;
  label: string;
}
// import { TrimbleConnectBrowserComponent } from './trimble-connect-browser.component';

@Component({
  selector: 'fabui-projects-demo',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModalComponent,
    CardComponent,
    // TrimbleConnectBrowserComponent, // TODO: Re-enable when TrimbleConnectService is available
    ModusWcButton,
    ModusWcTextInput,
    ModusWcTextarea,
    ModusWcSelect,
    ModusWcCheckbox,
    ModusWcDate,
    ModusWcNumberInput,
    DxDataGridModule,
    LabelBadgeComponent,
    ModusWcDateFormatPipe,
    ProjectDetailsSidebarComponent,
  ],
  providers: [ModusWcDateFormatPipe],
  templateUrl: './projects-demo.component.html',
  styleUrls: ['./projects-demo.component.scss'],
})
export class ProjectsDemoComponent implements OnInit, AfterViewInit, OnDestroy {
  private scrollContainer: HTMLElement | null = null;
  private scrollHandler: (() => void) | null = null;
  /**
   * UI Flags: Granular control for each UI enhancement
   * Engineering can turn on as features are completed
   */
  showStatsCards = true; // Show stats cards?
  showFiltersToolbar = true; // Show filters toolbar?
  showViewToggle = true; // Show view toggle?
  showAdvancedModal = true; // Show advanced modal?
  showEnhancedCards = true; // Show enhanced cards?

  projects = signal<Project[]>([]);
  filteredProjects = signal<Project[]>([]);
  loading = signal(false);
  selectedStatus = signal<string>('all');
  selectedPriority = signal<string>('all');
  sortBy = signal<string>('number');
  searchTerm = signal<string>('');
  viewMode = signal<'grid' | 'list' | 'table'>(this.loadViewMode());
  showArchived = signal(false);
  hideCompleted = signal(false);
  
  // Quick View state
  quickViewProject = signal<Project | null>(null);

  // Pagination state for lazy loading
  currentPage = signal(1);
  pageSize = signal(100); // Load 100 projects per page
  totalProjects = signal(0); // Total count from API
  hasMore = signal(true); // Are there more pages to load?
  loadingMore = signal(false); // Loading next page indicator
  initialLoad = signal(true); // First load with skeleton

  // Aggregate stats (calculated from ALL projects, not just loaded)
  totalActiveProjects = signal(0);
  totalAvgCompletion = signal(0);

  // Computed signal for cards - prevents infinite loops from template method calls
  cards = computed(() => {
    return this.mapProjectsToCards(this.filteredProjects());
  });

  // Dropdown visibility signals for custom dropdowns
  showStatusDropdown = signal(false);
  showPriorityDropdown = signal(false);
  showSortDropdown = signal(false);

  // Location options for dropdown
  locationOptions = [
    { value: '', label: 'Please select' },
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia', label: 'Asia' },
    { value: 'australia', label: 'Australia' },
  ];

  @ViewChild('filterToolbar', { read: ElementRef }) filterToolbar?: ElementRef;
  @ViewChild('scrollableContent', { read: ElementRef }) scrollableContent?: ElementRef;

  // Create project modal state
  showCreateModal = signal(false);
  activeTab = signal<'quick' | 'advanced'>('quick');
  openAccordions = signal<Set<string>>(new Set(['project-identification'])); // First section open by default

  //--- handle this in settings/preferences later...
  datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>('dd/mm/yyyy');
  datePickerWeekStartDay = signal<'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'>(
    'monday'
  );

  // Tag autocomplete
  tagSearchInput = signal<string>('');
  showTagSuggestions = signal(false);
  highlightedTagIndex = signal(0);
  
  // Available tags pool
  availableTags = signal<string[]>([
    'Commercial', 'Residential', 'Industrial', 'Healthcare', 'Education',
    'Retail', 'Hospitality', 'Mixed-Use', 'Renovation', 'New Construction',
    'LEED Certified', 'Green Building', 'High Priority', 'Rush', 'On Hold',
    'Phase 1', 'Phase 2', 'Phase 3', 'Structural', 'MEP', 'Architectural',
    'Interior', 'Exterior', 'Foundation', 'Roofing', 'HVAC', 'Electrical',
    'Plumbing', 'Fire Protection', 'Steel', 'Concrete', 'Wood Frame'
  ]);

  // Filter available tags based on search input
  filteredAvailableTags = computed(() => {
    const query = this.tagSearchInput().toLowerCase().trim();
    if (!query) return [];
    
    const currentTags = this.newProject().tags || [];
    return this.availableTags()
      .filter(tag => 
        tag.toLowerCase().includes(query) && 
        !currentTags.includes(tag)
      )
      .slice(0, 8);
  });

  // Check if tag already exists
  tagExistsInAvailable = computed(() => {
    const query = this.tagSearchInput().toLowerCase().trim();
    const currentTags = this.newProject().tags || [];
    return this.availableTags().some(tag => tag.toLowerCase() === query) ||
           currentTags.some(tag => tag.toLowerCase() === query);
  });

  newProject = signal<Partial<Project>>({
    name: '',
    generalContractor: '',
    location: '',
    locationRegion: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    description: '',
    status: ProjectStatus.Planning,
    priority: ProjectPriority.Medium,
    materialType: 'mixed' as const,
    teamSize: 1,
    budget: 0,
    spent: 0,
    completion: 0,
    startDate: undefined,
    estimatedCompletion: undefined,
    company: '',
    shippingCountry: 'Canada',
    additionalCountry: 'Canada',
    projectSightMode: 'create',
    trimbleConnectMode: 'create',
    autoSyncAccess: true,
  });

  // Computed signal for project number - automatically updates when prefix/sequence/suffix change
  projectNumber = computed(() => {
    const project = this.newProject();
    const parts = [project.prefix || '', project.sequence || '', project.suffix || ''].filter(
      (part) => part.trim() !== ''
    );
    const result = parts.length > 0 ? parts.join('-') : '';
    project.number = result;
    return result;
  });

  // Expose enums to template
  ProjectStatus = ProjectStatus;
  ProjectPriority = ProjectPriority;

  // Select options for dropdowns
  shopOptions: SelectOption[] = [
    { value: '', label: 'No shop assigned' },
    { value: 'shop-1', label: 'Shop 1' },
    { value: 'shop-2', label: 'Shop 2' },
    { value: 'shop-3', label: 'Shop 3' },
  ];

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

  buildingTypeOptions: SelectOption[] = [
    { value: '', label: 'Select type' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'residential', label: 'Residential' },
    { value: 'infrastructure', label: 'Infrastructure' },
  ];

  // Project type options for select dropdown
  projectTypeSelectOptions = [
    { value: '', label: 'Please select' },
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

  materialOptions: SelectOption[] = [
    { value: '', label: 'Select material' },
    { value: 'steel', label: 'Steel' },
    { value: 'concrete', label: 'Concrete' },
    { value: 'aluminum', label: 'Aluminum' },
    { value: 'composite', label: 'Composite' },
  ];

  materialTypeOptions: SelectOption[] = [
    { value: 'steel', label: 'Steel' },
    { value: 'piping', label: 'Piping' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'mixed', label: 'Mixed' },
  ];

  countryOptions: SelectOption[] = [
    { value: 'Canada', label: 'Canada' },
    { value: 'USA', label: 'United States' },
    { value: 'Mexico', label: 'Mexico' },
  ];

  contractTypeOptions: SelectOption[] = [
    { value: '', label: 'Select type' },
    { value: 'fixed-price', label: 'Fixed Price' },
    { value: 'time-material', label: 'Time & Material' },
    { value: 'cost-plus', label: 'Cost Plus' },
  ];

  // Computed properties for counts
  get filteredCount(): number {
    return this.filteredProjects().length;
  }

  // Stats computed properties
  get activeProjectsCount(): number {
    // Use aggregate stats from ALL projects, not just loaded ones
    return this.totalActiveProjects();
  }

  get averageCompletion(): number {
    // Use aggregate stats from ALL projects, not just loaded ones
    return this.totalAvgCompletion();
  }

  constructor(
    public dataAccessFacade: DataAccessFacade,
    private router: Router,
    private modusWcDateFormatPipe: ModusWcDateFormatPipe
  ) {
    this.dataAccessFacade.setSandboxMode(true); // Enable sandbox (WIP/testing) mode
    this.dataAccessFacade.setMockDataMode(true); // Mock data (rather than real API endpoints)

    // Use combineLatest to ensure all data is available together
    combineLatest({
      projects: this.dataAccessFacade.projects$,
      totalCount: this.dataAccessFacade.totalProjectCount$,
      totalActive: this.dataAccessFacade.totalActiveProjects$,
      totalAvg: this.dataAccessFacade.totalAvgCompletion$,
    })
      .pipe(takeUntilDestroyed())
      .subscribe(({ projects, totalCount, totalActive, totalAvg }) => {
        // console.log('📦 Projects + Stats updated:', {
        //   projectCount: projects.length,
        //   totalCount: totalCount,
        //   totalActive: totalActive,
        //   totalAvg: totalAvg,
        //   currentPage: this.currentPage(),
        //   initialLoad: this.initialLoad(),
        // });

        // Update signals
        this.projects.set(projects);
        this.totalProjects.set(totalCount);
        this.totalActiveProjects.set(totalActive);
        this.totalAvgCompletion.set(totalAvg);
        this.applyFilters();

        // Update pagination state - only clear initialLoad when we have projects
        if (this.initialLoad() && projects.length > 0) {
          // console.log('✅ Initial load complete');
          this.initialLoad.set(false);
        }
        this.loadingMore.set(false);

        // Check if there are more pages to load
        const hasMorePages = projects.length < totalCount;
        // console.log('🔍 Checking hasMore:', {
        //   loadedCount: projects.length,
        //   totalCount,
        //   hasMorePages,
        // });
        this.hasMore.set(hasMorePages);
      });

    // Subscribe to loading state
    this.dataAccessFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading: boolean) => {
      this.loading.set(loading);
    });

    // Subscribe to project creation success to close modal
    this.dataAccessFacade.createProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      // Clear validation errors
      this.validationErrors.set({});

      // Close modal
      this.closeCreateModal();
    });
  }

  ngOnInit(): void {
    // Load first page of projects
    this.loadingMore.set(true);
    this.dataAccessFacade.getProjects(this.currentPage(), this.pageSize());
  }

  ngAfterViewInit(): void {
    // IMPORTANT: The .page-container (inside THIS component) is the actual scroll container!
    // It has overflow: auto and is where the user scrolls through projects.
    // NOT .main-content (layout), NOT .scrollable-content (expands to fit)!
    this.scrollContainer = document.querySelector('.page-container');
    if (this.scrollContainer) {
      // console.log('✅ Found .page-container scroll container, attaching scroll listener');
      // console.log('📏 Container dimensions:', {
      //   scrollHeight: this.scrollContainer.scrollHeight,
      //   clientHeight: this.scrollContainer.clientHeight,
      //   scrollTop: this.scrollContainer.scrollTop,
      //   canScroll: this.scrollContainer.scrollHeight > this.scrollContainer.clientHeight,
      // });

      // Use direct addEventListener
      this.scrollHandler = () => {
        this.onScroll();
      };
      this.scrollContainer.addEventListener('scroll', this.scrollHandler);
      // console.log('✅ Scroll listener attached to .page-container');
    } else {
      console.warn('⚠️ .page-container not found - lazy loading may not work');
    }

    // Check if we need to scroll to a newly created project
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || (window.history.state as any);
    if (state?.scrollToProjectId) {
      this.scrollToProject(state.scrollToProjectId);
    }
  }

  ngOnDestroy(): void {
    if (this.scrollContainer && this.scrollHandler) {
      this.scrollContainer.removeEventListener('scroll', this.scrollHandler);
    }
  }

  // Scroll to a specific project by ID
  private scrollToProject(projectId: string): void {
    // Wait for the DOM to update with the new project
    setTimeout(() => {
      const projectCard = document.querySelector(`[data-project-id="${projectId}"]`);
      if (projectCard) {
        projectCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Add a highlight effect
        projectCard.classList.add('highlight-project');
        setTimeout(() => {
          projectCard.classList.remove('highlight-project');
        }, 2000);
      }
    }, 500);
  }

  /**
   * Load the next page of projects
   */
  loadNextPage(): void {
    // console.log('📄 loadNextPage() called', {
    //   hasMore: this.hasMore(),
    //   loadingMore: this.loadingMore(),
    //   currentPage: this.currentPage(),
    //   totalProjects: this.totalProjects(),
    //   loadedProjects: this.projects().length,
    // });

    if (!this.hasMore() || this.loadingMore()) {
      // console.log('⚠️ Skipping load - hasMore:', this.hasMore(), 'loadingMore:', this.loadingMore());
      return; // Don't load if no more pages or already loading
    }

    // console.log('✅ Loading next page...');
    this.loadingMore.set(true);
    this.currentPage.update((page) => page + 1);
    // console.log('📡 Fetching page', this.currentPage(), 'with pageSize', this.pageSize());
    this.dataAccessFacade.getProjects(this.currentPage(), this.pageSize());
  }

  // Dropdown toggle methods
  toggleStatusDropdown(): void {
    this.showStatusDropdown.update((value) => !value);
    this.showPriorityDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  togglePriorityDropdown(): void {
    this.showPriorityDropdown.update((value) => !value);
    this.showStatusDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  toggleSortDropdown(): void {
    this.showSortDropdown.update((value) => !value);
    this.showStatusDropdown.set(false);
    this.showPriorityDropdown.set(false);
  }

  // Select value methods (single-select, closes dropdown)
  selectStatus(value: string): void {
    this.selectedStatus.set(value);
    this.showStatusDropdown.set(false);
    this.applyFilters();
  }

  selectPriority(value: string): void {
    this.selectedPriority.set(value);
    this.showPriorityDropdown.set(false);
    this.applyFilters();
  }

  selectSort(value: string): void {
    this.sortBy.set(value);
    this.showSortDropdown.set(false);
    this.applyFilters();
  }

  // Get label for dropdowns (no parameters - for dropdown trigger display)
  getDropdownStatusLabel(): string {
    const option = this.statusOptions.find((opt) => opt.value === this.selectedStatus());
    return option?.label || 'All Status';
  }

  getDropdownPriorityLabel(): string {
    const option = this.priorityOptions.find((opt) => opt.value === this.selectedPriority());
    return option?.label || 'All Priority';
  }

  getDropdownSortLabel(): string {
    const option = this.sortOptions.find((opt) => opt.value === this.sortBy());
    return option?.label || 'Project Number';
  }

  // Close all dropdowns
  closeAllDropdowns(): void {
    this.showStatusDropdown.set(false);
    this.showPriorityDropdown.set(false);
    this.showSortDropdown.set(false);
  }

  // Handle mouse leave on filter toolbar
  onFilterToolbarMouseLeave(): void {
    this.closeAllDropdowns();
  }

  // Handle clicks outside dropdowns
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.filterToolbar?.nativeElement.contains(event.target as Node)) {
      this.closeAllDropdowns();
    }
    // Close tag suggestions if clicking outside the autocomplete
    const tagAutocomplete = document.querySelector('.tag-autocomplete');
    if (tagAutocomplete && !tagAutocomplete.contains(event.target as Node)) {
      this.showTagSuggestions.set(false);
    }
  }

  // Scroll detection for lazy loading (called from scroll listener on .main-content)
  onScroll(): void {
    if (!this.scrollContainer) return;

    const scrollTop = this.scrollContainer.scrollTop;
    const containerHeight = this.scrollContainer.clientHeight;
    const scrollHeight = this.scrollContainer.scrollHeight;
    const scrollPosition = scrollTop + containerHeight;
    const threshold = 0.8; // Trigger at 80% scroll
    const scrollPercentage = (scrollPosition / scrollHeight) * 100;

    // Log scroll events for debugging
    // console.log('📜 Scroll Event (.page-container):', {
    //   scrollTop,
    //   containerHeight,
    //   scrollHeight,
    //   scrollPosition,
    //   scrollPercentage: scrollPercentage.toFixed(1) + '%',
    //   threshold: (scrollHeight * threshold).toFixed(0),
    //   hasMore: this.hasMore(),
    //   loadingMore: this.loadingMore(),
    //   currentPage: this.currentPage(),
    //   totalProjects: this.totalProjects(),
    //   loadedProjects: this.projects().length,
    // });

    // Load more when user has scrolled 80% down and there are more projects to load
    if (scrollPosition >= scrollHeight * threshold && this.hasMore() && !this.loadingMore()) {
      // console.log('🚀 Triggering loadNextPage() at', scrollPercentage.toFixed(1) + '%');
      this.loadNextPage();
    }
  }

  // Legacy methods for compatibility (if needed)
  onStatusFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedStatus.set(value);
    this.applyFilters();
  }

  onPriorityFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedPriority.set(value);
    this.applyFilters();
  }

  onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.sortBy.set(value);
    this.applyFilters();
  }

  onSearchChange(event: Event): void {
    const customEvent = event as CustomEvent;
    const searchTerm = customEvent.detail?.toLowerCase() || '';
    this.searchTerm.set(searchTerm);
    this.applyFilters();
  }

  onSearchInputChange(event: any): void {
    // Get value from the input element
    const value = (event.target as HTMLInputElement)?.value || '';
    const searchTerm = value.toLowerCase().trim();
    this.searchTerm.set(searchTerm);
    this.applyFilters();
  }

  onViewModeChange(mode: 'grid' | 'list' | 'table'): void {
    this.viewMode.set(mode);
    this.saveViewMode(mode);
  }

  toggleHideCompleted(): void {
    this.hideCompleted.update((value) => !value);
    this.applyFilters();
  }

  onShowArchivedChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.showArchived.set(checked);
    this.applyFilters();
  }

  // Toggle methods removed - using native select elements now

  private applyFilters(): void {
    let filtered = this.projects();

    // console.log('applyFilters - start, total projects:', filtered.length);
    // console.log('applyFilters - hideCompleted:', this.hideCompleted());
    // console.log('applyFilters - ProjectStatus.Completed:', ProjectStatus.Completed);
    // Log all project statuses
    // filtered.forEach((p) => {
    //   console.log(`Project: ${p.name}, Status: "${p.status}", Type: ${typeof p.status}`);
    // });

    // Apply status filter first
    const status = this.selectedStatus();
    if (status !== 'all') {
      filtered = filtered.filter((p) => p.status === status);
      // console.log('applyFilters - after status filter:', filtered.length);
    }

    // Apply hide completed filter (this will override status filter if needed)
    if (this.hideCompleted()) {
      // console.log('applyFilters - applying hide completed filter');
      const beforeCount = filtered.length;
      filtered = filtered.filter((p) => {
        const isCompleted = p.status === ProjectStatus.Completed;
        // console.log(`  Checking ${p.name}: status="${p.status}", isCompleted=${isCompleted}`);
        return !isCompleted;
      });
      // console.log(`applyFilters - after hide completed: ${filtered.length} (removed ${beforeCount - filtered.length})`);
    }

    // Apply priority filter
    const priority = this.selectedPriority();
    if (priority !== 'all') {
      filtered = filtered.filter((p) => p.priority === priority);
    }

    // Apply search filter - searches across multiple project fields
    const search = this.searchTerm();
    if (search) {
      filtered = filtered.filter((p) => {
        // Search in basic fields
        const matchesBasic =
          p.name.toLowerCase().includes(search) ||
          p.location.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search);

        // Search in address fields
        const matchesAddress =
          (p.shippingStreetAddress && p.shippingStreetAddress.toLowerCase().includes(search)) ||
          (p.shippingCity && p.shippingCity.toLowerCase().includes(search)) ||
          (p.shippingProvinceState && p.shippingProvinceState.toLowerCase().includes(search)) ||
          (p.shippingCountry && p.shippingCountry.toLowerCase().includes(search));

        // Search in project details
        const matchesDetails =
          (p.materialType && p.materialType.toLowerCase().includes(search)) ||
          (p.buildingType && p.buildingType.toLowerCase().includes(search)) ||
          (p.company && p.company.toLowerCase().includes(search));

        // Search in contact fields
        const matchesContacts =
          (p.foreman && p.foreman.toLowerCase().includes(search)) ||
          (p.projectManager && p.projectManager.toLowerCase().includes(search)) ||
          (p.architect && p.architect.toLowerCase().includes(search)) ||
          (p.constructionManager && p.constructionManager.toLowerCase().includes(search));

        // Search in status and priority
        const matchesStatusPriority =
          (p.status && p.status.toLowerCase().includes(search)) ||
          (p.priority && p.priority.toLowerCase().includes(search));

        // Search in project number components
        const matchesProjectNumber =
          (p.prefix && p.prefix.toLowerCase().includes(search)) ||
          (p.sequence && p.sequence.toLowerCase().includes(search)) ||
          (p.suffix && p.suffix.toLowerCase().includes(search));

        return (
          matchesBasic ||
          matchesAddress ||
          matchesDetails ||
          matchesContacts ||
          matchesStatusPriority ||
          matchesProjectNumber
        );
      });
    }

    // Apply sorting
    const sort = this.sortBy();
    filtered = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'number':
          return (a.number || '').localeCompare(b.number || '');
        case 'name':
          return a.name.localeCompare(b.name);
        case 'dueDate':
          if (!a.estimatedCompletion || !b.estimatedCompletion) return 0;
          return new Date(a.estimatedCompletion).getTime() - new Date(b.estimatedCompletion).getTime();
        case 'projectType':
          return (a.projectType || '').localeCompare(b.projectType || '');
        default:
          return 0;
      }
    });

    this.filteredProjects.set(filtered);
  }

  getStatusBadgeColor(status: ProjectStatus): string {
    if (!status) return 'secondary';

    switch (status) {
      case ProjectStatus.Active:
        return 'success';
      case ProjectStatus.Completed:
        return 'primary';
      case ProjectStatus.OnHold:
        return 'warning';
      case ProjectStatus.Planning:
        return 'secondary';
      default:
        return 'secondary';
    }
  }

  getPriorityBadgeColor(priority: ProjectPriority): string {
    if (!priority) return 'secondary';

    switch (priority) {
      case ProjectPriority.Critical:
        return 'danger';
      case ProjectPriority.High:
        return 'warning';
      case ProjectPriority.Medium:
        return 'secondary';
      case ProjectPriority.Low:
        return 'tertiary';
      default:
        return 'secondary';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  formatDate(date: Date | undefined): string {
    return date
      ? new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }).format(new Date(date))
      : 'N/A';
  }

  getStatusLabel(status: string | ProjectStatus): string {
    if (status === 'all') return 'All Status';
    if (!status) return 'Unknown';

    switch (status) {
      case ProjectStatus.Active:
        return 'Active';
      case ProjectStatus.Completed:
        return 'Completed';
      case ProjectStatus.OnHold:
        return 'On Hold';
      case ProjectStatus.Planning:
        return 'Planning';
      default:
        return status || 'Unknown';
    }
  }

  getPriorityLabel(priority: string | ProjectPriority): string {
    if (priority === 'all') return 'All Priority';
    switch (priority) {
      case ProjectPriority.Critical:
        return 'Critical';
      case ProjectPriority.High:
        return 'High';
      case ProjectPriority.Medium:
        return 'Medium';
      case ProjectPriority.Low:
        return 'Low';
      default:
        return priority;
    }
  }

  getStatusColor(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.Active:
        return '#1e8e5e'; // Modus Green
      case ProjectStatus.Completed:
        return '#0063a3'; // Modus Trimble Blue
      case ProjectStatus.OnHold:
        return '#e49325'; // Modus Yellow/Warning
      case ProjectStatus.Planning:
        return '#6a6e79'; // Modus Gray
      default:
        return '#6a6e79'; // Modus Gray
    }
  }

  getPriorityColor(priority: ProjectPriority): string {
    switch (priority) {
      case ProjectPriority.Critical:
        return '#da212c'; // Modus Red/Danger
      case ProjectPriority.High:
        return '#e49325'; // Modus Yellow/Warning
      case ProjectPriority.Medium:
        return '#0063a3'; // Modus Trimble Blue
      case ProjectPriority.Low:
        return '#6a6e79'; // Modus Gray
      default:
        return '#6a6e79'; // Modus Gray
    }
  }

  getProjectTypeLabel(projectType: string | undefined): string {
    if (!projectType) return '';
    const option = this.projectTypeSelectOptions.find((opt) => opt.value === projectType);
    return option ? option.label : projectType;
  }

  getProjectThumbnail(project: Project): string {
    // Return a placeholder gradient if no photo is available
    return `linear-gradient(135deg, ${project.color || '#0e416c'} 0%, ${this.darkenColor(project.color || '#0e416c')} 100%)`;
  }

  getProjectAddress(project: Project): string {
    // Build address from shipping fields (excluding zip code and country)
    const parts: string[] = [];

    if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
    if (project.shippingCity) parts.push(project.shippingCity);
    if (project.shippingProvinceState) parts.push(project.shippingProvinceState);

    // If we have address fields, return formatted address
    if (parts.length > 0) {
      return parts.join(', ');
    }

    // Fallback to location field if no address fields
    if (project.location) {
      const locationOption = this.locationOptions.find((opt) => opt.value === project.location);
      if (locationOption) return locationOption.label;
    }
    return 'No location specified';
  }

  getTagColor(tag: string): string {
    // Saturated color palette for better readability with outline style
    const colors = [
      '#3b82f6', // Blue
      '#10b981', // Green
      '#f59e0b', // Amber
      '#8b5cf6', // Purple
      '#ec4899', // Pink
      '#06b6d4', // Cyan
      '#f97316', // Orange
      '#14b8a6', // Teal
    ];

    // Create a consistent hash from the tag string
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = tag.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Map to one of 8 colors
    return colors[Math.abs(hash % colors.length)];
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    console.warn('Failed to load project image:', img.src);
    // Hide the broken image
    img.style.display = 'none';
  }

  onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
  }

  private darkenColor(color: string): string {
    // Simple color darkening - convert hex to rgb and darken
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 40);
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 40);
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 40);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // Navigate to create project wizard (replaces modal)
  openCreateModal(): void {
    this.router.navigate(['/sandbox/projects/create']);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    // Clear validation errors
    this.validationErrors.set({});
    // Reset form
    this.newProject.set({
      name: '',
      location: '',
      locationRegion: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      description: '',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      materialType: 'mixed',
      teamSize: 1,
      budget: 0,
      spent: 0,
      completion: 0,
      startDate: undefined,
      estimatedCompletion: undefined,
      projectType: '',
      company: '',
      shippingCountry: 'Canada',
      additionalCountry: 'Canada',
      projectSightMode: 'create',
      trimbleConnectMode: 'create',
      autoSyncAccess: true,
    });
  }

  // Tab handlers
  switchTab(tab: 'quick' | 'advanced'): void {
    this.activeTab.set(tab);
  }

  // Accordion handlers
  toggleAccordion(sectionId: string): void {
    const current = this.openAccordions();
    const newSet = new Set(current);
    if (newSet.has(sectionId)) {
      newSet.delete(sectionId);
    } else {
      newSet.add(sectionId);
    }
    this.openAccordions.set(newSet);
  }

  isAccordionOpen(sectionId: string): boolean {
    return this.openAccordions().has(sectionId);
  }

  // Tag autocomplete methods
  onTagSearchInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.tagSearchInput.set(input.value || '');
    this.highlightedTagIndex.set(0);
    this.showTagSuggestions.set(true);
  }

  clearTagInput(): void {
    this.tagSearchInput.set('');
    this.showTagSuggestions.set(false);
  }

  selectTag(tagName: string): void {
    const currentTags = this.newProject().tags || [];
    if (!currentTags.includes(tagName)) {
      this.newProject.update(p => ({
        ...p,
        tags: [...currentTags, tagName]
      }));
    }
    this.tagSearchInput.set('');
    this.showTagSuggestions.set(false);
  }

  createAndAddTag(): void {
    const tagName = this.tagSearchInput().trim();
    if (!tagName) return;
    
    const currentTags = this.newProject().tags || [];
    if (!currentTags.includes(tagName)) {
      this.newProject.update(p => ({
        ...p,
        tags: [...currentTags, tagName]
      }));
      if (!this.availableTags().includes(tagName)) {
        this.availableTags.update(tags => [...tags, tagName]);
      }
    }
    this.tagSearchInput.set('');
    this.showTagSuggestions.set(false);
  }

  onTagInputEnter(): void {
    const suggestions = this.filteredAvailableTags();
    const index = this.highlightedTagIndex();
    
    if (suggestions.length > 0 && index < suggestions.length) {
      this.selectTag(suggestions[index]);
    } else if (!this.tagExistsInAvailable()) {
      this.createAndAddTag();
    }
  }

  onTagArrowDown(): void {
    const maxIndex = this.filteredAvailableTags().length + (this.tagExistsInAvailable() ? 0 : 1) - 1;
    this.highlightedTagIndex.update(i => Math.min(i + 1, maxIndex));
  }

  onTagArrowUp(): void {
    this.highlightedTagIndex.update(i => Math.max(i - 1, 0));
  }

  removeTag(tagName: string): void {
    const currentTags = this.newProject().tags || [];
    this.newProject.update(p => ({
      ...p,
      tags: currentTags.filter(t => t !== tagName)
    }));
  }

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean | Date | undefined): void {
    const current = this.newProject();
    const updated = {
      ...current,
      [field]: value,
    };

    this.newProject.set(updated);

    // console.log('updateProjectField:', field, value, 'errors before:', this.validationErrors());

    // If there are any validation errors, re-validate to clear them dynamically
    if (Object.keys(this.validationErrors()).length > 0) {
      // Re-run validation with updated values
      const errors: Record<string, string> = {};
      const project = { ...updated }; // Use the updated values

      // Re-validate all required fields
      if (!project.name || (typeof project.name === 'string' && project.name.trim().length === 0)) {
        errors['name'] = 'Project Name is required.';
      }
      if (!project.sequence || (typeof project.sequence === 'string' && project.sequence.trim().length === 0)) {
        errors['sequence'] = 'Sequence is required.';
      }
      if (!project.startDate) {
        errors['startDate'] = 'Start Date is required.';
      }
      if (!project.estimatedCompletion) {
        errors['estimatedCompletion'] = 'End Date is required.';
      }
      if (
        !project.projectType ||
        (typeof project.projectType === 'string' && project.projectType.trim().length === 0)
      ) {
        errors['projectType'] = 'Project Type is required.';
      }
      if (
        !project.locationRegion ||
        (typeof project.locationRegion === 'string' && project.locationRegion.trim().length === 0)
      ) {
        errors['locationRegion'] = 'Region / Location is required.';
      }

      this.validationErrors.set(errors);
      // console.log('Re-validated, errors after:', this.validationErrors());
    }
  }

  // Event handlers for form inputs
  onInputChange(field: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.updateProjectField(field, value);
  }

  // Modus component event handlers
  onModusInputChange(field: string, event: any): void {
    // For modus-wc-text-input with inputChange event, value is nested in event.detail.target.value
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.updateProjectField(field, value);
  }

  onModusSelectChange(field: string, event: any): void {
    // inputChange event wraps native input event in detail property
    // The actual value is on event.detail.target.value
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail;
    // console.log('onModusSelectChange:', field, value);
    this.updateProjectField(field, value);
  }

  onModusNumberChange(field: string, event: CustomEvent): void {
    const value = Number(event.detail);
    this.updateProjectField(field, value);
  }

  onModusCheckboxChange(field: string, event: CustomEvent): void {
    const checked = event.detail;
    this.updateProjectField(field, checked);
  }

  onModusDateChange(field: string, event: any): void {
    // Formatted according to datePickerFormat
    let dateInputValue: string = event.detail.target.value;

    // Convert from date picker format to ISO8601
    let dateISO: string = this.modusWcDateFormatPipe.transform(dateInputValue, this.datePickerFormat(), 'iso8601');
    // console.log('onModusDateChange:', dateInputValue, '->', dateISO);
    this.updateProjectField(field, dateISO);
  }

  onSelectChange(field: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.updateProjectField(field, value);
  }

  onNumberChange(field: string, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.updateProjectField(field, value);
  }

  onCheckboxChange(field: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.updateProjectField(field, checked);
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      // Create a local URL for preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        this.updateProjectField('photoUrl', photoUrl);
      };
      reader.readAsDataURL(file);
    }
  }

  // Form validation
  // Validation errors signal
  validationErrors = signal<Record<string, string>>({});

  // Validate required fields
  validateForm(): boolean {
    const project = this.newProject();
    const errors: Record<string, string> = {};

    // Required: Project Name
    if (!project.name || project.name.trim().length === 0) {
      errors['name'] = 'Project name is required';
    }

    // Required: General Contractor
    if (!project.generalContractor || project.generalContractor.trim().length === 0) {
      errors['generalContractor'] = 'General contractor is required';
    }

    // Required: Project Type
    if (!project.projectType || project.projectType.trim().length === 0) {
      errors['projectType'] = 'Project type is required';
    }

    // Required: Start Date
    if (!project.startDate) {
      errors['startDate'] = 'Start date is required';
    }

    // Required: End Date
    if (!project.estimatedCompletion) {
      errors['estimatedCompletion'] = 'End date is required';
    }

    // Required: Region/Location
    if (!project.locationRegion || project.locationRegion.trim().length === 0) {
      errors['locationRegion'] = 'Region/Location is required';
    }

    // Required: Sequence (for project number generation)
    if (!project.sequence || project.sequence.trim().length === 0) {
      errors['sequence'] = 'Sequence is required';
    }

    this.validationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  // Create project
  createProject(): void {
    // Validate form
    if (!this.validateForm()) {
      const errorCount = Object.keys(this.validationErrors()).length;
      const errors = this.validationErrors();

      // Check if errors are in Quick Create tab
      const hasQuickTabErrors = !!(
        errors.name ||
        errors.generalContractor ||
        errors.sequence ||
        errors.startDate ||
        errors.estimatedCompletion ||
        errors.projectType ||
        errors.locationRegion
      );

      // If on Advanced tab but errors are in Quick Create
      if (this.activeTab() === 'advanced' && hasQuickTabErrors) {
        // Show toast notification
        console.warn(`⚠️ ${errorCount} required field(s) need attention in Quick Create tab`);
        // TODO: Add toast service when available
        // this.toastService.warning('Please complete required fields in the Quick Create tab');

        // Switch to Quick Create tab to show errors
        this.switchTab('quick');

        // Scroll to first error field after tab switch
        setTimeout(() => {
          const firstErrorField = document.querySelector('modus-wc-input-feedback');
          firstErrorField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }

      return;
    }

    const project = this.newProject();

    // Dispatch create project action through facade
    // The facade will handle the API call and update the store
    this.dataAccessFacade.createProject(project);
  }

  // Legacy method - keeping for compatibility
  isFormValid(): boolean {
    return this.validateForm();
  }

  // Card click handler
  onCardClick(card: ICard): void {
    const project = this.projects().find((p) => p.id === card.id);
    this.onProjectClick(project);
  }
  
  onSettingsClick(card: ICard): void {
    const project = this.projects().find((p) => p.id === card.id);
    if (project) {
      const slug = projectNameToSlug(project.name);
      if (this.dataAccessFacade.sandboxMode()) {
        // Navigate to sandbox project settings
        this.router.navigate(['/sandbox/projects', slug, 'settings']);
      } else {
        // Navigate to production project settings
        this.router.navigate(['/projects', slug, 'settings']);
      }
    }
  }
  
  onQuickViewClick(card: ICard): void {
    const project = this.projects().find((p) => p.id === card.id);
    if (project) {
      // Toggle quick view - if same project, close it; otherwise open new
      if (this.quickViewProject()?.id === project.id) {
        this.quickViewProject.set(null);
      } else {
        this.quickViewProject.set(project);
      }
    }
  }
  
  closeQuickView(): void {
    this.quickViewProject.set(null);
  }

  // Navigate to project details
  onProjectClick(project: Project): void {
    const slug = projectNameToSlug(project.name);
    if (this.dataAccessFacade.sandboxMode()) {
      // Navigate to sandbox project details (not main projects)
      this.router.navigate(['/sandbox/projects', slug]);
    } else {
      // this.router.navigate(['/projects', slug]);
    }
  }

  // Handle DataGrid row click
  onDataGridRowClick(e: any): void {
    if (e.data) {
      this.onProjectClick(e.data);
    }
  }

  // View mode persistence
  private loadViewMode(): 'grid' | 'list' | 'table' {
    const saved = localStorage.getItem('fabui-projects-view-mode');
    return saved === 'list' || saved === 'grid' || saved === 'table' ? (saved as 'grid' | 'list' | 'table') : 'grid';
  }

  private saveViewMode(mode: 'grid' | 'list' | 'table'): void {
    localStorage.setItem('fabui-projects-view-mode', mode);
  }

  private mapProjectsToCards(projects: Project[]): ICard[] {
    return projects.length > 0
      ? projects.map((project) => {
          if (this.showEnhancedCards) {
            return {
              id: project.id,
              name: project.name,
              description: project.description,
              number: project.number,
              statusColor: this.getStatusColor(project.status),
              statusText: this.getStatusLabel(project.status),
              priorityColor: this.getPriorityColor(project.priority),
              priorityText: this.getPriorityLabel(project.priority),
              location: this.getProjectAddress(project),
              teamSize: project.teamSize,
              materialType: project.materialType,
              estimatedCompletion: this.formatDate(
                project.estimatedCompletion instanceof Date ? project.estimatedCompletion : undefined
              ),
              actualCompletion: this.formatDate(
                project.actualCompletion instanceof Date ? project.actualCompletion : undefined
              ),
              completion: project.completion,
              cardPhoto: project.projectPhoto,
              color: project.color,
              generalContractor: project.generalContractor,
              type: this.getProjectTypeLabel(project.projectType),
              tags: project.tags,
              cardThumbnail: this.getProjectThumbnail(project),
            };
          } else {
            return {
              id: project.id,
              name: project.name,
              location: project.location,
              statusText: project.status,
              statusColor: this.getStatusColor(project.status),
            };
          }
        })
      : [];
  }
}
