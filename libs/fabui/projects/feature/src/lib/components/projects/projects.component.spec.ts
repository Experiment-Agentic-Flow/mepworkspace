import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, of } from 'rxjs';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import { ProjectsComponent } from './projects.component';

jest.mock('../project-create-modal/project-create-modal.component', () => ({
  ProjectCreateModalComponent: class {},
}));

jest.mock('../project-list-filter/project-list-filter.component', () => ({
  ProjectListFilterComponent: class {},
}));

jest.mock('../project-list-stats/project-list-stats.component', () => ({
  ProjectListStatsComponent: class {},
}));

jest.mock('../projects-toolbar-panel/projects-toolbar-panel.component', () => ({
  ProjectsToolbarPanelComponent: class {
    openFilters(): void {}
  },
}));

describe('ProjectsComponent', () => {
  let fixture: ComponentFixture<ProjectsComponent>;
  let component: ProjectsComponent;
  let projectsFacadeMock: {
    projects$: Observable<Project[]>;
    totalProjectCount$: Observable<number>;
    totalActiveProjects$: Observable<number>;
    totalAvgCompletion$: Observable<number>;
    loading$: Observable<boolean>;
    createProjectSuccess$: Observable<Project | null>;
    getProjects: jest.Mock;
    createProject: jest.Mock;
  };
  let sharedFacadeMock: {
    locationRegionPicklist$: Observable<Array<{ key: string }>>;
    projectTypePicklist$: Observable<Array<{ key: string }>>;
    projectSortPicklist$: Observable<Array<{ key: string }>>;
    buildingTypePicklist$: Observable<Array<{ key: string }>>;
    picklistsRead: jest.Mock;
    getPicklists: jest.Mock;
  };

  const createFilterState = (overrides: Partial<ProjectsFilterState> = {}): ProjectsFilterState => ({
    searchTerm: '',
    selectedStatus: 'all',
    selectedPriority: 'all',
    selectedProjectType: 'all',
    selectedBuildingType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedCompany: 'all',
    selectedGeneralContractor: 'all',
    selectedProjectManager: 'all',
    selectedShopForeman: 'all',
    selectedSiteSuperintendent: 'all',
    selectedTags: [],
    hideCompleted: false,
    sortBy: 'number',
    ...overrides,
  });

  const createProject = (overrides: Partial<Project> = {}): Project => ({
    id: 'project-1',
    name: 'Alpha Project',
    location: 'Dallas',
    description: 'Test project',
    status: ProjectStatus.Active,
    priority: ProjectPriority.Medium,
    startDate: '2024-01-10T00:00:00.000Z',
    materialType: 'mixed',
    budget: 1000,
    spent: 100,
    estimatedCompletion: '2024-12-31T00:00:00.000Z',
    completion: 10,
    teamSize: 3,
    ...overrides,
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  };

  beforeEach(async () => {
    projectsFacadeMock = {
      projects$: of<Project[]>([]),
      totalProjectCount$: of<number>(0),
      totalActiveProjects$: of<number>(0),
      totalAvgCompletion$: of<number>(0),
      loading$: of<boolean>(false),
      createProjectSuccess$: of<Project | null>(null),
      getProjects: jest.fn(),
      createProject: jest.fn(),
    };

    sharedFacadeMock = {
      locationRegionPicklist$: of([{ key: 'na' }]),
      projectTypePicklist$: of([{ key: 'pipe' }]),
      projectSortPicklist$: of([{ key: 'number' }]),
      buildingTypePicklist$: of([{ key: 'commercial' }]),
      picklistsRead: jest.fn().mockReturnValue(true),
      getPicklists: jest.fn(),
    };

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        addListener: jest.fn(),
        removeListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [
        { provide: ProjectsFacade, useValue: projectsFacadeMock },
        { provide: DataAccessFacade, useValue: sharedFacadeMock },
        {
          provide: TranslocoService,
          useValue: {
            translate: (key: string) => key,
          },
        },
        {
          provide: ModusWcDateFormatPipe,
          useValue: { transform: (value: string) => value },
        },
        { provide: Router, useValue: { navigate: jest.fn() } },
      ],
    })
      .overrideComponent(ProjectsComponent, { set: { template: '', imports: [] } })
      .compileComponents();
  });

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should request picklists and projects on init when picklists are not cached', () => {
    sharedFacadeMock.picklistsRead.mockReturnValue(false);

    createComponent();

    expect(sharedFacadeMock.getPicklists).toHaveBeenCalledWith([
      'LocationRegion',
      'ProjectType',
      'ProjectSortOption',
      'BuildingType',
      'MaterialOption',
      'Priority',
    ]);
    expect(projectsFacadeMock.getProjects).toHaveBeenCalledWith(1, 100);
  });

  it('should build select options from picklists', () => {
    sharedFacadeMock.locationRegionPicklist$ = of([{ key: 'na' }]);
    sharedFacadeMock.projectTypePicklist$ = of([{ key: 'pipe' }]);
    sharedFacadeMock.projectSortPicklist$ = of([{ key: 'name' }]);
    sharedFacadeMock.buildingTypePicklist$ = of([{ key: 'commercial' }]);

    createComponent();

    expect(component.locationOptions[1].value).toBe('na');
    expect(component.projectTypeSelectOptions[1].value).toBe('pipe');
    expect(component.sortOptions[0].value).toBe('name');
    expect(component.buildingTypeOptions[1].value).toBe('commercial');
  });

  it('should persist view mode changes', () => {
    createComponent();

    component.onViewModeChange('list');

    expect(component.viewMode()).toBe('list');
    expect(localStorage.getItem('fabui-projects-view-mode')).toBe('list');
  });

  it('should load view mode from storage when available', () => {
    localStorage.setItem('fabui-projects-view-mode', 'table');

    createComponent();

    expect(component.viewMode()).toBe('table');
  });

  it('should default to grid view when storage value is invalid', () => {
    localStorage.setItem('fabui-projects-view-mode', 'unknown');

    createComponent();

    expect(component.viewMode()).toBe('grid');
  });

  it('should compute active filter count for mixed filters', () => {
    createComponent();

    component.onFilterChange(
      createFilterState({
        searchTerm: 'alpha',
        selectedStatus: [ProjectStatus.Active, ProjectStatus.OnHold],
        selectedPriority: ProjectPriority.High,
        selectedProjectType: 'pipe',
        selectedTags: ['tag-a'],
      })
    );

    expect(component.activeFilterCount()).toBe(5);
  });

  it('should filter projects based on status and priority', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'active-high', status: ProjectStatus.Active, priority: ProjectPriority.High }),
      createProject({ id: 'completed-low', status: ProjectStatus.Completed, priority: ProjectPriority.Low }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedStatus: ProjectStatus.Active,
        selectedPriority: ProjectPriority.High,
        hideCompleted: true,
        sortBy: 'name',
      })
    );

    expect(component.filteredCount()).toBe(1);
    expect(component.filteredProjects()[0].id).toBe('active-high');
  });

  it('should apply multi-select status filter', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'active', status: ProjectStatus.Active }),
      createProject({ id: 'on-hold', status: ProjectStatus.OnHold }),
      createProject({ id: 'completed', status: ProjectStatus.Completed }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedStatus: [ProjectStatus.Active, ProjectStatus.OnHold],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['active', 'on-hold']);
  });

  it('should filter by search term and tags', () => {
    createComponent();

    component.projects.set([
      createProject({
        id: 'match-tag',
        name: 'Gamma',
        location: 'Houston',
        description: 'Bridge install',
        tags: ['prefab', 'priority'],
      }),
      createProject({
        id: 'match-name',
        name: 'Omega Prefab',
        location: 'Austin',
        description: 'Shop',
      }),
      createProject({
        id: 'no-match',
        name: 'Delta',
        location: 'Dallas',
        description: 'Warehouse',
      }),
    ]);

    component.onFilterChange(
      createFilterState({
        searchTerm: 'prefab',
        sortBy: 'name',
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['match-tag', 'match-name']);
  });

  it('should filter by advanced fields and multi-select priorities', () => {
    createComponent();

    component.projects.set([
      createProject({
        id: 'match',
        projectType: 'pipe',
        buildingType: 'commercial',
        assignedShop: 'shop-a',
        company: 'acme',
        generalContractor: 'gc-1',
        projectManager: 'pm-1',
        foreman: 'fm-1',
        superintendent: 'sup-1',
        tags: ['tag-1', 'tag-2'],
        priority: ProjectPriority.High,
        status: ProjectStatus.Active,
      }),
      createProject({ id: 'other', projectType: 'hvac' }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedProjectType: 'pipe',
        selectedBuildingType: 'commercial',
        selectedAssignedShop: 'shop-a',
        selectedCompany: 'acme',
        selectedGeneralContractor: 'gc-1',
        selectedProjectManager: 'pm-1',
        selectedShopForeman: 'fm-1',
        selectedSiteSuperintendent: 'sup-1',
        selectedTags: ['tag-1'],
        selectedPriority: [ProjectPriority.High],
        selectedStatus: [ProjectStatus.Active],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['match']);
  });

  it('should keep projects when multi-select filters are empty', () => {
    createComponent();

    component.projects.set([createProject({ id: 'one' }), createProject({ id: 'two' })]);

    component.onFilterChange(
      createFilterState({
        selectedStatus: [],
        selectedPriority: [],
        selectedDueDate: [],
      })
    );

    expect(component.filteredProjects().length).toBe(2);
  });

  it('should filter by search fields across address and status', () => {
    createComponent();

    component.projects.set([
      createProject({
        id: 'addr',
        shippingStreetAddress: '123 Main St',
        shippingCity: 'Austin',
        shippingCountry: 'USA',
        status: ProjectStatus.Active,
      }),
      createProject({ id: 'priority', priority: ProjectPriority.High }),
      createProject({ id: 'number', number: 'P-001', prefix: 'P', sequence: '001' }),
    ]);

    component.onFilterChange(createFilterState({ searchTerm: 'austin' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['addr']);

    component.onFilterChange(createFilterState({ searchTerm: 'high' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['priority']);

    component.onFilterChange(createFilterState({ searchTerm: 'p-001' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['number']);
  });

  it('should match search terms against prefix or suffix', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'prefix', prefix: 'ABC', number: 'ABC-001' }),
      createProject({ id: 'suffix', suffix: 'ZZ', number: '001-ZZ' }),
    ]);

    component.onFilterChange(createFilterState({ searchTerm: 'abc' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['prefix']);

    component.onFilterChange(createFilterState({ searchTerm: 'zz' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['suffix']);
  });

  it('should match search terms across details and contacts', () => {
    createComponent();

    component.projects.set([
      createProject({
        id: 'details',
        materialType: 'steel',
        company: 'acme',
      }),
      createProject({
        id: 'contacts',
        foreman: 'Sam',
        projectManager: 'Taylor',
        architect: 'Jordan',
        constructionManager: 'Lee',
      }),
    ]);

    component.onFilterChange(createFilterState({ searchTerm: 'steel' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['details']);

    component.onFilterChange(createFilterState({ searchTerm: 'taylor' }));
    expect(component.filteredProjects().map((project) => project.id)).toEqual(['contacts']);
  });

  it('should filter by due date range', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'within', estimatedCompletion: '2024-06-15T00:00:00.000Z' }),
      createProject({ id: 'outside', estimatedCompletion: '2025-01-01T00:00:00.000Z' }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedDueDate: ['2024-06-01', '2024-06-30'],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['within']);
  });

  it('should filter by due date from-only', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'after', estimatedCompletion: '2024-07-01T00:00:00.000Z' }),
      createProject({ id: 'before', estimatedCompletion: '2024-05-01T00:00:00.000Z' }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedDueDate: ['2024-06-01', ''],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['after']);
  });

  it('should filter by due date to-only', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'early', estimatedCompletion: '2024-03-01T00:00:00.000Z' }),
      createProject({ id: 'late', estimatedCompletion: '2024-10-01T00:00:00.000Z' }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedDueDate: ['', '2024-06-30'],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['early']);
  });

  it('should sort projects by name', () => {
    createComponent();

    component.projects.set([createProject({ id: 'b', name: 'Beta' }), createProject({ id: 'a', name: 'Alpha' })]);

    component.onFilterChange(createFilterState({ sortBy: 'name' }));

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['a', 'b']);
  });

  it('should sort projects by due date', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'late', estimatedCompletion: '2024-12-01T00:00:00.000Z' }),
      createProject({ id: 'early', estimatedCompletion: '2024-02-01T00:00:00.000Z' }),
    ]);

    component.onFilterChange(createFilterState({ sortBy: 'dueDate' }));

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['early', 'late']);
  });

  it('should sort projects by project type', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'b', projectType: 'pipe' }),
      createProject({ id: 'a', projectType: 'hvac' }),
    ]);

    component.onFilterChange(createFilterState({ sortBy: 'projectType' }));

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['a', 'b']);
  });

  it('should keep ordering when sort key is unknown', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'first', name: 'Alpha' }),
      createProject({ id: 'second', name: 'Beta' }),
    ]);

    component.onFilterChange(createFilterState({ sortBy: 'unknown' }));

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['first', 'second']);
  });

  it('should prevent createProject when validation fails', () => {
    createComponent();

    component.createProject();

    expect(projectsFacadeMock.createProject).not.toHaveBeenCalled();
    expect(component.validationErrors()['name']).toBe('projects.validation.projectNameRequired');
    expect(component.validationErrors()['sequence']).toBe('projects.validation.sequenceRequired');
  });

  it('should clear validation errors after required fields are updated', () => {
    createComponent();

    component.createProject();
    component.updateProjectField('name', 'Delta');
    component.updateProjectField('sequence', '123');
    component.updateProjectField('startDate', '2024-05-10');
    component.updateProjectField('estimatedCompletion', '2024-12-10');
    component.updateProjectField('projectType', 'pipe');
    component.updateProjectField('locationRegion', 'na');

    expect(component.validationErrors()).toEqual({});
  });

  it('should call facade createProject when validation passes', () => {
    createComponent();

    component.newProject.set({
      name: 'Project Beta',
      projectType: 'pipe',
      startDate: '2024-04-01T00:00:00.000Z',
      estimatedCompletion: '2024-10-01T00:00:00.000Z',
      locationRegion: 'na',
      sequence: '001',
      location: 'Austin',
      description: 'Valid project',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      materialType: 'mixed',
      budget: 0,
      spent: 0,
      completion: 0,
      teamSize: 1,
    });

    component.createProject();

    expect(projectsFacadeMock.createProject).toHaveBeenCalled();
  });

  it('should open and close the create modal while resetting state', () => {
    createComponent();

    component.openCreateModal();
    component.validationErrors.set({ name: 'missing' });
    component.newProject.set({
      name: 'Temp',
      location: 'Denver',
      description: 'Temp',
      status: ProjectStatus.Active,
      priority: ProjectPriority.Low,
      materialType: 'mixed',
      budget: 0,
      spent: 0,
      completion: 0,
      teamSize: 1,
    });

    component.closeCreateModal();

    expect(component.showCreateModal()).toBe(false);
    expect(component.validationErrors()).toEqual({});
    expect(component.newProject().name).toBe('');
    expect(component.newProject().shippingCountry).toBe('Canada');
  });

  it('should close the modal when create project succeeds', () => {
    const success$ = new Subject<Project>();
    projectsFacadeMock.createProjectSuccess$ = success$.asObservable();

    createComponent();
    component.showCreateModal.set(true);
    component.validationErrors.set({ name: 'missing' });

    success$.next(createProject({ id: 'created' }));

    expect(component.showCreateModal()).toBe(false);
    expect(component.validationErrors()).toEqual({});
  });

  it('should load next page when available', () => {
    createComponent();

    component.hasMore.set(true);
    component.loadingMore.set(false);
    component.currentPage.set(1);

    component.loadNextPage();

    expect(component.currentPage()).toBe(2);
    expect(projectsFacadeMock.getProjects).toHaveBeenCalledWith(2, 100);
  });

  it('should load next page when scrolled near the bottom', () => {
    createComponent();

    component.hasMore.set(true);
    component.loadingMore.set(false);
    (component as any).scrollContainer = {
      scrollTop: 80,
      clientHeight: 100,
      scrollHeight: 200,
    } as HTMLElement;

    const loadSpy = jest.spyOn(component, 'loadNextPage').mockImplementation(() => undefined);

    component.onScroll();

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should not load next page on scroll when no more pages', () => {
    createComponent();

    component.hasMore.set(false);
    component.loadingMore.set(false);
    (component as any).scrollContainer = {
      scrollTop: 80,
      clientHeight: 100,
      scrollHeight: 200,
    } as HTMLElement;

    const loadSpy = jest.spyOn(component, 'loadNextPage').mockImplementation(() => undefined);

    component.onScroll();

    expect(loadSpy).not.toHaveBeenCalled();
  });

  it('should not load next page when already loading or no more pages', () => {
    createComponent();

    component.hasMore.set(false);
    component.loadingMore.set(true);

    component.loadNextPage();

    expect(projectsFacadeMock.getProjects).not.toHaveBeenCalledWith(2, 100);
  });

  it('should skip scroll handling when no container is set', () => {
    createComponent();

    (component as any).scrollContainer = null;

    component.onScroll();

    expect(component.currentPage()).toBe(1);
  });

  it('should close dropdowns when clicking outside the filter toolbar', () => {
    createComponent();

    component.showStatusDropdown.set(true);
    component.showPriorityDropdown.set(true);
    (component as any).filterToolbar = { nativeElement: { contains: () => false } };

    component.onDocumentClick(new MouseEvent('click'));

    expect(component.showStatusDropdown()).toBe(false);
    expect(component.showPriorityDropdown()).toBe(false);
  });

  it('should keep dropdowns open when clicking inside the toolbar', () => {
    createComponent();

    component.showStatusDropdown.set(true);
    component.showPriorityDropdown.set(true);
    (component as any).filterToolbar = { nativeElement: { contains: () => true } };

    component.onDocumentClick(new MouseEvent('click'));

    expect(component.showStatusDropdown()).toBe(true);
    expect(component.showPriorityDropdown()).toBe(true);
  });

  it('should close dropdowns on toolbar mouse leave', () => {
    createComponent();

    component.showStatusDropdown.set(true);
    component.showPriorityDropdown.set(true);

    component.onFilterToolbarMouseLeave();

    expect(component.showStatusDropdown()).toBe(false);
    expect(component.showPriorityDropdown()).toBe(false);
  });

  it('should open the toolbar panel when toggling filters', () => {
    createComponent();

    const openFilters = jest.fn();
    component.toolbarPanel = { openFilters } as any;

    component.onFilterPanelToggle();

    expect(openFilters).toHaveBeenCalled();
  });

  it('should ignore filter toggle when toolbar panel is missing', () => {
    createComponent();

    component.toolbarPanel = undefined;

    expect(() => component.onFilterPanelToggle()).not.toThrow();
  });

  it('should update toolbar panel width on resize', () => {
    createComponent();

    component.onToolbarPanelResizeChanged({ width: 420, height: 0, layout: {} });

    expect(component.toolbarPanelWidth()).toBe(420);
  });

  it('should ignore toolbar resize when width is undefined', () => {
    createComponent();

    const initial = component.toolbarPanelWidth();

    component.onToolbarPanelResizeChanged({ height: 0, layout: {} } as any);

    expect(component.toolbarPanelWidth()).toBe(initial);
  });

  it('should toggle toolbar panel open state', () => {
    createComponent();

    component.onToolbarPanelOpened();
    expect(component.toolbarPanelOpen()).toBe(true);

    component.onToolbarPanelClosed();
    expect(component.toolbarPanelOpen()).toBe(false);
  });

  it('should provide status and priority labels', () => {
    createComponent();

    expect(component.getStatusLabel('all')).toBe('projects.status.all');
    expect(component.getStatusLabel(ProjectStatus.Completed)).toBe('projects.status.COMPLETED');
    expect(component.getPriorityLabel('all')).toBe('projects.priority.all');
    expect(component.getPriorityLabel(ProjectPriority.High)).toBe('projects.priority.HIGH');
  });

  it('should return fallback labels for unknown status and priority', () => {
    createComponent();

    expect(component.getStatusLabel('unknown')).toBe('unknown');
    expect(component.getStatusLabel('')).toBe('projects.status.unknown');
    expect(component.getPriorityLabel('custom')).toBe('custom');
  });

  it('should resolve all status and priority labels', () => {
    createComponent();

    expect(component.getStatusLabel(ProjectStatus.OnHold)).toBe('projects.status.ON_HOLD');
    expect(component.getStatusLabel(ProjectStatus.Planning)).toBe('projects.status.PLANNING');
    expect(component.getPriorityLabel(ProjectPriority.Medium)).toBe('projects.priority.MEDIUM');
    expect(component.getPriorityLabel(ProjectPriority.Low)).toBe('projects.priority.LOW');
    expect(component.getPriorityLabel(ProjectPriority.Critical)).toBe('projects.priority.CRITICAL');
  });

  it('should return status and priority colors', () => {
    createComponent();

    expect(component.getStatusColor(ProjectStatus.Active)).toBe('#1e8e5e');
    expect(component.getStatusColor(ProjectStatus.Planning)).toBe('#6a6e79');
    expect(component.getStatusColor(ProjectStatus.Completed)).toBe('#0063a3');
    expect(component.getStatusColor(ProjectStatus.OnHold)).toBe('#e49325');
    expect(component.getPriorityColor(ProjectPriority.Critical)).toBe('#da212c');
    expect(component.getPriorityColor(ProjectPriority.High)).toBe('#e49325');
    expect(component.getPriorityColor(ProjectPriority.Medium)).toBe('#0063a3');
    expect(component.getPriorityColor(ProjectPriority.Low)).toBe('#6a6e79');
  });

  it('should resolve project type label from select options', () => {
    createComponent();

    component.projectTypeSelectOptions = [{ value: 'pipe', label: 'Pipe' }];

    expect(component.getProjectTypeLabel('pipe')).toBe('Pipe');
    expect(component.getProjectTypeLabel('other')).toBe('other');
    expect(component.getProjectTypeLabel(undefined)).toBe('');
  });

  it('should build project thumbnails from color', () => {
    createComponent();

    const thumbnail = component.getProjectThumbnail(createProject({ color: '#336699' }));

    expect(thumbnail).toContain('#336699');
    expect(thumbnail).toContain('linear-gradient');
  });

  it('should map cards with enhanced and compact modes', () => {
    createComponent();

    const project = createProject({ id: 'card-1', color: '#123456', projectType: 'pipe' });

    component.filteredProjects.set([project]);

    component.showEnhancedCards = true;
    const enhanced = component.cards();

    component.showEnhancedCards = false;
    component.filteredProjects.set([project]);
    const compact = component.cards();

    expect(enhanced[0].id).toBe('card-1');
    expect(enhanced[0].statusText).toBe('projects.status.ACTIVE');
    expect(compact[0].location).toBe('Dallas');
  });

  it('should return empty cards when no projects are filtered', () => {
    createComponent();

    component.filteredProjects.set([]);

    expect(component.cards()).toEqual([]);
  });

  it('should handle navigation from card and data grid clicks', () => {
    createComponent();

    const router = TestBed.inject(Router);
    component.projects.set([createProject({ id: 'route-1' })]);

    component.onCardClick({ id: 'route-1' } as any);
    component.onDataGridRowClick({ data: createProject({ id: 'route-2' }) });

    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'route-1']);
    expect(router.navigate).toHaveBeenCalledWith(['/projects', 'route-2']);
  });

  it('should handle search input and sort toggles', () => {
    createComponent();

    component.toggleSortDropdown();
    expect(component.showSortDropdown()).toBe(true);

    component.selectSort('name');
    expect(component.sortBy()).toBe('name');
    expect(component.showSortDropdown()).toBe(false);

    component.toggleSortDropdown();
    expect(component.showSortDropdown()).toBe(true);
  });

  it('should update sort via child sort change handler', () => {
    createComponent();

    component.onSortChange('name');

    expect(component.currentFilterState().sortBy).toBe('name');
  });

  it('should update search term from different inputs', () => {
    createComponent();

    component.onSearchChange(new CustomEvent('input', { detail: 'abc' }));
    expect(component.searchTerm()).toBe('abc');

    component.onSearchInputChange('def');
    expect(component.searchTerm()).toBe('def');

    component.onSearchChange(new CustomEvent('input'));
    expect(component.searchTerm()).toBe('');
  });

  it('should toggle archived and completed filters', () => {
    createComponent();

    component.onShowArchivedChange({ target: { checked: true } } as any);
    expect(component.showArchived()).toBe(true);

    const current = component.hideCompleted();
    component.toggleHideCompleted();
    expect(component.hideCompleted()).toBe(!current);
  });

  it('should update fields via input handlers', () => {
    createComponent();

    component.onInputChange('name', { target: { value: 'Alpha' } } as any);
    component.onSelectChange('projectType', { target: { value: 'pipe' } } as any);
    component.onNumberChange('teamSize', { target: { value: '3' } } as any);
    component.onCheckboxChange('autoSyncAccess', { target: { checked: false } } as any);

    expect(component.newProject().name).toBe('Alpha');
    expect(component.newProject().projectType).toBe('pipe');
    expect(component.newProject().teamSize).toBe(3);
    expect(component.newProject().autoSyncAccess).toBe(false);
  });

  it('should update fields via Modus handlers', () => {
    createComponent();

    component.onModusInputChange('name', { detail: { target: { value: 'Beta' } } } as any);
    component.onModusSelectChange('projectType', { detail: { target: { value: 'pipe' } } } as any);
    component.onModusNumberChange('budget', { detail: 42 } as any);
    component.onModusCheckboxChange('autoSyncAccess', { detail: true } as any);

    expect(component.newProject().name).toBe('Beta');
    expect(component.newProject().projectType).toBe('pipe');
    expect(component.newProject().budget).toBe(42);
    expect(component.newProject().autoSyncAccess).toBe(true);
  });

  it('should handle Modus events with fallback payloads', () => {
    createComponent();

    component.onModusInputChange('name', { target: { value: 'Gamma' } } as any);
    component.onModusSelectChange('projectType', { detail: 'pipe' } as any);
    component.onModusSelectChange('projectType', { target: { value: 'hvac' } } as any);

    expect(component.newProject().name).toBe('Gamma');
    expect(component.newProject().projectType).toBe('hvac');
  });

  it('should update date fields via Modus date handler', () => {
    createComponent();

    component.onModusDateChange('startDate', { detail: { target: { value: '01/02/2024' } } } as any);

    expect(component.newProject().startDate).toContain('2024-01-02');
  });

  it('should handle image error by hiding the element', () => {
    createComponent();

    const img = document.createElement('img');
    img.style.display = 'block';

    component.onImageError({ target: img } as any);

    expect(img.style.display).toBe('none');
  });

  it('should handle image load without errors', () => {
    createComponent();

    const img = document.createElement('img');

    expect(() => component.onImageLoad({ target: img } as any)).not.toThrow();
  });

  it('should process mobile detection with legacy matchMedia listeners', () => {
    const addListener = jest.fn();
    (window as any).matchMedia = jest.fn().mockImplementation(() => ({
      matches: false,
      addListener,
      removeListener: jest.fn(),
    }));

    createComponent();

    expect(addListener).toHaveBeenCalled();
  });

  it('should process mobile detection with modern matchMedia listeners', () => {
    const addEventListener = jest.fn();
    (window as any).matchMedia = jest.fn().mockImplementation(() => ({
      matches: true,
      addEventListener,
      removeEventListener: jest.fn(),
    }));

    Object.defineProperty(window, 'innerWidth', { value: 500, configurable: true });

    createComponent();

    expect(addEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(component.isMobileViewport()).toBe(true);
  });

  it('should exclude projects without tags when tag filter is applied', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'with-tags', tags: ['alpha'] }),
      createProject({ id: 'no-tags', tags: undefined }),
    ]);

    component.onFilterChange(createFilterState({ selectedTags: ['alpha'] }));

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['with-tags']);
  });

  it('should exclude projects without due dates when filtering by range', () => {
    createComponent();

    component.projects.set([
      createProject({ id: 'missing-date', estimatedCompletion: undefined as any }),
      createProject({ id: 'with-date', estimatedCompletion: '2024-06-15T00:00:00.000Z' }),
    ]);

    component.onFilterChange(
      createFilterState({
        selectedDueDate: ['2024-06-01', '2024-06-30'],
      })
    );

    expect(component.filteredProjects().map((project) => project.id)).toEqual(['with-date']);
  });

  it('should close dropdowns when toolbar reference is missing', () => {
    createComponent();

    component.showStatusDropdown.set(true);
    component.showPriorityDropdown.set(true);
    component.filterToolbar = undefined;

    component.onDocumentClick(new MouseEvent('click'));

    expect(component.showStatusDropdown()).toBe(false);
    expect(component.showPriorityDropdown()).toBe(false);
  });

  it('should avoid navigation when data grid row has no data', () => {
    createComponent();

    const router = TestBed.inject(Router);

    component.onDataGridRowClick({});

    expect(router.navigate).not.toHaveBeenCalledWith(['/projects', undefined]);
  });

  it('should validate form via legacy isFormValid call', () => {
    createComponent();

    component.newProject.set({
      name: 'Alpha',
      projectType: 'pipe',
      startDate: '2024-01-01T00:00:00.000Z',
      estimatedCompletion: '2024-02-01T00:00:00.000Z',
      locationRegion: 'na',
      sequence: '001',
    });

    expect(component.isFormValid()).toBe(true);
  });

  it('should navigate to the wizard page', () => {
    createComponent();

    const router = TestBed.inject(Router);

    component.openWizardPage();

    expect(router.navigate).toHaveBeenCalledWith(['/projects/edit/wizard']);
  });
});
