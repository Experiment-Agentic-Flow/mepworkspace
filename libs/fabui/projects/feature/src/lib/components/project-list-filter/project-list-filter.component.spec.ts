import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectListFilterComponent } from './project-list-filter.component';

describe('ProjectListFilterComponent', () => {
  let component: ProjectListFilterComponent;
  let fixture: ComponentFixture<ProjectListFilterComponent>;
  let componentRef: ComponentRef<ProjectListFilterComponent>;

  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project Alpha',
      number: 'PRJ-001',
      location: 'New York',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      description: 'Test project 1',
      materialType: 'Steel',
      budget: 100000,
      spent: 50000,
      completion: 50,
      teamSize: 10,
      startDate: '2024-01-01T00:00:00.000Z',
      estimatedCompletion: '2024-12-31T00:00:00.000Z',
      generalContractor: 'ABC Construction',
      projectManager: 'John Doe',
      foreman: 'Mike Smith',
      superintendent: 'Sarah Johnson',
      tags: ['urgent', 'commercial'],
      projectType: 'Commercial',
      buildingType: 'Office',
    },
    {
      id: '2',
      name: 'Project Beta',
      number: 'PRJ-002',
      location: 'Los Angeles',
      status: ProjectStatus.Completed,
      priority: ProjectPriority.Medium,
      description: 'Test project 2',
      materialType: 'Concrete',
      budget: 200000,
      spent: 180000,
      completion: 90,
      teamSize: 15,
      startDate: '2024-02-01T00:00:00.000Z',
      estimatedCompletion: '2024-11-30T00:00:00.000Z',
      generalContractor: 'XYZ Builders',
      projectManager: 'Jane Smith',
      foreman: 'Tom Brown',
      superintendent: 'Emily Davis',
      tags: ['residential'],
      projectType: 'Residential',
      buildingType: 'Apartment',
    },
    {
      id: '3',
      name: 'Project Gamma',
      number: 'PRJ-003',
      location: 'Chicago',
      status: ProjectStatus.Active,
      priority: ProjectPriority.Low,
      description: 'Test project 3',
      materialType: 'Steel',
      budget: 150000,
      spent: 75000,
      completion: 50,
      teamSize: 8,
      startDate: '2024-03-01T00:00:00.000Z',
      estimatedCompletion: '2025-01-31T00:00:00.000Z',
      generalContractor: 'ABC Construction',
      projectManager: 'John Doe',
      foreman: 'Mike Smith',
      superintendent: 'Sarah Johnson',
      tags: ['commercial', 'industrial'],
      projectType: 'Industrial',
      buildingType: 'Warehouse',
    },
  ] as Project[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectListFilterComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectListFilterComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;

    // Set required inputs
    componentRef.setInput('projects', mockProjects);
    componentRef.setInput('totalProjects', 3);
    componentRef.setInput('filteredCount', 3);
    componentRef.setInput('viewMode', 'grid');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input Signals', () => {
    it('should accept and reflect projects input', () => {
      expect(component.projects()).toEqual(mockProjects);
    });

    it('should accept and reflect totalProjects input', () => {
      expect(component.totalProjects()).toBe(3);
    });

    it('should accept and reflect filteredCount input', () => {
      expect(component.filteredCount()).toBe(3);
    });

    it('should accept and reflect viewMode input', () => {
      expect(component.viewMode()).toBe('grid');
    });

    it('should use default value for showViewToggle', () => {
      expect(component.showViewToggle()).toBe(true);
    });

    it('should accept custom showViewToggle value', () => {
      componentRef.setInput('showViewToggle', false);
      fixture.detectChanges();
      expect(component.showViewToggle()).toBe(false);
    });

    it('should use default value for filterPanelOpenInput', () => {
      expect(component.filterPanelOpenInput()).toBe(false);
    });

    it('should accept custom filterPanelOpenInput value', () => {
      componentRef.setInput('filterPanelOpenInput', true);
      fixture.detectChanges();
      expect(component.filterPanelOpenInput()).toBe(true);
    });

    it('should use default value for externalActiveFilterCount', () => {
      expect(component.externalActiveFilterCount()).toBe(0);
    });

    it('should accept custom externalActiveFilterCount value', () => {
      componentRef.setInput('externalActiveFilterCount', 5);
      fixture.detectChanges();
      expect(component.externalActiveFilterCount()).toBe(5);
    });
  });

  describe('Filter State Signals', () => {
    it('should initialize searchTerm as empty string', () => {
      expect(component.searchTerm()).toBe('');
    });

    it('should initialize all filter signals with "all" value', () => {
      expect(component.selectedStatus()).toBe('all');
      expect(component.selectedPriority()).toBe('all');
      expect(component.selectedProjectType()).toBe('all');
      expect(component.selectedBuildingType()).toBe('all');
      expect(component.selectedDueDate()).toBe('all');
      expect(component.selectedAssignedShop()).toBe('all');
      expect(component.selectedCompany()).toBe('all');
      expect(component.selectedGeneralContractor()).toBe('all');
      expect(component.selectedProjectManager()).toBe('all');
      expect(component.selectedShopForeman()).toBe('all');
      expect(component.selectedSiteSuperintendent()).toBe('all');
    });

    it('should initialize selectedTags as empty array', () => {
      expect(component.selectedTags()).toEqual([]);
    });

    it('should initialize hideCompleted as false', () => {
      expect(component.hideCompleted()).toBe(false);
    });

    it('should initialize sortBy as "number"', () => {
      expect(component.sortBy()).toBe('number');
    });
  });

  describe('Active Filter Count', () => {
    it('should return 0 when no filters are active', () => {
      expect(component.activeFilterCount()).toBe(0);
    });

    it('should use external count when provided', () => {
      componentRef.setInput('externalActiveFilterCount', 7);
      fixture.detectChanges();
      expect(component.activeFilterCount()).toBe(7);
    });

    it('should count searchTerm as active filter', () => {
      component.searchTerm.set('test');
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count selectedStatus when not "all"', () => {
      component.selectedStatus.set(ProjectStatus.Active);
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count selectedPriority when not "all"', () => {
      component.selectedPriority.set(ProjectPriority.High);
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count selectedProjectType when not "all"', () => {
      component.selectedProjectType.set('Commercial');
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count selectedBuildingType when not "all"', () => {
      component.selectedBuildingType.set('Office');
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count selectedTags when not empty', () => {
      component.selectedTags.set(['urgent']);
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count hideCompleted when true', () => {
      component.hideCompleted.set(true);
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count multiple active filters', () => {
      component.searchTerm.set('test');
      component.selectedStatus.set(ProjectStatus.Active);
      component.selectedPriority.set(ProjectPriority.High);
      component.hideCompleted.set(true);
      expect(component.activeFilterCount()).toBe(4);
    });

    it('should count all filter types', () => {
      component.searchTerm.set('search');
      component.selectedStatus.set('active');
      component.selectedPriority.set('high');
      component.selectedProjectType.set('commercial');
      component.selectedBuildingType.set('office');
      component.selectedDueDate.set('week');
      component.selectedAssignedShop.set('shop1');
      component.selectedCompany.set('company1');
      component.selectedGeneralContractor.set('gc1');
      component.selectedProjectManager.set('pm1');
      component.selectedShopForeman.set('foreman1');
      component.selectedSiteSuperintendent.set('super1');
      component.selectedTags.set(['tag1']);
      component.hideCompleted.set(true);
      expect(component.activeFilterCount()).toBe(14);
    });
  });

  describe('Dynamic Options - General Contractors', () => {
    it('should generate generalContractorOptions from projects', () => {
      const options = component.generalContractorOptions();
      expect(options.length).toBe(3); // 'All Contractors' + 2 unique contractors
      expect(options[0]).toEqual({ value: 'all', label: 'All Contractors' });
      expect(options).toContainEqual({ value: 'ABC Construction', label: 'ABC Construction' });
      expect(options).toContainEqual({ value: 'XYZ Builders', label: 'XYZ Builders' });
    });

    it('should sort contractors alphabetically', () => {
      const options = component.generalContractorOptions();
      const contractors = options.slice(1); // Skip 'All Contractors'
      expect(contractors[0].value).toBe('ABC Construction');
      expect(contractors[1].value).toBe('XYZ Builders');
    });

    it('should handle projects without generalContractor', () => {
      const projectsWithoutGC: Project[] = [{ ...mockProjects[0], generalContractor: undefined }];
      componentRef.setInput('projects', projectsWithoutGC);
      fixture.detectChanges();
      const options = component.generalContractorOptions();
      expect(options.length).toBe(1); // Only 'All Contractors'
    });
  });

  describe('Dynamic Options - Project Managers', () => {
    it('should generate projectManagerOptions from projects', () => {
      const options = component.projectManagerOptions();
      expect(options.length).toBe(3); // 'All Project Managers' + 2 unique managers
      expect(options[0]).toEqual({ value: 'all', label: 'All Project Managers' });
      expect(options).toContainEqual({ value: 'John Doe', label: 'John Doe' });
      expect(options).toContainEqual({ value: 'Jane Smith', label: 'Jane Smith' });
    });

    it('should sort managers alphabetically', () => {
      const options = component.projectManagerOptions();
      const managers = options.slice(1);
      expect(managers[0].value).toBe('Jane Smith');
      expect(managers[1].value).toBe('John Doe');
    });
  });

  describe('Dynamic Options - Shop Foremen', () => {
    it('should generate shopForemanOptions from projects', () => {
      const options = component.shopForemanOptions();
      expect(options.length).toBe(3); // 'All Shop Foremen' + 2 unique foremen
      expect(options[0]).toEqual({ value: 'all', label: 'All Shop Foremen' });
      expect(options).toContainEqual({ value: 'Mike Smith', label: 'Mike Smith' });
      expect(options).toContainEqual({ value: 'Tom Brown', label: 'Tom Brown' });
    });
  });

  describe('Dynamic Options - Site Superintendents', () => {
    it('should generate siteSuperintendentOptions from projects', () => {
      const options = component.siteSuperintendentOptions();
      expect(options.length).toBe(3); // 'All Site Superintendents' + 2 unique superintendents
      expect(options[0]).toEqual({ value: 'all', label: 'All Site Superintendents' });
      expect(options).toContainEqual({ value: 'Sarah Johnson', label: 'Sarah Johnson' });
      expect(options).toContainEqual({ value: 'Emily Davis', label: 'Emily Davis' });
    });
  });

  describe('Dynamic Options - Tags', () => {
    it('should generate allTagsOptions from projects', () => {
      const tags = component.allTagsOptions();
      expect(tags.length).toBe(4); // commercial, urgent, residential, industrial
      expect(tags).toContain('commercial');
      expect(tags).toContain('urgent');
      expect(tags).toContain('residential');
      expect(tags).toContain('industrial');
    });

    it('should sort tags alphabetically', () => {
      const tags = component.allTagsOptions();
      expect(tags[0]).toBe('commercial');
      expect(tags[1]).toBe('industrial');
      expect(tags[2]).toBe('residential');
      expect(tags[3]).toBe('urgent');
    });

    it('should handle projects without tags', () => {
      const projectsWithoutTags: Project[] = [{ ...mockProjects[0], tags: undefined }];
      componentRef.setInput('projects', projectsWithoutTags);
      fixture.detectChanges();
      const tags = component.allTagsOptions();
      expect(tags.length).toBe(0);
    });

    it('should handle projects with empty tag arrays', () => {
      const projectsWithEmptyTags: Project[] = [{ ...mockProjects[0], tags: [] }];
      componentRef.setInput('projects', projectsWithEmptyTags);
      fixture.detectChanges();
      const tags = component.allTagsOptions();
      expect(tags.length).toBe(0);
    });
  });

  describe('Clear All Filters', () => {
    it('should reset all filter signals to default values', () => {
      // Set some filters
      component.searchTerm.set('test');
      component.selectedStatus.set(ProjectStatus.Active);
      component.selectedPriority.set(ProjectPriority.High);
      component.selectedProjectType.set('Commercial');
      component.selectedTags.set(['urgent']);
      component.hideCompleted.set(true);

      // Clear all filters
      component.clearAllFilters();

      // Verify all are reset
      expect(component.searchTerm()).toBe('');
      expect(component.selectedStatus()).toBe('all');
      expect(component.selectedPriority()).toBe('all');
      expect(component.selectedProjectType()).toBe('all');
      expect(component.selectedBuildingType()).toBe('all');
      expect(component.selectedDueDate()).toBe('all');
      expect(component.selectedAssignedShop()).toBe('all');
      expect(component.selectedCompany()).toBe('all');
      expect(component.selectedGeneralContractor()).toBe('all');
      expect(component.selectedProjectManager()).toBe('all');
      expect(component.selectedShopForeman()).toBe('all');
      expect(component.selectedSiteSuperintendent()).toBe('all');
      expect(component.selectedTags()).toEqual([]);
      expect(component.hideCompleted()).toBe(false);
    });

    it('should emit filterChange when clearing filters', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      component.clearAllFilters();

      expect(filterChangeSpy).toHaveBeenCalledWith({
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
      });
    });
  });

  describe('Search Input Change', () => {
    it('should update searchTerm from event.detail.target.value', () => {
      const event = { detail: { target: { value: 'Alpha' } } };
      component.onSearchInputChange(event);
      expect(component.searchTerm()).toBe('alpha');
    });

    it('should update searchTerm from event.detail.value', () => {
      const event = { detail: { value: 'Beta' } };
      component.onSearchInputChange(event);
      expect(component.searchTerm()).toBe('beta');
    });

    it('should update searchTerm from event.target.value', () => {
      const event = { target: { value: 'Gamma' } };
      component.onSearchInputChange(event);
      expect(component.searchTerm()).toBe('gamma');
    });

    it('should trim and lowercase the search term', () => {
      const event = { detail: { target: { value: '  TEST Project  ' } } };
      component.onSearchInputChange(event);
      expect(component.searchTerm()).toBe('test project');
    });

    it('should handle empty search value', () => {
      const event = { detail: { target: { value: '' } } };
      component.onSearchInputChange(event);
      expect(component.searchTerm()).toBe('');
    });

    it('should emit filterChange on search input change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { target: { value: 'test' } } };
      component.onSearchInputChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.searchTerm).toBe('test');
    });
  });

  describe('Status Filter Change', () => {
    it('should update selectedStatus from event.detail.value', () => {
      const event = { detail: { value: ProjectStatus.Active } };
      component.onStatusFilterChange(event);
      expect(component.selectedStatus()).toBe(ProjectStatus.Active);
    });

    it('should emit filterChange on status change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: ProjectStatus.Completed } };
      component.onStatusFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toBe(ProjectStatus.Completed);
    });
  });

  describe('Priority Filter Change', () => {
    it('should update selectedPriority from event.detail.value', () => {
      const event = { detail: { value: ProjectPriority.High } };
      component.onPriorityFilterChange(event);
      expect(component.selectedPriority()).toBe(ProjectPriority.High);
    });

    it('should emit filterChange on priority change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: ProjectPriority.Medium } };
      component.onPriorityFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.selectedPriority).toBe(ProjectPriority.Medium);
    });
  });

  describe('Sort Change', () => {
    it('should update sortBy signal', () => {
      const event = { detail: { value: 'name' } };
      component.onSortChange(event);
      expect(component.sortBy()).toBe('name');
    });

    it('should emit sortChange output', () => {
      const sortChangeSpy = jest.fn();
      component.sortChange.subscribe(sortChangeSpy);

      const event = { detail: { value: 'priority' } };
      component.onSortChange(event);

      expect(sortChangeSpy).toHaveBeenCalledWith('priority');
    });

    it('should emit filterChange on sort change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'status' } };
      component.onSortChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.sortBy).toBe('status');
    });
  });

  describe('Project Type Filter Change', () => {
    it('should update selectedProjectType', () => {
      const event = { detail: { value: 'Commercial' } };
      component.onProjectTypeFilterChange(event);
      expect(component.selectedProjectType()).toBe('Commercial');
    });

    it('should emit filterChange on project type change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'Residential' } };
      component.onProjectTypeFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.selectedProjectType).toBe('Residential');
    });
  });

  describe('Due Date Filter Change', () => {
    it('should update selectedDueDate', () => {
      const event = { detail: { value: 'thisWeek' } };
      component.onDueDateFilterChange(event);
      expect(component.selectedDueDate()).toBe('thisWeek');
    });

    it('should emit filterChange on due date change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'nextMonth' } };
      component.onDueDateFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
    });
  });

  describe('General Contractor Filter Change', () => {
    it('should update selectedGeneralContractor', () => {
      const event = { detail: { value: 'ABC Construction' } };
      component.onGeneralContractorFilterChange(event);
      expect(component.selectedGeneralContractor()).toBe('ABC Construction');
    });

    it('should emit filterChange on general contractor change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'XYZ Builders' } };
      component.onGeneralContractorFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState.selectedGeneralContractor).toBe('XYZ Builders');
    });
  });

  describe('Project Manager Filter Change', () => {
    it('should update selectedProjectManager', () => {
      const event = { detail: { value: 'John Doe' } };
      component.onProjectManagerFilterChange(event);
      expect(component.selectedProjectManager()).toBe('John Doe');
    });

    it('should emit filterChange on project manager change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'Jane Smith' } };
      component.onProjectManagerFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
    });
  });

  describe('Shop Foreman Filter Change', () => {
    it('should update selectedShopForeman', () => {
      const event = { detail: { value: 'Mike Smith' } };
      component.onShopForemanFilterChange(event);
      expect(component.selectedShopForeman()).toBe('Mike Smith');
    });

    it('should emit filterChange on shop foreman change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'Tom Brown' } };
      component.onShopForemanFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
    });
  });

  describe('Site Superintendent Filter Change', () => {
    it('should update selectedSiteSuperintendent', () => {
      const event = { detail: { value: 'Sarah Johnson' } };
      component.onSiteSuperintendentFilterChange(event);
      expect(component.selectedSiteSuperintendent()).toBe('Sarah Johnson');
    });

    it('should emit filterChange on site superintendent change', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      const event = { detail: { value: 'Emily Davis' } };
      component.onSiteSuperintendentFilterChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
    });
  });

  describe('View Mode Change', () => {
    it('should emit viewModeChange for grid view', () => {
      const viewModeChangeSpy = jest.fn();
      component.viewModeChange.subscribe(viewModeChangeSpy);

      component.onViewModeChange('grid');

      expect(viewModeChangeSpy).toHaveBeenCalledWith('grid');
    });

    it('should emit viewModeChange for list view', () => {
      const viewModeChangeSpy = jest.fn();
      component.viewModeChange.subscribe(viewModeChangeSpy);

      component.onViewModeChange('list');

      expect(viewModeChangeSpy).toHaveBeenCalledWith('list');
    });

    it('should emit viewModeChange for table view', () => {
      const viewModeChangeSpy = jest.fn();
      component.viewModeChange.subscribe(viewModeChangeSpy);

      component.onViewModeChange('table');

      expect(viewModeChangeSpy).toHaveBeenCalledWith('table');
    });
  });

  describe('Filter Panel Toggle', () => {
    it('should emit filterPanelToggle when onFilterButtonClick is called', () => {
      const filterPanelToggleSpy = jest.fn();
      component.filterPanelToggle.subscribe(filterPanelToggleSpy);

      component.onFilterButtonClick();

      expect(filterPanelToggleSpy).toHaveBeenCalled();
    });
  });

  describe('Filter State Emission', () => {
    it('should emit complete filter state', () => {
      const filterChangeSpy = jest.fn();
      component.filterChange.subscribe(filterChangeSpy);

      // Set multiple filters
      component.searchTerm.set('alpha');
      component.selectedStatus.set(ProjectStatus.Active);
      component.selectedPriority.set(ProjectPriority.High);
      component.selectedProjectType.set('Commercial');
      component.selectedGeneralContractor.set('ABC Construction');
      component.selectedTags.set(['urgent', 'commercial']);
      component.hideCompleted.set(true);

      // Trigger change (via any filter change handler)
      const event = { detail: { value: 'test' } };
      component.onSearchInputChange(event);

      expect(filterChangeSpy).toHaveBeenCalled();
      const emittedState = filterChangeSpy.mock.calls[0][0];
      expect(emittedState).toEqual({
        searchTerm: 'test',
        selectedStatus: ProjectStatus.Active,
        selectedPriority: ProjectPriority.High,
        selectedProjectType: 'Commercial',
        selectedBuildingType: 'all',
        selectedDueDate: 'all',
        selectedAssignedShop: 'all',
        selectedCompany: 'all',
        selectedGeneralContractor: 'ABC Construction',
        selectedProjectManager: 'all',
        selectedShopForeman: 'all',
        selectedSiteSuperintendent: 'all',
        selectedTags: ['urgent', 'commercial'],
        hideCompleted: true,
        sortBy: 'number',
      });
    });
  });

  describe('Computed Filter Panel Open State', () => {
    it('should reflect filterPanelOpenInput value', () => {
      componentRef.setInput('filterPanelOpenInput', true);
      fixture.detectChanges();
      expect(component.filterPanelOpen()).toBe(true);

      componentRef.setInput('filterPanelOpenInput', false);
      fixture.detectChanges();
      expect(component.filterPanelOpen()).toBe(false);
    });
  });

  describe('Event Value Extraction', () => {
    it('should handle event.detail.value format', () => {
      const event = { detail: { value: 'test-value' } };
      component.onStatusFilterChange(event);
      expect(component.selectedStatus()).toBe('test-value');
    });

    it('should handle event.detail.target.value format', () => {
      const event = { detail: { target: { value: 'test-value' } } };
      component.onStatusFilterChange(event);
      expect(component.selectedStatus()).toBe('test-value');
    });

    it('should handle event.target.value format', () => {
      const event = { target: { value: 'test-value' } };
      component.onStatusFilterChange(event);
      expect(component.selectedStatus()).toBe('test-value');
    });

    it('should handle event.detail directly', () => {
      const event = { detail: 'test-value' };
      component.onStatusFilterChange(event);
      expect(component.selectedStatus()).toBe('test-value');
    });

    it('should handle plain event value', () => {
      const event = 'test-value';
      component.onStatusFilterChange(event as any);
      expect(component.selectedStatus()).toBe('test-value');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty projects array', () => {
      componentRef.setInput('projects', []);
      fixture.detectChanges();

      expect(component.generalContractorOptions().length).toBe(1); // Only 'All Contractors'
      expect(component.projectManagerOptions().length).toBe(1);
      expect(component.shopForemanOptions().length).toBe(1);
      expect(component.siteSuperintendentOptions().length).toBe(1);
      expect(component.allTagsOptions().length).toBe(0);
    });

    it('should handle duplicate values in dynamic options', () => {
      const duplicateProjects: Project[] = [
        { ...mockProjects[0], generalContractor: 'Same GC' },
        { ...mockProjects[1], generalContractor: 'Same GC' },
        { ...mockProjects[2], generalContractor: 'Same GC' },
      ];
      componentRef.setInput('projects', duplicateProjects);
      fixture.detectChanges();

      const options = component.generalContractorOptions();
      expect(options.length).toBe(2); // 'All Contractors' + 1 unique
      expect(options[1]).toEqual({ value: 'Same GC', label: 'Same GC' });
    });

    it('should handle projects with null/undefined optional fields', () => {
      const minimalProjects: Project[] = [
        {
          id: '1',
          name: 'Minimal Project',
          location: 'Test',
          status: ProjectStatus.Active,
          priority: ProjectPriority.High,
          description: 'Test',
          materialType: 'Steel',
          budget: 1000,
          spent: 500,
          completion: 50,
          teamSize: 5,
          startDate: '2024-01-01T00:00:00.000Z',
          estimatedCompletion: '2024-12-31T00:00:00.000Z',
        } as Project,
      ];
      componentRef.setInput('projects', minimalProjects);
      fixture.detectChanges();

      expect(component.generalContractorOptions().length).toBe(1);
      expect(component.projectManagerOptions().length).toBe(1);
      expect(component.shopForemanOptions().length).toBe(1);
      expect(component.siteSuperintendentOptions().length).toBe(1);
    });
  });
});
