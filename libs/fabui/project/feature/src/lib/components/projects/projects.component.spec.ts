import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, BehaviorSubject } from 'rxjs';
import { ProjectsComponent } from './projects.component';
import {
  DataAccessFacade,
  Project,
  ProjectStatus,
  ProjectPriority,
} from '@hcworkspace/fabui/shared/data-access';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { signal } from '@angular/core';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let mockDataAccessFacade: jest.Mocked<Partial<DataAccessFacade>>;
  let mockRouter: jest.Mocked<Partial<Router>>;
  let projectsSubject: BehaviorSubject<Project[]>;
  let loadingSubject: BehaviorSubject<boolean>;

  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project Alpha',
      location: 'New York',
      locationRegion: 'North America',
      description: 'Test project alpha',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      materialType: 'steel',
      teamSize: 5,
      budget: 100000,
      spent: 25000,
      completion: 25,
      startDate: '2024-01-01',
      estimatedCompletion: '2024-12-31',
      company: 'Acme Corp',
      shippingCountry: 'USA',
      color: '#0e416c',
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY',
      shippingPostalCode: '10001',
    } as Project,
    {
      id: '2',
      name: 'Project Beta',
      location: 'Los Angeles',
      locationRegion: 'North America',
      description: 'Test project beta',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      materialType: 'mixed',
      teamSize: 3,
      budget: 50000,
      spent: 0,
      completion: 0,
      startDate: '2024-06-01',
      estimatedCompletion: '2024-12-01',
      company: 'Beta Inc',
      shippingCountry: 'USA',
      color: '#0e416c',
    } as Project,
    {
      id: '3',
      name: 'Project Gamma',
      location: 'Chicago',
      locationRegion: 'North America',
      description: 'Test project gamma',
      status: ProjectStatus.Completed,
      priority: ProjectPriority.Low,
      materialType: 'piping',
      teamSize: 8,
      budget: 200000,
      spent: 200000,
      completion: 100,
      startDate: '2023-01-01',
      estimatedCompletion: '2023-12-31',
      company: 'Gamma LLC',
      shippingCountry: 'Canada',
      color: '#2a5c8a',
    } as Project,
  ];

  const mockTranslocoConfig = {
    availableLangs: ['en'],
    defaultLang: 'en',
    reRenderOnLangChange: false,
  };

  beforeEach(async () => {
    projectsSubject = new BehaviorSubject<Project[]>(mockProjects);
    loadingSubject = new BehaviorSubject<boolean>(false);

    mockDataAccessFacade = {
      projects$: projectsSubject.asObservable(),
      loading$: loadingSubject.asObservable(),
      getProjects: jest.fn(),
      createProject: jest.fn(),
      resetSandboxMode: jest.fn(),
      resetMockDataMode: jest.fn(),
    };

    mockRouter = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: Router, useValue: mockRouter },
        provideTransloco({
          config: mockTranslocoConfig,
          loader: {
            provide: TranslocoService,
            useValue: {
              load: () => of({}),
              selectTranslate: () => of(''),
            },
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.selectedStatus()).toBe('all');
      expect(component.selectedPriority()).toBe('all');
      expect(component.sortBy()).toBe('name');
      expect(component.searchTerm()).toBe('');
      expect(component.viewMode()).toBe('grid');
      expect(component.showArchived()).toBe(false);
      expect(component.showCreateModal()).toBe(false);
      expect(component.activeTab()).toBe('quick');
    });

    it('should load projects on init', () => {
      fixture.detectChanges();
      
      expect(mockDataAccessFacade.resetSandboxMode).toHaveBeenCalled();
      expect(mockDataAccessFacade.resetMockDataMode).toHaveBeenCalled();
      expect(mockDataAccessFacade.getProjects).toHaveBeenCalled();
      expect(component.projects()).toEqual(mockProjects);
    });

    it('should subscribe to loading state', () => {
      loadingSubject.next(true);
      fixture.detectChanges();
      
      expect(component.loading()).toBe(true);
      
      loadingSubject.next(false);
      expect(component.loading()).toBe(false);
    });
  });

  describe('Filtering', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should filter by status', () => {
      component.selectStatus(ProjectStatus.Active);
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Alpha');
    });

    it('should filter by priority', () => {
      component.selectPriority(ProjectPriority.High);
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Alpha');
    });

    it('should filter by search term', () => {
      const searchEvent = new CustomEvent('input', { detail: 'beta' });
      component.onSearchChange(searchEvent);
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Beta');
    });

    it('should search across name, location, and description', () => {
      const searchEvent = new CustomEvent('input', { detail: 'chicago' });
      component.onSearchChange(searchEvent);
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Gamma');
    });

    it('should combine multiple filters', () => {
      component.selectStatus(ProjectStatus.Active);
      component.selectPriority(ProjectPriority.High);
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe('Project Alpha');
    });

    it('should return all projects when filters are "all"', () => {
      component.selectStatus('all');
      component.selectPriority('all');
      
      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(3);
    });
  });

  describe('Sorting', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should sort by name', () => {
      component.selectSort('name');
      
      const filtered = component.filteredProjects();
      expect(filtered[0].name).toBe('Project Alpha');
      expect(filtered[1].name).toBe('Project Beta');
      expect(filtered[2].name).toBe('Project Gamma');
    });

    it('should sort by completion', () => {
      component.selectSort('completion');
      
      const filtered = component.filteredProjects();
      expect(filtered[0].completion).toBe(100);
      expect(filtered[1].completion).toBe(25);
      expect(filtered[2].completion).toBe(0);
    });

    it('should sort by due date', () => {
      component.selectSort('dueDate');
      
      const filtered = component.filteredProjects();
      expect(filtered[0].name).toBe('Project Gamma');
      expect(filtered[1].name).toBe('Project Beta');
      expect(filtered[2].name).toBe('Project Alpha');
    });
  });

  describe('Dropdown Management', () => {
    it('should toggle status dropdown', () => {
      expect(component.showStatusDropdown()).toBe(false);
      
      component.toggleStatusDropdown();
      expect(component.showStatusDropdown()).toBe(true);
      
      component.toggleStatusDropdown();
      expect(component.showStatusDropdown()).toBe(false);
    });

    it('should close other dropdowns when opening status dropdown', () => {
      component.showPriorityDropdown.set(true);
      component.showSortDropdown.set(true);
      
      component.toggleStatusDropdown();
      
      expect(component.showStatusDropdown()).toBe(true);
      expect(component.showPriorityDropdown()).toBe(false);
      expect(component.showSortDropdown()).toBe(false);
    });

    it('should close all dropdowns', () => {
      component.showStatusDropdown.set(true);
      component.showPriorityDropdown.set(true);
      component.showSortDropdown.set(true);
      
      component.closeAllDropdowns();
      
      expect(component.showStatusDropdown()).toBe(false);
      expect(component.showPriorityDropdown()).toBe(false);
      expect(component.showSortDropdown()).toBe(false);
    });

    it('should close dropdown when selecting a value', () => {
      component.showStatusDropdown.set(true);
      
      component.selectStatus(ProjectStatus.Active);
      
      expect(component.showStatusDropdown()).toBe(false);
    });
  });

  describe('Badge Colors', () => {
    it('should return correct status badge colors', () => {
      expect(component.getStatusBadgeColor(ProjectStatus.Active)).toBe('success');
      expect(component.getStatusBadgeColor(ProjectStatus.Completed)).toBe('primary');
      expect(component.getStatusBadgeColor(ProjectStatus.OnHold)).toBe('warning');
      expect(component.getStatusBadgeColor(ProjectStatus.Planning)).toBe('secondary');
    });

    it('should return correct priority badge colors', () => {
      expect(component.getPriorityBadgeColor(ProjectPriority.Critical)).toBe('danger');
      expect(component.getPriorityBadgeColor(ProjectPriority.High)).toBe('warning');
      expect(component.getPriorityBadgeColor(ProjectPriority.Medium)).toBe('secondary');
      expect(component.getPriorityBadgeColor(ProjectPriority.Low)).toBe('tertiary');
    });

    it('should return default color for unknown status', () => {
      expect(component.getStatusBadgeColor('' as ProjectStatus)).toBe('secondary');
    });
  });

  describe('Formatting', () => {
    it('should format currency', () => {
      expect(component.formatCurrency(100000)).toBe('$100,000');
      expect(component.formatCurrency(50000)).toBe('$50,000');
      expect(component.formatCurrency(0)).toBe('$0');
    });

    it('should format dates', () => {
      const result = component.formatDate('2024-01-15');
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should return N/A for undefined dates', () => {
      expect(component.formatDate(undefined)).toBe('N/A');
    });

    it('should get status labels', () => {
      expect(component.getStatusLabel(ProjectStatus.Active)).toBe('Active');
      expect(component.getStatusLabel(ProjectStatus.Completed)).toBe('Completed');
      expect(component.getStatusLabel('all')).toBe('All Status');
    });

    it('should get priority labels', () => {
      expect(component.getPriorityLabel(ProjectPriority.Critical)).toBe('Critical');
      expect(component.getPriorityLabel(ProjectPriority.High)).toBe('High');
      expect(component.getPriorityLabel('all')).toBe('All Priority');
    });
  });

  describe('Project Display', () => {
    it('should get project thumbnail gradient', () => {
      const result = component.getProjectThumbnail(mockProjects[0]);
      expect(result).toContain('linear-gradient');
      expect(result).toContain('#0e416c');
    });

    it('should build project address from shipping fields', () => {
      const address = component.getProjectAddress(mockProjects[0]);
      expect(address).toContain('123 Main St');
      expect(address).toContain('New York');
      expect(address).toContain('NY');
      expect(address).toContain('10001');
    });

    it('should fallback to location field when no address fields', () => {
      const address = component.getProjectAddress(mockProjects[1]);
      expect(address).toBe('Los Angeles');
    });

    it('should return default message when no location', () => {
      const projectWithoutLocation = { ...mockProjects[1], location: '' };
      const address = component.getProjectAddress(projectWithoutLocation);
      expect(address).toBe('No location specified');
    });
  });

  describe('Computed Properties', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should calculate total projects', () => {
      expect(component.totalProjects).toBe(3);
    });

    it('should calculate filtered count', () => {
      component.selectStatus(ProjectStatus.Active);
      expect(component.filteredCount).toBe(1);
    });

    it('should calculate active projects count', () => {
      expect(component.activeProjectsCount).toBe(1);
    });

    it('should calculate average completion', () => {
      const expected = Math.round((25 + 0 + 100) / 3);
      expect(component.averageCompletion).toBe(expected);
    });

    it('should return 0 for average completion when no projects', () => {
      projectsSubject.next([]);
      expect(component.averageCompletion).toBe(0);
    });
  });

  describe('Modal Management', () => {
    it('should open create modal', () => {
      component.openCreateModal();
      
      expect(component.showCreateModal()).toBe(true);
      expect(component.activeTab()).toBe('quick');
    });

    it('should close create modal and reset form', () => {
      component.newProject.set({
        name: 'Test Project',
        location: 'Test Location',
      });
      component.validationErrors.set({ name: 'Error' });
      
      component.closeCreateModal();
      
      expect(component.showCreateModal()).toBe(false);
      expect(component.newProject().name).toBe('');
      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });

    it('should switch tabs', () => {
      component.switchTab('advanced');
      expect(component.activeTab()).toBe('advanced');
      
      component.switchTab('quick');
      expect(component.activeTab()).toBe('quick');
    });

    it('should toggle accordion sections', () => {
      const sectionId = 'test-section';
      
      expect(component.isAccordionOpen(sectionId)).toBe(false);
      
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(true);
      
      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(false);
    });
  });

  describe('Form Field Updates', () => {
    it('should update project field', () => {
      component.updateProjectField('name', 'New Project');
      expect(component.newProject().name).toBe('New Project');
    });

    it('should update numeric fields', () => {
      component.updateProjectField('budget', 100000);
      expect(component.newProject().budget).toBe(100000);
    });

    it('should update boolean fields', () => {
      component.updateProjectField('autoSyncAccess', false);
      expect(component.newProject().autoSyncAccess).toBe(false);
    });

    it('should handle input change events', () => {
      const event = { target: { value: 'Test Name' } } as any;
      component.onInputChange('name', event);
      expect(component.newProject().name).toBe('Test Name');
    });

    it('should handle Modus text input change', () => {
      const event = new CustomEvent('valueChange', { detail: 'Test Value' });
      component.onModusTextInputChange('name', event);
      expect(component.newProject().name).toBe('Test Value');
    });

    it('should handle Modus select change', () => {
      const event = { detail: { target: { value: 'test-value' } } };
      component.onModusSelectChange('projectType', event);
      expect(component.newProject().projectType).toBe('test-value');
    });

    it('should handle Modus number change', () => {
      const event = new CustomEvent('valueChange', { detail: 5 });
      component.onModusNumberChange('teamSize', event);
      expect(component.newProject().teamSize).toBe(5);
    });

    it('should handle Modus checkbox change', () => {
      const event = new CustomEvent('checkboxChange', { detail: true });
      component.onModusCheckboxChange('autoSyncAccess', event);
      expect(component.newProject().autoSyncAccess).toBe(true);
    });

    it('should handle photo selection', () => {
      const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const event = {
        target: {
          files: [mockFile],
        },
      } as any;

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: jest.fn(),
        onload: null as any,
        result: 'data:image/jpeg;base64,test',
      };

      global.FileReader = jest.fn(() => mockFileReader) as any;

      component.onPhotoSelected(event);

      // Simulate FileReader onload
      if (mockFileReader.onload) {
        mockFileReader.onload({ target: { result: 'data:image/jpeg;base64,test' } } as any);
      }

      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
    });
  });

  describe('Project Number Generation', () => {
    it('should generate project number from prefix-sequence-suffix', () => {
      component.newProject.set({
        prefix: 'PRJ',
        sequence: '001',
        suffix: '2024',
      });

      expect(component.projectNumber()).toBe('PRJ-001-2024');
    });

    it('should handle missing parts in project number', () => {
      component.newProject.set({
        prefix: 'PRJ',
        sequence: '001',
        suffix: '',
      });

      expect(component.projectNumber()).toBe('PRJ-001');
    });

    it('should return empty string when all parts are empty', () => {
      component.newProject.set({
        prefix: '',
        sequence: '',
        suffix: '',
      });

      expect(component.projectNumber()).toBe('');
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      component.newProject.set({
        name: '',
        projectType: '',
        startDate: '',
        estimatedCompletion: '',
        locationRegion: '',
        sequence: '',
      });
    });

    it('should validate required fields', () => {
      const isValid = component.validateForm();
      
      expect(isValid).toBe(false);
      const errors = component.validationErrors();
      expect(errors['name']).toBeDefined();
      expect(errors['projectType']).toBeDefined();
      expect(errors['startDate']).toBeDefined();
      expect(errors['estimatedCompletion']).toBeDefined();
      expect(errors['locationRegion']).toBeDefined();
      expect(errors['sequence']).toBeDefined();
    });

    it('should pass validation with all required fields', () => {
      component.newProject.set({
        name: 'Valid Project',
        projectType: 'Mechanical',
        startDate: '2024-01-01',
        estimatedCompletion: '2024-12-31',
        locationRegion: 'North America',
        sequence: '001',
      });

      const isValid = component.validateForm();
      expect(isValid).toBe(true);
      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });

    it('should clear validation errors on field update', () => {
      component.validateForm();
      expect(Object.keys(component.validationErrors()).length).toBeGreaterThan(0);

      component.updateProjectField('name', 'Valid Name');
      component.updateProjectField('projectType', 'Mechanical');
      component.updateProjectField('startDate', '2024-01-01');
      component.updateProjectField('estimatedCompletion', '2024-12-31');
      component.updateProjectField('locationRegion', 'North America');
      component.updateProjectField('sequence', '001');

      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });
  });

  describe('Create Project', () => {
    beforeEach(() => {
      component.newProject.set({
        name: 'Valid Project',
        projectType: 'Mechanical',
        startDate: '2024-01-01',
        estimatedCompletion: '2024-12-31',
        locationRegion: 'North America',
        sequence: '001',
      });
    });

    it('should create project when form is valid', () => {
      component.createProject();

      expect(mockDataAccessFacade.createProject).toHaveBeenCalledWith(component.newProject());
      expect(component.showCreateModal()).toBe(false);
      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });

    it('should not create project when form is invalid', () => {
      component.newProject.set({ name: '' });

      component.createProject();

      expect(mockDataAccessFacade.createProject).not.toHaveBeenCalled();
      expect(component.showCreateModal()).toBe(true);
    });

    it('should switch to quick tab when validation errors exist in quick tab', () => {
      component.activeTab.set('advanced');
      component.newProject.set({ name: '' });

      jest.spyOn(component, 'switchTab');
      component.createProject();

      expect(component.switchTab).toHaveBeenCalledWith('quick');
    });
  });

  describe('Navigation', () => {
    it('should navigate to project details on click', () => {
      const project = mockProjects[0];
      
      component.onProjectClick(project);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects', 'project-alpha']);
    });
  });

  describe('View Mode', () => {
    it('should change view mode', () => {
      expect(component.viewMode()).toBe('grid');
      
      component.onViewModeChange('list');
      expect(component.viewMode()).toBe('list');
      
      component.onViewModeChange('grid');
      expect(component.viewMode()).toBe('grid');
    });

    it('should toggle archived projects', () => {
      const event = { target: { checked: true } } as any;
      
      component.onShowArchivedChange(event);
      expect(component.showArchived()).toBe(true);
    });
  });

  describe('Image Handling', () => {
    it('should handle image load error', () => {
      const mockImg = document.createElement('img');
      const event = { target: mockImg } as any;
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      component.onImageError(event);

      expect(mockImg.style.display).toBe('none');
      expect(consoleWarnSpy).toHaveBeenCalled();
      
      consoleWarnSpy.mockRestore();
    });

    it('should handle image load success', () => {
      const mockImg = document.createElement('img');
      const event = { target: mockImg } as any;

      expect(() => component.onImageLoad(event)).not.toThrow();
    });
  });

  describe('Dropdown Labels', () => {
    it('should get correct dropdown status label', () => {
      component.selectedStatus.set(ProjectStatus.Active);
      expect(component.getDropdownStatusLabel()).toBe('Active');
      
      component.selectedStatus.set('all');
      expect(component.getDropdownStatusLabel()).toBe('All Status');
    });

    it('should get correct dropdown priority label', () => {
      component.selectedPriority.set(ProjectPriority.High);
      expect(component.getDropdownPriorityLabel()).toBe('High');
      
      component.selectedPriority.set('all');
      expect(component.getDropdownPriorityLabel()).toBe('All Priority');
    });

    it('should get correct dropdown sort label', () => {
      component.sortBy.set('completion');
      expect(component.getDropdownSortLabel()).toBe('Completion');
      
      component.sortBy.set('name');
      expect(component.getDropdownSortLabel()).toBe('Name');
    });
  });

  describe('Legacy Event Handlers', () => {
    it('should handle legacy status filter change', () => {
      const event = { target: { value: ProjectStatus.Active } } as any;
      component.onStatusFilterChange(event);
      
      expect(component.selectedStatus()).toBe(ProjectStatus.Active);
    });

    it('should handle legacy priority filter change', () => {
      const event = { target: { value: ProjectPriority.High } } as any;
      component.onPriorityFilterChange(event);
      
      expect(component.selectedPriority()).toBe(ProjectPriority.High);
    });

    it('should handle legacy sort change', () => {
      const event = { target: { value: 'completion' } } as any;
      component.onSortChange(event);
      
      expect(component.sortBy()).toBe('completion');
    });
  });

  describe('Feature Flags', () => {
    it('should have correct feature flag defaults', () => {
      expect(component.showStatsCards()).toBe(false);
      expect(component.showFiltersToolbar()).toBe(false);
      expect(component.showViewToggle()).toBe(false);
      expect(component.showAdvancedModal()).toBe(true);
      expect(component.showEnhancedCards()).toBe(false);
    });
  });

  describe('Status Color Helper', () => {
    it('should return correct colors for various statuses', () => {
      expect(component.getStatusColor('active')).toBe('primary');
      expect(component.getStatusColor('in progress')).toBe('primary');
      expect(component.getStatusColor('planning')).toBe('secondary');
      expect(component.getStatusColor('completed')).toBe('success');
      expect(component.getStatusColor('on hold')).toBe('warning');
      expect(component.getStatusColor('delayed')).toBe('danger');
      expect(component.getStatusColor('at risk')).toBe('danger');
      expect(component.getStatusColor('unknown')).toBe('tertiary');
    });
  });
});
