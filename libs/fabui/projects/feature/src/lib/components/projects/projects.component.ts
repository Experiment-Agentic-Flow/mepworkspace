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
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade, ICard } from '@hcworkspace/fabui/shared/data-access';
import { CardComponent } from '@hcworkspace/fabui/shared/feature';
import { ModusWcDateFormatPipe, getDateFormatFromLocale, getProjectAddress } from '@hcworkspace/fabui/shared/util';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridModule } from 'devextreme-angular';
import { combineLatest } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectCreateModalComponent } from '../project-create-modal/project-create-modal.component';
import { ProjectListFilterComponent } from '../project-list-filter/project-list-filter.component';
import { ProjectListStatsComponent } from '../project-list-stats/project-list-stats.component';

// Select options interfaces
interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-projects',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    CardComponent,
    ProjectListStatsComponent,
    ProjectListFilterComponent,
    ProjectCreateModalComponent,
    ModusWcButton,
    DxDataGridModule,
  ],
  providers: [
    ModusWcDateFormatPipe,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly modusWcDateFormatPipe = inject(ModusWcDateFormatPipe);
  private readonly translocoService = inject(TranslocoService);
  public readonly projectsFacade = inject(ProjectsFacade);
  public readonly sharedFacade = inject(DataAccessFacade);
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
  locationOptions: SelectOption[] = [];

  @ViewChild('filterToolbar', { read: ElementRef }) filterToolbar?: ElementRef;
  @ViewChild('scrollableContent', { read: ElementRef }) scrollableContent?: ElementRef;

  // Create project modal state
  showCreateModal = signal(false);

  //--- handle this in settings/preferences later...
  datePickerFormat = signal<'mm-dd-yyyy' | 'mm/dd/yyyy' | 'dd-mm-yyyy' | 'dd/mm/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>(
    getDateFormatFromLocale()
  );
  datePickerWeekStartDay = signal<'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'>(
    'monday'
  );

  newProject = signal<Partial<Project>>({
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
    materialType: 'mixed' as const,
    teamSize: 1,
    budget: 0,
    spent: 0,
    completion: 0,
    startDate: undefined,
    estimatedCompletion: undefined,
    company: '',
    shippingCountry: 'usa',
    additionalCountry: '',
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

  sortOptions: SelectOption[] = [];

  buildingTypeOptions: SelectOption[] = [];

  // Project type options for select dropdown
  projectTypeSelectOptions: SelectOption[] = [];

  // Computed properties for counts
  get filteredCount(): number {
    return this.filteredProjects().length;
  }

  // Stats computed properties
  get activeProjectsCount(): number {
    // Count active projects from the current loaded projects
    return this.projects().filter((p) => p.status === ProjectStatus.Active).length;
  }

  get averageCompletion(): number {
    // Calculate average completion from current loaded projects
    const allProjects = this.projects();
    if (allProjects.length === 0) {
      return 0;
    }
    const totalCompletion = allProjects.reduce((sum, project) => sum + (project.completion || 0), 0);
    return Math.round(totalCompletion / allProjects.length);
  }

  constructor() {
    combineLatest({
      locationRegionPicklist: this.sharedFacade.locationRegionPicklist$,
      projectTypePicklist: this.sharedFacade.projectTypePicklist$,
      projectSortPicklist: this.sharedFacade.projectSortPicklist$,
      buildingTypePicklist: this.sharedFacade.buildingTypePicklist$,
    })
      .pipe(takeUntilDestroyed())
      .subscribe(({ locationRegionPicklist, projectTypePicklist, projectSortPicklist, buildingTypePicklist }) => {
        this.locationOptions = [
          { value: '', label: this.translocoService.translate('projects.picklists.selectPlaceholder') },
          ...locationRegionPicklist.map((item) => ({
            value: item.key,
            label: this.translocoService.translate(`projects.picklists.locationRegion.${item.key}`),
          })),
        ];
        this.projectTypeSelectOptions = [
          { value: '', label: this.translocoService.translate('projects.picklists.selectPlaceholder') },
          ...projectTypePicklist.map((item) => ({
            value: item.key,
            label: this.translocoService.translate(`projects.picklists.projectType.${item.key}`),
          })),
        ];
        this.sortOptions = [
          ...projectSortPicklist.map((item) => ({
            value: item.key,
            label: this.translocoService.translate(`projects.picklists.sortOptions.${item.key}`),
          })),
        ];
        this.buildingTypeOptions = [
          { value: '', label: this.translocoService.translate('projects.picklists.selectTypePlaceholder') },
          ...buildingTypePicklist.map((item) => ({
            value: item.key,
            label: this.translocoService.translate(`projects.picklists.buildingType.${item.key}`),
          })),
        ];
      });

    // Use combineLatest to ensure all data is available together
    combineLatest({
      projects: this.projectsFacade.projects$,
      totalCount: this.projectsFacade.totalProjectCount$,
      totalActive: this.projectsFacade.totalActiveProjects$,
      totalAvg: this.projectsFacade.totalAvgCompletion$,
    })
      .pipe(takeUntilDestroyed())
      .subscribe(({ projects, totalCount, totalActive, totalAvg }) => {
        // Update signals
        this.projects.set(projects);
        this.totalProjects.set(totalCount);
        this.totalActiveProjects.set(totalActive);
        this.totalAvgCompletion.set(totalAvg);
        this.applyFilters();

        // Update pagination state - only clear initialLoad when we have projects
        if (this.initialLoad() && projects.length > 0) {
          this.initialLoad.set(false);
        }
        this.loadingMore.set(false);

        // Check if there are more pages to load
        const hasMorePages = projects.length < totalCount;
        this.hasMore.set(hasMorePages);
      });

    // Subscribe to loading state
    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((loading: boolean) => {
      this.loading.set(loading);
    });

    // Subscribe to project creation success to close modal
    this.projectsFacade.createProjectSuccess$.pipe(takeUntilDestroyed()).subscribe((project) => {
      // Clear validation errors
      this.validationErrors.set({});

      // Close modal
      this.closeCreateModal();
    });
  }

  ngOnInit(): void {
    if (!this.sharedFacade.picklistsRead()) {
      this.sharedFacade.getPicklists([
        'LocationRegion',
        'ProjectType',
        'ProjectSortOption',
        'BuildingType',
        'MaterialOption',
      ]);
    }

    // Load first page of projects
    this.loadingMore.set(true);
    this.projectsFacade.getProjects(this.currentPage(), this.pageSize());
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
      // console.warn('⚠️ .page-container not found - lazy loading may not work');
    }
  }

  ngOnDestroy(): void {
    if (this.scrollContainer && this.scrollHandler) {
      this.scrollContainer.removeEventListener('scroll', this.scrollHandler);
    }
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
    this.projectsFacade.getProjects(this.currentPage(), this.pageSize());
  }

  // Close all dropdowns
  closeAllDropdowns(): void {
    this.showStatusDropdown.set(false);
    this.showPriorityDropdown.set(false);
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
  }

  // Scroll detection for lazy loading (called from scroll listener on .main-content)
  onScroll(): void {
    if (!this.scrollContainer) return;

    const scrollTop = this.scrollContainer.scrollTop;
    const containerHeight = this.scrollContainer.clientHeight;
    const scrollHeight = this.scrollContainer.scrollHeight;
    const scrollPosition = scrollTop + containerHeight;
    const threshold = 0.8; // Trigger at 80% scroll
    // const scrollPercentage = (scrollPosition / scrollHeight) * 100;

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

  toggleSortDropdown(): void {
    this.showSortDropdown.update((value) => !value);
  }

  selectSort(value: string): void {
    this.sortBy.set(value);
    this.showSortDropdown.set(false);
    this.applyFilters();
  }

  onSearchChange(event: Event): void {
    const customEvent = event as CustomEvent;
    const searchTerm = customEvent.detail?.toLowerCase() || '';
    this.searchTerm.set(searchTerm);
    this.applyFilters();
  }

  onSearchInputChange(searchTerm: string): void {
    // Received from child component output - already processed as lowercase trimmed string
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

  getStatusLabel(status: string | ProjectStatus): string {
    if (status === 'all') return this.translocoService.translate('projects.status.all');
    if (!status) return this.translocoService.translate('projects.status.unknown');

    switch (status) {
      case ProjectStatus.Active:
        return this.translocoService.translate('projects.status.ACTIVE');
      case ProjectStatus.Completed:
        return this.translocoService.translate('projects.status.COMPLETED');
      case ProjectStatus.OnHold:
        return this.translocoService.translate('projects.status.ON_HOLD');
      case ProjectStatus.Planning:
        return this.translocoService.translate('projects.status.PLANNING');
      default:
        return status || this.translocoService.translate('projects.status.unknown');
    }
  }

  getPriorityLabel(priority: string | ProjectPriority): string {
    if (priority === 'all') return this.translocoService.translate('projects.priority.all');
    switch (priority) {
      case ProjectPriority.Critical:
        return this.translocoService.translate('projects.priority.CRITICAL');
      case ProjectPriority.High:
        return this.translocoService.translate('projects.priority.HIGH');
      case ProjectPriority.Medium:
        return this.translocoService.translate('projects.priority.MEDIUM');
      case ProjectPriority.Low:
        return this.translocoService.translate('projects.priority.LOW');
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

  // Modal handlers
  openCreateModal(): void {
    this.showCreateModal.set(true);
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

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean | Date | undefined): void {
    const current = this.newProject();
    const updated = {
      ...current,
      [field]: value,
    };
    this.newProject.set(updated);

    // If there are any validation errors, re-validate to clear them dynamically
    if (Object.keys(this.validationErrors()).length > 0) {
      // Re-run validation with updated values
      const errors: Record<string, string> = {};
      const project = { ...updated }; // Use the updated values

      // Re-validate all required fields
      if (!project.name || (typeof project.name === 'string' && project.name.trim().length === 0)) {
        errors['name'] = this.translocoService.translate('projects.validation.projectNameRequired');
      }
      if (!project.sequence || (typeof project.sequence === 'string' && project.sequence.trim().length === 0)) {
        errors['sequence'] = this.translocoService.translate('projects.validation.sequenceRequired');
      }
      if (!project.startDate) {
        errors['startDate'] = this.translocoService.translate('projects.validation.startDateRequired');
      }
      if (!project.estimatedCompletion) {
        errors['estimatedCompletion'] = this.translocoService.translate('projects.validation.endDateRequired');
      }
      if (
        !project.projectType ||
        (typeof project.projectType === 'string' && project.projectType.trim().length === 0)
      ) {
        errors['projectType'] = this.translocoService.translate('projects.validation.projectTypeRequired');
      }
      if (
        !project.locationRegion ||
        (typeof project.locationRegion === 'string' && project.locationRegion.trim().length === 0)
      ) {
        errors['locationRegion'] = this.translocoService.translate('projects.validation.regionLocationRequired');
      }
      this.validationErrors.set(errors);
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
      errors['name'] = this.translocoService.translate('projects.validation.projectNameRequired');
    }

    // Required: Project Type
    if (!project.projectType || project.projectType.trim().length === 0) {
      errors['projectType'] = this.translocoService.translate('projects.validation.projectTypeRequired');
    }

    // Required: Start Date
    if (!project.startDate) {
      errors['startDate'] = this.translocoService.translate('projects.validation.startDateRequired');
    }

    // Required: End Date
    if (!project.estimatedCompletion) {
      errors['estimatedCompletion'] = this.translocoService.translate('projects.validation.endDateRequired');
    }

    // Required: Region/Location
    if (!project.locationRegion || project.locationRegion.trim().length === 0) {
      errors['locationRegion'] = this.translocoService.translate('projects.validation.regionLocationRequired');
    }

    // Required: Sequence (for project number generation)
    if (!project.sequence || project.sequence.trim().length === 0) {
      errors['sequence'] = this.translocoService.translate('projects.validation.sequenceRequired');
    }

    this.validationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  // Create project
  createProject(): void {
    // Validate form
    if (!this.validateForm()) {
      const errorCount = Object.keys(this.validationErrors()).length;
      console.warn(`⚠️ ${errorCount} required field(s) need attention`);
      // TODO: Add toast service when available
      // this.toastService.warning('Please complete all required fields');
      return;
    }

    const project = this.newProject();

    // Dispatch create project action through facade
    // The facade will handle the API call and update the store
    this.projectsFacade.createProject(project);
  }

  openWizardPage(): void {
    this.router.navigate(['/projects/edit/wizard']);
  }

  // Legacy method - keeping for compatibility
  isFormValid(): boolean {
    return this.validateForm();
  }

  // Card click handler
  onCardClick(card: ICard): void {
    const project = this.projects().find((p) => p.id === card.id);
    this.onProjectClick(project as Project);
  }

  // Navigate to project details
  onProjectClick(project: Project): void {
    this.router.navigate(['/projects', project.id]);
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
              location: getProjectAddress(project as Project),
              teamSize: project.teamSize,
              materialType: project.materialType,
              estimatedCompletion: project.estimatedCompletion,
              actualCompletion: project.actualCompletion,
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
