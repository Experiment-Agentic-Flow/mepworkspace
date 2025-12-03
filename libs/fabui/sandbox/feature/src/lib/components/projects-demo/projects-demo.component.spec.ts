import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DataAccessFacade, Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/shared/data-access';
import { of } from 'rxjs';
import { ProjectsDemoComponent } from './projects-demo.component';
import { TranslocoModule } from '@jsverse/transloco';

describe('ProjectsDemoComponent', () => {
  let component: ProjectsDemoComponent;
  let fixture: ComponentFixture<ProjectsDemoComponent>;
  let mockDataAccessFacade: jest.Mocked<DataAccessFacade>;
  let mockRouter: jest.Mocked<Router>;

  const mockProjects: Project[] = [
    {
      id: 'PROJ-001',
      name: 'Test Project 1',
      location: 'North America',
      description: 'Test Description 1',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      materialType: 'steel',
      teamSize: 5,
      budget: 100000,
      spent: 50000,
      completion: 50,
      startDate: '2024-01-01',
      estimatedCompletion: '2024-12-31',
      color: '#0e416c',
      createdAt: '2024-01-01',
      createdBy: 'user1',
      lastModifiedAt: '2024-01-01',
      lastModifiedBy: 'user1',
      shippingCity: 'New York',
      shippingCountry: 'USA',
    },
    {
      id: 'PROJ-002',
      name: 'Test Project 2',
      location: 'Europe',
      description: 'Test Description 2',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      materialType: 'piping',
      teamSize: 3,
      budget: 75000,
      spent: 10000,
      completion: 15,
      startDate: '2024-02-01',
      estimatedCompletion: '2024-11-30',
      color: '#2563eb',
      createdAt: '2024-02-01',
      createdBy: 'user2',
      lastModifiedAt: '2024-02-01',
      lastModifiedBy: 'user2',
    },
  ];

  beforeEach(async () => {
    mockDataAccessFacade = {
      projects$: of(mockProjects),
      loading$: of(false),
      getProjects: jest.fn(),
      setSandboxMode: jest.fn(),
      setMockDataMode: jest.fn(),
      createProject: jest.fn(),
    } as any;

    mockRouter = {
      navigate: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [ProjectsDemoComponent, TranslocoModule],
      providers: [
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: Router, useValue: mockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsDemoComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should enable sandbox and mock data mode', () => {
      component.ngOnInit();

      expect(mockDataAccessFacade.setSandboxMode).toHaveBeenCalledWith(true);
      expect(mockDataAccessFacade.setMockDataMode).toHaveBeenCalledWith(true);
    });

    it('should load projects', () => {
      component.ngOnInit();

      expect(mockDataAccessFacade.getProjects).toHaveBeenCalled();
    });
  });

  describe('projects subscription', () => {
    it('should update projects signal when projects stream emits', () => {
      fixture.detectChanges();

      expect(component.projects()).toEqual(mockProjects);
    });

    it('should update loading signal when loading stream emits', () => {
      fixture.detectChanges();

      expect(component.loading()).toBe(false);
    });
  });

  describe('filter functionality', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should filter projects by status', () => {
      component.selectStatus(ProjectStatus.Active);

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].status).toBe(ProjectStatus.Active);
    });

    it('should filter projects by priority', () => {
      component.selectPriority(ProjectPriority.High);

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].priority).toBe(ProjectPriority.High);
    });

    it('should filter projects by search term', () => {
      const searchEvent = {
        target: { value: 'Project 1' },
      } as any;

      component.onSearchInputChange(searchEvent);

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toContain('Project 1');
    });

    it('should search across multiple project fields', () => {
      const searchEvent = {
        target: { value: 'New York' },
      } as any;

      component.onSearchInputChange(searchEvent);

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(1);
      expect(filtered[0].shippingCity).toBe('New York');
    });

    it('should show all projects when status is "all"', () => {
      component.selectStatus('all');

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(2);
    });
  });

  describe('sorting functionality', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should sort projects by name', () => {
      component.selectSort('name');

      const filtered = component.filteredProjects();
      expect(filtered[0].name).toBe('Test Project 1');
      expect(filtered[1].name).toBe('Test Project 2');
    });

    it('should sort projects by completion', () => {
      component.selectSort('completion');

      const filtered = component.filteredProjects();
      expect(filtered[0].completion).toBeGreaterThanOrEqual(filtered[1].completion);
    });

    it('should sort projects by due date', () => {
      component.selectSort('dueDate');

      const filtered = component.filteredProjects();
      expect(filtered.length).toBe(2);
    });
  });

  describe('dropdown functionality', () => {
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
  });

  describe('view mode', () => {
    it('should change view mode to list', () => {
      component.onViewModeChange('list');
      expect(component.viewMode()).toBe('list');
    });

    it('should change view mode to grid', () => {
      component.onViewModeChange('grid');
      expect(component.viewMode()).toBe('grid');
    });
  });

  describe('badge colors', () => {
    it('should return correct status badge color', () => {
      expect(component.getStatusBadgeColor(ProjectStatus.Active)).toBe('success');
      expect(component.getStatusBadgeColor(ProjectStatus.Completed)).toBe('primary');
      expect(component.getStatusBadgeColor(ProjectStatus.OnHold)).toBe('warning');
      expect(component.getStatusBadgeColor(ProjectStatus.Planning)).toBe('secondary');
    });

    it('should return correct priority badge color', () => {
      expect(component.getPriorityBadgeColor(ProjectPriority.Critical)).toBe('danger');
      expect(component.getPriorityBadgeColor(ProjectPriority.High)).toBe('warning');
      expect(component.getPriorityBadgeColor(ProjectPriority.Medium)).toBe('secondary');
      expect(component.getPriorityBadgeColor(ProjectPriority.Low)).toBe('tertiary');
    });
  });

  describe('formatting', () => {
    it('should format currency correctly', () => {
      expect(component.formatCurrency(100000)).toBe('$100,000');
      expect(component.formatCurrency(0)).toBe('$0');
    });

    it('should format dates correctly', () => {
      const formatted = component.formatDate('2024-01-15');
      expect(formatted).toContain('2024');
      expect(formatted).toContain('Jan');
    });

    it('should return N/A for undefined dates', () => {
      expect(component.formatDate(undefined)).toBe('N/A');
    });
  });

  describe('modal functionality', () => {
    it('should open create modal', () => {
      component.openCreateModal();

      expect(component.showCreateModal()).toBe(true);
      expect(component.activeTab()).toBe('quick');
    });

    it('should close create modal and reset form', () => {
      component.openCreateModal();
      component.newProject.set({ name: 'Test' } as any);

      component.closeCreateModal();

      expect(component.showCreateModal()).toBe(false);
      expect(component.newProject().name).toBe('');
      expect(component.validationErrors()).toEqual({});
    });

    it('should switch tabs', () => {
      component.switchTab('advanced');
      expect(component.activeTab()).toBe('advanced');

      component.switchTab('quick');
      expect(component.activeTab()).toBe('quick');
    });

    it('should toggle accordion sections', () => {
      const sectionId = 'test-section';

      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(true);

      component.toggleAccordion(sectionId);
      expect(component.isAccordionOpen(sectionId)).toBe(false);
    });
  });

  describe('form validation', () => {
    it('should validate required fields', () => {
      const isValid = component.validateForm();

      expect(isValid).toBe(false);
      const errors = component.validationErrors();
      expect(errors['name']).toBeDefined();
      expect(errors['projectType']).toBeDefined();
      expect(errors['startDate']).toBeDefined();
    });

    it('should pass validation with all required fields', () => {
      component.newProject.set({
        name: 'Test Project',
        projectType: 'Commercial',
        startDate: '2024-01-01',
        estimatedCompletion: '2024-12-31',
        locationRegion: 'North America',
        sequence: '001',
      } as any);

      const isValid = component.validateForm();

      expect(isValid).toBe(true);
      expect(Object.keys(component.validationErrors()).length).toBe(0);
    });

    it('should update validation errors dynamically when fields change', () => {
      // Start with invalid form
      component.validateForm();
      expect(component.validationErrors()['name']).toBeDefined();

      // Update name field
      component.updateProjectField('name', 'Valid Name');

      // Validation errors should be recalculated
      expect(component.validationErrors()['name']).toBeUndefined();
    });
  });

  describe('project creation', () => {
    it('should create project when form is valid', () => {
      component.newProject.set({
        name: 'New Project',
        projectType: 'Commercial',
        startDate: '2024-01-01',
        estimatedCompletion: '2024-12-31',
        locationRegion: 'North America',
        sequence: '001',
      } as any);

      component.createProject();

      expect(mockDataAccessFacade.createProject).toHaveBeenCalledWith(component.newProject());
      expect(component.showCreateModal()).toBe(false);
    });

    it('should not create project when form is invalid', () => {
      component.newProject.set({ name: '' } as any);

      component.createProject();

      expect(mockDataAccessFacade.createProject).not.toHaveBeenCalled();
      expect(component.showCreateModal()).toBe(true);
    });

    it('should switch to quick tab when validation errors exist in advanced tab', (done) => {
      component.switchTab('advanced');
      component.newProject.set({ name: '' } as any);

      component.createProject();

      expect(component.activeTab()).toBe('quick');
      done();
    });
  });

  describe('project number generation', () => {
    it('should generate project number from prefix, sequence, and suffix', () => {
      component.newProject.set({
        prefix: 'PRJ',
        sequence: '001',
        suffix: 'A',
      } as any);

      expect(component.projectNumber()).toBe('PRJ-001-A');
    });

    it('should handle missing parts in project number', () => {
      component.newProject.set({
        sequence: '001',
      } as any);

      expect(component.projectNumber()).toBe('001');
    });

    it('should return empty string when all parts are empty', () => {
      component.newProject.set({} as any);

      expect(component.projectNumber()).toBe('');
    });
  });

  describe('form field updates', () => {
    it('should update project field', () => {
      component.updateProjectField('name', 'Updated Name');

      expect(component.newProject().name).toBe('Updated Name');
    });

    it('should handle input change event', () => {
      const event = {
        target: { value: 'Input Value' },
      } as any;

      component.onInputChange('description', event);

      expect(component.newProject().description).toBe('Input Value');
    });

    it('should handle Modus input change event', () => {
      const event = {
        detail: { target: { value: 'Modus Value' } },
      } as any;

      component.onModusInputChange('name', event);

      expect(component.newProject().name).toBe('Modus Value');
    });

    it('should handle number input change', () => {
      const event = {
        detail: 42,
      } as any;

      component.onModusNumberChange('teamSize', event);

      expect(component.newProject().teamSize).toBe(42);
    });

    it('should handle checkbox change', () => {
      const event = {
        detail: true,
      } as any;

      component.onModusCheckboxChange('autoSyncAccess', event);

      expect(component.newProject().autoSyncAccess).toBe(true);
    });
  });

  describe('project navigation', () => {
    it('should navigate to project details', () => {
      const project = mockProjects[0];

      component.onProjectClick(project);

      expect(mockRouter.navigate).toHaveBeenCalled();
      const callArgs = (mockRouter.navigate as jest.Mock).mock.calls[0][0];
      expect(callArgs[0]).toBe('/sandbox/projects');
      expect(typeof callArgs[1]).toBe('string');
    });
  });

  describe('project address', () => {
    it('should build full address from shipping fields', () => {
      const project = {
        ...mockProjects[0],
        shippingStreetAddress: '123 Main St',
        shippingCity: 'New York',
        shippingProvinceState: 'NY',
        shippingPostalCode: '10001',
        shippingCountry: 'USA',
      };

      const address = component.getProjectAddress(project);

      expect(address).toContain('123 Main St');
      expect(address).toContain('New York');
      expect(address).toContain('NY');
      expect(address).toContain('10001');
      expect(address).toContain('USA');
    });

    it('should fallback to location field when no address fields', () => {
      const project = {
        ...mockProjects[0],
        shippingStreetAddress: undefined,
        shippingCity: undefined,
        location: 'North America',
      };

      const address = component.getProjectAddress(project);

      expect(address).toBe('North America');
    });

    it('should return default message when no location data', () => {
      const project = {
        ...mockProjects[0],
        shippingStreetAddress: undefined,
        shippingCity: undefined,
        location: '',
      };

      const address = component.getProjectAddress(project);

      expect(address).toBe('No location specified');
    });
  });

  describe('computed properties', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should calculate total projects count', () => {
      expect(component.totalProjects).toBe(2);
    });

    it('should calculate active projects count', () => {
      expect(component.activeProjectsCount).toBe(1);
    });

    it('should calculate average completion', () => {
      const expected = Math.round((50 + 15) / 2);
      expect(component.averageCompletion).toBe(expected);
    });

    it('should return 0 for average completion when no projects', () => {
      component.projects.set([]);
      expect(component.averageCompletion).toBe(0);
    });
  });

  describe('image handling', () => {
    it('should hide image on error', () => {
      const mockImg = { style: { display: '' }, src: 'broken.jpg' };
      const event = { target: mockImg } as any;

      component.onImageError(event);

      expect(mockImg.style.display).toBe('none');
    });

    it('should handle image load', () => {
      const mockImg = { src: 'valid.jpg' };
      const event = { target: mockImg } as any;

      expect(() => component.onImageLoad(event)).not.toThrow();
    });
  });

  describe('color utilities', () => {
    it('should generate project thumbnail gradient', () => {
      const project = { ...mockProjects[0], color: '#0e416c' };

      const thumbnail = component.getProjectThumbnail(project);

      expect(thumbnail).toContain('linear-gradient');
      expect(thumbnail).toContain('#0e416c');
    });
  });
});
