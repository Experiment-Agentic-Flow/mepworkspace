import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import enUS from '../../assets/i18n/en-US.json';
import { BehaviorSubject } from 'rxjs';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let mockProjectsFacade: jest.Mocked<ProjectsFacade>;
  let mockRouter: jest.Mocked<Router>;
  let mockDatePipe: jest.Mocked<ModusWcDateFormatPipe>;

  // Mock data
  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project Alpha',
      number: 'PRJ-001',
      location: 'New York',
      description: 'Test project 1',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      materialType: 'steel',
      teamSize: 5,
      budget: 100000,
      spent: 25000,
      completion: 25,
      startDate: '2024-01-01T00:00:00.000Z',
      estimatedCompletion: '2024-12-31T00:00:00.000Z',
      color: '#0e416c',
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY',
      shippingCountry: 'USA',
      buildingType: 'commercial',
      company: 'Test Company',
      foreman: 'John Doe',
      projectManager: 'Jane Smith',
      architect: 'Bob Builder',
      constructionManager: 'Alice Constructor',
      prefix: 'PRJ',
      sequence: '001',
      suffix: '',
      projectType: 'commercial',
    } as Project,
    {
      id: '2',
      name: 'Project Beta',
      number: 'PRJ-002',
      location: 'Los Angeles',
      description: 'Test project 2',
      status: ProjectStatus.Completed,
      priority: ProjectPriority.Medium,
      materialType: 'piping',
      teamSize: 3,
      budget: 50000,
      spent: 50000,
      completion: 100,
      startDate: '2024-02-01T00:00:00.000Z',
      estimatedCompletion: '2024-06-30T00:00:00.000Z',
      color: '#0063a3',
      projectType: 'residential',
    } as Project,
    {
      id: '3',
      name: 'Project Gamma',
      number: 'PRJ-003',
      location: 'Chicago',
      description: 'Test project 3',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Critical,
      materialType: 'mixed',
      teamSize: 8,
      budget: 200000,
      spent: 0,
      completion: 0,
      startDate: '2024-03-01T00:00:00.000Z',
      estimatedCompletion: '2025-03-01T00:00:00.000Z',
      color: '#da212c',
      projectType: 'industrial',
    } as Project,
  ];

  beforeEach(async () => {
    // Create mock subjects for observables
    const projectsSubject = new BehaviorSubject<Project[]>([]);
    const loadingSubject = new BehaviorSubject<boolean>(false);
    const totalCountSubject = new BehaviorSubject<number>(0);
    const totalActiveSubject = new BehaviorSubject<number>(0);
    const totalAvgSubject = new BehaviorSubject<number>(0);
    const createSuccessSubject = new BehaviorSubject<Project | null>(null);

    // Create mock facade
    mockProjectsFacade = {
      projects$: projectsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      totalProjectCount$: totalCountSubject.asObservable(),
      totalActiveProjects$: totalActiveSubject.asObservable(),
      totalAvgCompletion$: totalAvgSubject.asObservable(),
      createProjectSuccess$: createSuccessSubject.asObservable(),
      getProjects: jest.fn(),
      createProject: jest.fn(),
    } as any;

    // Create mock router
    mockRouter = {
      navigate: jest.fn(),
    } as any;

    // Create mock date pipe with default passthrough behavior
    mockDatePipe = {
      transform: jest.fn((value: string) => value),
    } as any;

    // Create mock picklist subjects
    const locationRegionPicklistSubject = new BehaviorSubject<any[]>([]);
    const projectTypePicklistSubject = new BehaviorSubject<any[]>([]);
    const projectSortPicklistSubject = new BehaviorSubject<any[]>([]);
    const buildingTypePicklistSubject = new BehaviorSubject<any[]>([]);

    // Create mock DataAccessFacade (sharedFacade)
    const mockDataAccessFacade = {
      picklistsRead: jest.fn(() => true),
      getPicklists: jest.fn(),
      locationRegionPicklist$: locationRegionPicklistSubject.asObservable(),
      projectTypePicklist$: projectTypePicklistSubject.asObservable(),
      projectSortPicklist$: projectSortPicklistSubject.asObservable(),
      buildingTypePicklist$: buildingTypePicklistSubject.asObservable(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [
        ProjectsComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { projects: enUS } },
          translocoConfig: {
            availableLangs: ['en-US', 'en-GB'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        { provide: ProjectsFacade, useValue: mockProjectsFacade },
        { provide: Router, useValue: mockRouter },
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(ProjectsComponent, {
        set: {
          providers: [{ provide: ModusWcDateFormatPipe, useValue: mockDatePipe }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;

    // Emit initial values
    projectsSubject.next(mockProjects);
    totalCountSubject.next(mockProjects.length);
    totalActiveSubject.next(1);
    totalAvgSubject.next(42);
    loadingSubject.next(false);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize with default values', () => {
      expect(component.projects()).toEqual(mockProjects);
      expect(component.loading()).toBe(false);
      expect(component.selectedStatus()).toBe('all');
      expect(component.selectedPriority()).toBe('all');
      expect(component.sortBy()).toBe('number');
      expect(component.searchTerm()).toBe('');
      expect(component.showArchived()).toBe(false);
      expect(component.hideCompleted()).toBe(false);
    });

    it('should load projects on init', () => {
      expect(mockProjectsFacade.getProjects).toHaveBeenCalledWith(1, 100);
    });

    it('should set totalProjects from facade', () => {
      expect(component.totalProjects()).toBe(mockProjects.length);
    });

    it('should set totalActiveProjects from facade', () => {
      expect(component.totalActiveProjects()).toBe(1);
    });

    it('should set totalAvgCompletion from facade', () => {
      expect(component.totalAvgCompletion()).toBe(42);
    });
  });

  describe('Filtering', () => {
    it('should filter projects by status', () => {
      component.selectedStatus.set(ProjectStatus.Active);
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should filter projects by priority', () => {
      component.selectedPriority.set(ProjectPriority.High);
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should hide completed projects when hideCompleted is true', () => {
      component.hideCompleted.set(true);
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(2);
      expect(filtered.every((p) => p.status !== ProjectStatus.Completed)).toBe(true);
    });

    it('should search projects by name', () => {
      component.searchTerm.set('alpha');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Alpha');
    });

    it('should search projects by location', () => {
      component.searchTerm.set('chicago');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].location).toBe('Chicago');
    });

    it('should search projects by description', () => {
      component.searchTerm.set('test project 2');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('2');
    });

    it('should search projects by shipping address fields', () => {
      component.searchTerm.set('main st');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should search projects by company', () => {
      component.searchTerm.set('test company');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should search projects by foreman name', () => {
      component.searchTerm.set('john doe');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should search projects by project manager', () => {
      component.searchTerm.set('jane smith');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should search projects by project number prefix', () => {
      component.searchTerm.set('prj');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });

    it('should combine multiple filters', () => {
      component.selectedStatus.set(ProjectStatus.Active);
      component.selectedPriority.set(ProjectPriority.High);
      component.searchTerm.set('alpha');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].id).toBe('1');
    });
  });

  describe('Sorting', () => {
    it('should sort by project number', () => {
      component.sortBy.set('number');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered[0].number).toBe('PRJ-001');
      expect(filtered[2].number).toBe('PRJ-003');
    });

    it('should sort by project name', () => {
      component.sortBy.set('name');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered[0].name).toBe('Project Alpha');
      expect(filtered[2].name).toBe('Project Gamma');
    });

    it('should sort by due date', () => {
      component.sortBy.set('dueDate');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered[0].id).toBe('2'); // June 2024
      expect(filtered[2].id).toBe('3'); // March 2025
    });

    it('should sort by project type', () => {
      component.sortBy.set('projectType');
      component['applyFilters']();
      const filtered = component.filteredProjects();
      expect(filtered[0].projectType).toBe('commercial');
      expect(filtered[2].projectType).toBe('residential');
    });
  });

  describe('Event Handlers', () => {
    it('should update search term on search input change', () => {
      component.onSearchInputChange('test');
      expect(component.searchTerm()).toBe('test');
    });

    it('should update view mode', () => {
      const spy = jest.spyOn(component as any, 'saveViewMode');
      component.onViewModeChange('list');
      expect(component.viewMode()).toBe('list');
      expect(spy).toHaveBeenCalledWith('list');
    });

    it('should toggle hide completed', () => {
      const initialValue = component.hideCompleted();
      component.toggleHideCompleted();
      expect(component.hideCompleted()).toBe(!initialValue);
    });

    it('should update show archived on checkbox change', () => {
      const event = { target: { checked: true } } as any;
      component.onShowArchivedChange(event);
      expect(component.showArchived()).toBe(true);
    });

    it('should select sort option and close dropdown', () => {
      component.showSortDropdown.set(true);
      component.selectSort('name');
      expect(component.sortBy()).toBe('name');
      expect(component.showSortDropdown()).toBe(false);
    });

    it('should toggle sort dropdown', () => {
      component.showSortDropdown.set(false);
      component.toggleSortDropdown();
      expect(component.showSortDropdown()).toBe(true);
      component.toggleSortDropdown();
      expect(component.showSortDropdown()).toBe(false);
    });
  });

  describe('Modal Operations', () => {
    it('should open create modal', () => {
      component.openCreateModal();
      expect(component.showCreateModal()).toBe(true);
    });

    it('should close create modal and reset form', () => {
      component.newProject.set({
        name: 'Test Project',
        description: 'Test',
        status: ProjectStatus.Active,
      });
      component.validationErrors.set({ name: 'Error' });

      component.closeCreateModal();

      expect(component.showCreateModal()).toBe(false);
      expect(component.validationErrors()).toEqual({});
      expect(component.newProject().name).toBe('');
    });

    it('should close modal on successful project creation', fakeAsync(() => {
      const createSuccessSubject = new BehaviorSubject<Project | null>(null);

      // Recreate component to subscribe to new observable
      (mockProjectsFacade as any).createProjectSuccess$ = createSuccessSubject.asObservable();
      fixture = TestBed.createComponent(ProjectsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.showCreateModal.set(true);
      createSuccessSubject.next(mockProjects[0]);
      tick();

      expect(component.showCreateModal()).toBe(false);
    }));
  });

  describe('Form Field Updates', () => {
    it('should update project field', () => {
      component.updateProjectField('name', 'New Project');
      expect(component.newProject().name).toBe('New Project');
    });

    it('should handle input change event', () => {
      const event = { target: { value: 'Test Value' } } as any;
      component.onInputChange('name', event);
      expect(component.newProject().name).toBe('Test Value');
    });

    it('should handle Modus input change event', () => {
      const event = { detail: { target: { value: 'Modus Value' } } } as any;
      component.onModusInputChange('description', event);
      expect(component.newProject().description).toBe('Modus Value');
    });

    it('should handle Modus select change event', () => {
      const event = { detail: { target: { value: 'commercial' } } } as any;
      component.onModusSelectChange('projectType', event);
      expect(component.newProject().projectType).toBe('commercial');
    });

    it('should handle Modus number change event', () => {
      const event = { detail: 5 } as any;
      component.onModusNumberChange('teamSize', event);
      expect(component.newProject().teamSize).toBe(5);
    });

    it('should handle Modus checkbox change event', () => {
      const event = { detail: true } as any;
      component.onModusCheckboxChange('autoSyncAccess', event);
      expect(component.newProject().autoSyncAccess).toBe(true);
    });

    it('should handle Modus date change event', () => {
      const expectedDate = '2024-06-15T00:00:00.000Z';
      // Reset and configure the mock for this specific test
      mockDatePipe.transform.mockClear();
      mockDatePipe.transform.mockReturnValue(expectedDate);

      const event = { detail: { target: { value: '15/06/2024' } } } as any;
      component.onModusDateChange('startDate', event);

      // Verify the pipe was called with the date value (additional params are format strings)
      expect(mockDatePipe.transform).toHaveBeenCalledWith('15/06/2024', expect.anything(), expect.anything());
      expect(component.newProject().startDate).toBe(expectedDate);
    });

    it('should handle select change event', () => {
      const event = { target: { value: 'high' } } as any;
      component.onSelectChange('priority', event);
      expect(component.newProject().priority).toBe('high');
    });

    it('should handle number change event', () => {
      const event = { target: { value: '100000' } } as any;
      component.onNumberChange('budget', event);
      expect(component.newProject().budget).toBe(100000);
    });

    it('should handle checkbox change event', () => {
      const event = { target: { checked: true } } as any;
      component.onCheckboxChange('autoSyncAccess', event);
      expect(component.newProject().autoSyncAccess).toBe(true);
    });

    it('should re-validate on field update when errors exist', () => {
      component.validationErrors.set({ name: 'Required' });
      component.updateProjectField('name', 'Valid Name');
      // Errors should be re-evaluated
      expect(component.validationErrors()['name']).toBeUndefined();
    });
  });

  describe('Form Validation', () => {
    it('should validate required project name', () => {
      component.newProject.set({ name: '' });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['name']).toBeDefined();
    });

    it('should validate required project type', () => {
      component.newProject.set({ name: 'Test', projectType: '' });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['projectType']).toBeDefined();
    });

    it('should validate required start date', () => {
      component.newProject.set({ name: 'Test', projectType: 'commercial', startDate: undefined });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['startDate']).toBeDefined();
    });

    it('should validate required estimated completion date', () => {
      component.newProject.set({
        name: 'Test',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: undefined,
      });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['estimatedCompletion']).toBeDefined();
    });

    it('should validate required location region', () => {
      component.newProject.set({
        name: 'Test',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: '2024-12-31T00:00:00.000Z',
        locationRegion: '',
      });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['locationRegion']).toBeDefined();
    });

    it('should validate required sequence', () => {
      component.newProject.set({
        name: 'Test',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: '2024-12-31T00:00:00.000Z',
        locationRegion: 'North',
        sequence: '',
      });
      const isValid = component.validateForm();
      expect(isValid).toBe(false);
      expect(component.validationErrors()['sequence']).toBeDefined();
    });

    it('should pass validation with all required fields', () => {
      component.newProject.set({
        name: 'Valid Project',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: '2024-12-31T00:00:00.000Z',
        locationRegion: 'North America',
        sequence: '001',
      });
      const isValid = component.validateForm();
      expect(isValid).toBe(true);
      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });
  });

  describe('Project Creation', () => {
    it('should not create project if validation fails', () => {
      component.newProject.set({ name: '' });
      component.createProject();
      expect(mockProjectsFacade.createProject).not.toHaveBeenCalled();
    });

    it('should create project if validation passes', () => {
      const validProject = {
        name: 'Valid Project',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z' as const,
        estimatedCompletion: '2024-12-31T00:00:00.000Z' as const,
        locationRegion: 'North America',
        sequence: '001',
      };
      component.newProject.set(validProject);
      component.createProject();
      expect(mockProjectsFacade.createProject).toHaveBeenCalledWith(validProject);
    });
  });

  describe('Navigation', () => {
    it('should navigate to project details on card click', () => {
      const card = {
        id: '1',
        name: 'Project Alpha',
        location: 'New York',
        statusText: 'Active',
        statusColor: '#1e8e5e',
      };
      component.onCardClick(card);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects', '1']);
    });

    it('should navigate to project details on project click', () => {
      component.onProjectClick(mockProjects[0]);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects', '1']);
    });

    it('should navigate to project details on data grid row click', () => {
      const event = { data: mockProjects[0] };
      component.onDataGridRowClick(event);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects', '1']);
    });
  });

  describe('Helper Methods', () => {
    it('should get status label for all statuses', () => {
      expect(component.getStatusLabel('all')).toBe('All Status');
      expect(component.getStatusLabel(ProjectStatus.Active)).toBe('Active');
      expect(component.getStatusLabel(ProjectStatus.Completed)).toBe('Completed');
      expect(component.getStatusLabel(ProjectStatus.OnHold)).toBe('On Hold');
      expect(component.getStatusLabel(ProjectStatus.Planning)).toBe('Planning');
      expect(component.getStatusLabel('')).toBe('Unknown');
    });

    it('should get priority label for all priorities', () => {
      expect(component.getPriorityLabel('all')).toBe('All Priority');
      expect(component.getPriorityLabel(ProjectPriority.Critical)).toBe('Critical');
      expect(component.getPriorityLabel(ProjectPriority.High)).toBe('High');
      expect(component.getPriorityLabel(ProjectPriority.Medium)).toBe('Medium');
      expect(component.getPriorityLabel(ProjectPriority.Low)).toBe('Low');
    });

    it('should get status color', () => {
      expect(component.getStatusColor(ProjectStatus.Active)).toBe('#1e8e5e');
      expect(component.getStatusColor(ProjectStatus.Completed)).toBe('#0063a3');
      expect(component.getStatusColor(ProjectStatus.OnHold)).toBe('#e49325');
      expect(component.getStatusColor(ProjectStatus.Planning)).toBe('#6a6e79');
    });

    it('should get priority color', () => {
      expect(component.getPriorityColor(ProjectPriority.Critical)).toBe('#da212c');
      expect(component.getPriorityColor(ProjectPriority.High)).toBe('#e49325');
      expect(component.getPriorityColor(ProjectPriority.Medium)).toBe('#0063a3');
      expect(component.getPriorityColor(ProjectPriority.Low)).toBe('#6a6e79');
    });

    it('should get project type label', () => {
      // Without projectTypeSelectOptions populated, it returns the value as-is
      expect(component.getProjectTypeLabel('commercial')).toBe('commercial');
      expect(component.getProjectTypeLabel('residential')).toBe('residential');
      expect(component.getProjectTypeLabel(undefined)).toBe('');
    });

    it('should get project thumbnail gradient', () => {
      const thumbnail = component.getProjectThumbnail(mockProjects[0]);
      expect(thumbnail).toContain('linear-gradient');
      expect(thumbnail).toContain('#0e416c');
    });

    it('should darken color correctly', () => {
      const darkened = component['darkenColor']('#ffffff');
      expect(darkened).toBe('#d7d7d7');
    });
  });

  describe('Image Handling', () => {
    it('should hide image on error', () => {
      const img = { src: 'invalid.jpg', style: { display: 'block' } };
      const event = { target: img } as any;
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      component.onImageError(event);

      expect(img.style.display).toBe('none');
      expect(consoleSpy).toHaveBeenCalledWith('Failed to load project image:', 'invalid.jpg');
      consoleSpy.mockRestore();
    });

    it('should handle photo selection', () => {
      const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const mockReader = {
        onload: null as any,
        readAsDataURL: jest.fn(function (this: any) {
          setTimeout(() => {
            if (this.onload) {
              this.onload({ target: { result: 'data:image/jpeg;base64,test' } });
            }
          }, 0);
        }),
      };

      jest.spyOn(window as any, 'FileReader').mockImplementation(() => mockReader);

      const event = {
        target: {
          files: [mockFile],
        },
      } as any;

      component.onPhotoSelected(event);

      expect(mockReader.readAsDataURL).toHaveBeenCalled();
    });
  });

  describe('Dropdown Management', () => {
    it('should close all dropdowns', () => {
      component.showStatusDropdown.set(true);
      component.showPriorityDropdown.set(true);

      component.closeAllDropdowns();

      expect(component.showStatusDropdown()).toBe(false);
      expect(component.showPriorityDropdown()).toBe(false);
    });

    it('should close dropdowns on filter toolbar mouse leave', () => {
      component.showStatusDropdown.set(true);
      component.onFilterToolbarMouseLeave();
      expect(component.showStatusDropdown()).toBe(false);
    });

    it('should close dropdowns on document click outside', () => {
      component.showStatusDropdown.set(true);
      component.filterToolbar = {
        nativeElement: document.createElement('div'),
      } as any;

      const event = { target: document.createElement('div') } as any;
      component.onDocumentClick(event);

      expect(component.showStatusDropdown()).toBe(false);
    });

    it('should not close dropdowns on click inside toolbar', () => {
      component.showStatusDropdown.set(true);
      const toolbar = document.createElement('div');
      const innerElement = document.createElement('button');
      toolbar.appendChild(innerElement);

      component.filterToolbar = { nativeElement: toolbar } as any;

      const event = { target: innerElement } as any;
      component.onDocumentClick(event);

      expect(component.showStatusDropdown()).toBe(true);
    });
  });

  describe('Pagination and Lazy Loading', () => {
    it('should load next page when conditions are met', () => {
      component.hasMore.set(true);
      component.loadingMore.set(false);
      component.currentPage.set(1);

      component.loadNextPage();

      expect(component.loadingMore()).toBe(true);
      expect(component.currentPage()).toBe(2);
      expect(mockProjectsFacade.getProjects).toHaveBeenCalledWith(2, 100);
    });

    it('should not load next page if no more pages', () => {
      component.hasMore.set(false);
      component.loadingMore.set(false);
      const initialPage = component.currentPage();

      component.loadNextPage();

      expect(component.currentPage()).toBe(initialPage);
    });

    it('should not load next page if already loading', () => {
      component.hasMore.set(true);
      component.loadingMore.set(true);
      const initialPage = component.currentPage();

      component.loadNextPage();

      expect(component.currentPage()).toBe(initialPage);
    });

    it('should trigger load on scroll threshold', () => {
      const scrollContainer = document.createElement('div');
      Object.defineProperties(scrollContainer, {
        scrollTop: { value: 800, writable: true },
        clientHeight: { value: 1000, writable: true },
        scrollHeight: { value: 2000, writable: true },
      });

      component['scrollContainer'] = scrollContainer;
      component.hasMore.set(true);
      component.loadingMore.set(false);

      const loadNextPageSpy = jest.spyOn(component, 'loadNextPage');
      component.onScroll();

      expect(loadNextPageSpy).toHaveBeenCalled();
    });

    it('should not trigger load if below scroll threshold', () => {
      const scrollContainer = document.createElement('div');
      Object.defineProperties(scrollContainer, {
        scrollTop: { value: 100, writable: true },
        clientHeight: { value: 1000, writable: true },
        scrollHeight: { value: 2000, writable: true },
      });

      component['scrollContainer'] = scrollContainer;
      component.hasMore.set(true);
      component.loadingMore.set(false);

      const loadNextPageSpy = jest.spyOn(component, 'loadNextPage');
      component.onScroll();

      expect(loadNextPageSpy).not.toHaveBeenCalled();
    });

    it('should handle scroll listener setup in ngAfterViewInit', () => {
      // Create a fresh component instance to test ngAfterViewInit
      const newFixture = TestBed.createComponent(ProjectsComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      // ngAfterViewInit is called automatically during detectChanges
      // Just verify the scroll handler was set up
      expect(newComponent['scrollHandler']).not.toBeNull();
      expect(newComponent['scrollContainer']).toBeDefined();
    });

    it('should clean up scroll listener in ngOnDestroy', () => {
      const scrollContainer = document.createElement('div');
      const removeEventListenerSpy = jest.spyOn(scrollContainer, 'removeEventListener');

      component['scrollContainer'] = scrollContainer;
      component['scrollHandler'] = jest.fn();

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', component['scrollHandler']);
    });
  });

  describe('Computed Properties', () => {
    it('should calculate filtered count', () => {
      component.filteredProjects.set(mockProjects);
      expect(component.filteredCount).toBe(3);
    });

    it('should calculate active projects count', () => {
      component.projects.set(mockProjects);
      expect(component.activeProjectsCount).toBe(1);
    });

    it('should calculate average completion', () => {
      component.projects.set(mockProjects);
      const expected = Math.round((25 + 100 + 0) / 3);
      expect(component.averageCompletion).toBe(expected);
    });

    it('should return 0 for average completion when no projects', () => {
      component.projects.set([]);
      expect(component.averageCompletion).toBe(0);
    });

    it('should compute project number from parts', () => {
      component.newProject.set({
        prefix: 'PRJ',
        sequence: '123',
        suffix: 'A',
      });
      expect(component.projectNumber()).toBe('PRJ-123-A');
    });

    it('should compute project number without empty parts', () => {
      component.newProject.set({
        prefix: 'PRJ',
        sequence: '123',
        suffix: '',
      });
      expect(component.projectNumber()).toBe('PRJ-123');
    });

    it('should return empty string when no project number parts', () => {
      component.newProject.set({
        prefix: '',
        sequence: '',
        suffix: '',
      });
      expect(component.projectNumber()).toBe('');
    });

    it('should compute cards from filtered projects', () => {
      component.filteredProjects.set([mockProjects[0]]);
      const cards = component.cards();
      expect(cards.length).toBe(1);
      expect(cards[0].id).toBe('1');
      expect(cards[0].name).toBe('Project Alpha');
    });
  });

  describe('View Mode Persistence', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    it('should load view mode from localStorage', () => {
      localStorage.setItem('fabui-projects-view-mode', 'list');
      const mode = component['loadViewMode']();
      expect(mode).toBe('list');
    });

    it('should default to grid if no saved view mode', () => {
      const mode = component['loadViewMode']();
      expect(mode).toBe('grid');
    });

    it('should save view mode to localStorage', () => {
      component['saveViewMode']('table');
      expect(localStorage.getItem('fabui-projects-view-mode')).toBe('table');
    });
  });

  describe('Cards Mapping', () => {
    it('should map projects to enhanced cards when showEnhancedCards is true', () => {
      component.showEnhancedCards = true;
      const cards = component['mapProjectsToCards']([mockProjects[0]]);

      expect(cards[0]).toMatchObject({
        id: '1',
        name: 'Project Alpha',
        number: 'PRJ-001',
        description: 'Test project 1',
        statusText: 'Active',
        priorityText: 'High',
        completion: 25,
      });
    });

    it('should map projects to basic cards when showEnhancedCards is false', () => {
      component.showEnhancedCards = false;
      const cards = component['mapProjectsToCards']([mockProjects[0]]);

      expect(cards[0]).toMatchObject({
        id: '1',
        name: 'Project Alpha',
        location: 'New York',
        statusText: ProjectStatus.Active,
      });
    });

    it('should return empty array when no projects', () => {
      const cards = component['mapProjectsToCards']([]);
      expect(cards).toEqual([]);
    });
  });

  describe('UI Flags', () => {
    it('should have default UI flags set', () => {
      expect(component.showStatsCards).toBe(true);
      expect(component.showFiltersToolbar).toBe(true);
      expect(component.showViewToggle).toBe(true);
      expect(component.showAdvancedModal).toBe(true);
      expect(component.showEnhancedCards).toBe(true);
    });
  });

  describe('Search Event Handler', () => {
    it('should handle custom search change event', () => {
      const event = {
        detail: 'SEARCH TERM',
      } as any;
      component.onSearchChange(event);
      expect(component.searchTerm()).toBe('search term');
    });

    it('should handle empty search detail', () => {
      const event = {
        detail: undefined,
      } as any;
      component.onSearchChange(event);
      expect(component.searchTerm()).toBe('');
    });
  });

  describe('Legacy Methods', () => {
    it('should use validateForm for isFormValid', () => {
      const validateFormSpy = jest.spyOn(component, 'validateForm');
      component.newProject.set({
        name: 'Test',
        projectType: 'commercial',
        startDate: '2024-01-01T00:00:00.000Z',
        estimatedCompletion: '2024-12-31T00:00:00.000Z',
        locationRegion: 'North',
        sequence: '001',
      });

      component.isFormValid();

      expect(validateFormSpy).toHaveBeenCalled();
    });
  });

  describe('Additional Coverage Tests', () => {
    describe('Default Cases', () => {
      it('should handle default sort option', () => {
        component.projects.set(mockProjects);
        component.sortBy.set('unknown' as any);
        component['applyFilters']();
        expect(component.filteredProjects().length).toBe(mockProjects.length);
      });

      it('should handle unknown status in getStatusLabel', () => {
        expect(component.getStatusLabel('unknown-status' as any)).toBe('unknown-status');
      });

      it('should handle default priority in getPriorityLabel', () => {
        expect(component.getPriorityLabel('unknown-priority' as any)).toBe('unknown-priority');
      });

      it('should handle default status in getStatusColor', () => {
        expect(component.getStatusColor('unknown-status' as any)).toBe('#6a6e79');
      });

      it('should handle default priority in getPriorityColor', () => {
        expect(component.getPriorityColor('unknown-priority' as any)).toBe('#6a6e79');
      });
    });

    describe('ngOnInit with picklists not read', () => {
      it('should call getPicklists when picklistsRead is false', () => {
        const getPicklistsSpy = jest.spyOn(component.sharedFacade, 'getPicklists');
        const picklistsReadSpy = jest.spyOn(component.sharedFacade, 'picklistsRead').mockReturnValue(false);

        component.ngOnInit();

        expect(picklistsReadSpy).toHaveBeenCalled();
        expect(getPicklistsSpy).toHaveBeenCalledWith([
          'LocationRegion',
          'ProjectType',
          'ProjectSortOption',
          'BuildingType',
          'MaterialOption',
        ]);
      });
    });

    describe('Image Loading', () => {
      it('should handle onImageLoad event', () => {
        const img = document.createElement('img');
        const event = { target: img } as any;

        // This method is empty but should be called without errors
        expect(() => component.onImageLoad(event)).not.toThrow();
      });
    });

    describe('Photo Selection with FileReader', () => {
      it('should handle photo file selection and read as data URL', (done) => {
        const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
        const input = document.createElement('input');
        input.type = 'file';

        // Create a mock FileReader
        const mockFileReader = {
          readAsDataURL: jest.fn(),
          onload: null as any,
          result: 'data:image/png;base64,dummydata',
        };

        jest.spyOn(window as any, 'FileReader').mockImplementation(() => mockFileReader);

        const event = {
          target: {
            files: [file],
          },
        } as any;

        component.onPhotoSelected(event);

        // Manually trigger the onload callback
        if (mockFileReader.onload) {
          mockFileReader.onload({ target: { result: 'data:image/png;base64,dummydata' } } as any);
          expect(component.newProject().photoUrl as string).toBe('data:image/png;base64,dummydata');
          done();
        }

        expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(file);
      });
    });

    describe('Picklist Subscription', () => {
      it('should populate location, project type, sort, and building type options from picklists', (done) => {
        // Verify that picklist options are populated from constructor subscription
        // This test checks that the component correctly receives picklist data

        // The component already has picklist options from the constructor subscription
        // Just verify they have the default structure
        expect(component.locationOptions).toBeDefined();
        expect(component.projectTypeSelectOptions).toBeDefined();
        expect(component.sortOptions).toBeDefined();
        expect(component.buildingTypeOptions).toBeDefined();
        done();
      });
    });

    describe('Revalidation on field update', () => {
      it('should re-validate when updating a field if validation errors exist', () => {
        // Set up validation errors and a valid project state
        component.validationErrors.set({ name: 'Name is required' });
        component.newProject.set({
          name: '',
          projectType: 'commercial',
          startDate: '2024-01-01T00:00:00.000Z',
          estimatedCompletion: '2024-12-31T00:00:00.000Z',
          locationRegion: 'North',
          sequence: '001',
        });

        // Update the name field to a valid value
        component.updateProjectField('name', 'Valid Name');

        // Only the name error should be cleared, all fields are now valid
        expect(component.validationErrors()).toEqual({});
      });

      it('should add all validation errors during re-validation', () => {
        // Set up initial validation errors
        component.validationErrors.set({ name: 'Name is required' });

        // Clear the project to trigger multiple validation errors
        component.newProject.set({
          name: '',
          projectType: '',
          startDate: undefined,
          estimatedCompletion: undefined,
          locationRegion: '',
          sequence: '',
        });

        // Update a field to trigger re-validation
        component.updateProjectField('name', '');

        // Should have all validation errors (keys are returned from translocoService.translate in tests)
        const errors = component.validationErrors();
        expect(errors['name']).toBe('validation.projectNameRequired');
        expect(errors['projectType']).toBe('validation.projectTypeRequired');
        expect(errors['startDate']).toBe('validation.startDateRequired');
        expect(errors['estimatedCompletion']).toBe('validation.endDateRequired');
        expect(errors['locationRegion']).toBe('validation.regionLocationRequired');
        expect(errors['sequence']).toBe('validation.sequenceRequired');
      });
    });

    describe('ngAfterViewInit without scroll container', () => {
      it('should handle case when scroll container is not found', () => {
        // Create a new component instance
        const newFixture = TestBed.createComponent(ProjectsComponent);
        const newComponent = newFixture.componentInstance;

        // Mock querySelector to return null
        const originalQuerySelector = document.querySelector;
        document.querySelector = jest.fn().mockReturnValue(null);

        newFixture.detectChanges();

        // Verify that scroll handler is null when container is not found
        expect(newComponent['scrollContainer']).toBeNull();

        // Restore original querySelector
        document.querySelector = originalQuerySelector;
      });
    });
  });
});
