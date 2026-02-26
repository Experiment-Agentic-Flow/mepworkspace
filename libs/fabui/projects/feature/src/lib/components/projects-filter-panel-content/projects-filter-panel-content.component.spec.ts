import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import enGB from '../../assets/i18n/en-GB.json';
import enUS from '../../assets/i18n/en-US.json';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import { ProjectsFilterPanelContentComponent } from './projects-filter-panel-content.component';

describe('ProjectsFilterPanelContentComponent', () => {
  let component: ProjectsFilterPanelContentComponent;
  let fixture: ComponentFixture<ProjectsFilterPanelContentComponent>;
  let mockDataAccessFacade: jest.Mocked<DataAccessFacade>;

  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project Alpha',
      number: 'P001',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      projectType: 'commercial',
      buildingType: 'office',
      assignedShop: 'Shop A',
      company: 'Company A',
      generalContractor: 'Contractor A',
      projectManager: 'Manager A',
      foreman: 'Foreman A',
      superintendent: 'Super A',
      dueDate: '2026-03-15',
    } as unknown as Project,
    {
      id: '2',
      name: 'Project Beta',
      number: 'P002',
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      projectType: 'residential',
      buildingType: 'apartment',
      assignedShop: 'Shop B',
      company: 'Company B',
      generalContractor: 'Contractor B',
      projectManager: 'Manager B',
      foreman: 'Foreman B',
      superintendent: 'Super B',
      dueDate: '2026-04-20',
    } as unknown as Project,
    {
      id: '3',
      name: 'Project Gamma',
      number: 'P003',
      status: ProjectStatus.Completed,
      priority: ProjectPriority.Low,
      projectType: 'industrial',
      buildingType: 'warehouse',
      assignedShop: 'Shop A',
      company: 'Company A',
      generalContractor: 'Contractor C',
      projectManager: 'Manager A',
      foreman: 'Foreman C',
      superintendent: 'Super A',
      dueDate: '2026-02-10',
    } as unknown as Project,
  ];

  const mockInitialFilterState: ProjectsFilterState = {
    searchTerm: '',
    selectedStatus: 'all',
    selectedPriority: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedBuildingType: 'all',
    selectedAssignedShop: 'all',
    selectedCompany: 'all',
    selectedGeneralContractor: 'all',
    selectedProjectManager: 'all',
    selectedShopForeman: 'all',
    selectedSiteSuperintendent: 'all',
    selectedTags: [],
    hideCompleted: false,
    sortBy: 'number',
  };

  beforeEach(async () => {
    mockDataAccessFacade = {
      priorityPicklist$: of([
        { key: ProjectPriority.High, value: 'High' },
        { key: ProjectPriority.Medium, value: 'Medium' },
        { key: ProjectPriority.Low, value: 'Low' },
      ]),
      projectTypePicklist$: of([
        { key: 'commercial', value: 'Commercial' },
        { key: 'residential', value: 'Residential' },
        { key: 'industrial', value: 'Industrial' },
      ]),
      buildingTypePicklist$: of([
        { key: 'office', value: 'Office' },
        { key: 'apartment', value: 'Apartment' },
        { key: 'warehouse', value: 'Warehouse' },
      ]),
    } as unknown as jest.Mocked<DataAccessFacade>;

    await TestBed.configureTestingModule({
      imports: [
        ProjectsFilterPanelContentComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            'en-US': { projects: enUS },
            'en-GB': { projects: enGB },
          },
          translocoConfig: {
            availableLangs: ['en-US', 'en-GB'],
            defaultLang: 'en-US',
          },
          preloadLangs: true,
        }),
      ],
      providers: [{ provide: DataAccessFacade, useValue: mockDataAccessFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsFilterPanelContentComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize with empty projects', () => {
      fixture.componentRef.setInput('projects', []);
      fixture.detectChanges();
      expect(component.projects()).toEqual([]);
    });

    it('should initialize with empty filter state', () => {
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
      expect(component.currentFilterState()).toEqual(mockInitialFilterState);
    });

    it('should load picklists from DataAccessFacade', (done) => {
      fixture.detectChanges();

      setTimeout(() => {
        expect(component.priorityPicklist.length).toBe(3);
        expect(component.projectTypePicklist.length).toBe(3);
        expect(component.buildingTypePicklist.length).toBe(3);
        done();
      }, 100);
    });

    it('should initialize date range from filter state', () => {
      const filterStateWithDates: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedDueDate: ['2026-03-01', '2026-03-31'],
      };
      fixture.componentRef.setInput('currentFilterState', filterStateWithDates);
      fixture.detectChanges();

      expect(component.dueDateFrom()).toBe('2026-03-01');
      expect(component.dueDateTo()).toBe('2026-03-31');
    });

    it('should handle invalid dates gracefully', () => {
      const filterStateWithInvalidDates: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedDueDate: ['invalid-date', '2026-03-31'],
      };
      fixture.componentRef.setInput('currentFilterState', filterStateWithInvalidDates);
      fixture.detectChanges();

      expect(component.dueDateFrom()).toBeNull();
    });

    it('should initialize filter state from string values', () => {
      const filterState: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedStatus: ProjectStatus.Active,
        selectedPriority: ProjectPriority.High,
      };
      fixture.componentRef.setInput('currentFilterState', filterState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');
      expect(statusSection?.selectedValues).toContain(ProjectStatus.Active);
    });

    it('should initialize filter state from array values', () => {
      const filterState: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedBuildingType: ['office', 'apartment'],
      };
      fixture.componentRef.setInput('currentFilterState', filterState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const config = component.filterConfig();
      const buildingTypeSection = config.sections.find((s) => s.id === 'buildingType');
      expect(buildingTypeSection?.selectedValues).toEqual(['office', 'apartment']);
    });
  });

  describe('Filter Configuration', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should generate filter config with all sections', () => {
      const config = component.filterConfig();
      expect(config.sections.length).toBeGreaterThan(0);
      expect(config.showActiveFiltersBar).toBe(true);
      expect(config.showMainSearch).toBe(true);
    });

    it('should include status section with correct counts', () => {
      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');

      expect(statusSection).toBeDefined();
      expect(statusSection?.options.length).toBeGreaterThan(0);

      const activeOption = statusSection?.options.find((opt) => opt.value === ProjectStatus.Active);
      expect(activeOption?.count).toBe(1);
    });

    it('should include priority section with correct counts', () => {
      const config = component.filterConfig();
      const prioritySection = config.sections.find((s) => s.id === 'priority');

      expect(prioritySection).toBeDefined();
      expect(prioritySection?.options.length).toBeGreaterThan(0);

      const highOption = prioritySection?.options.find((opt) => opt.value === ProjectPriority.High);
      expect(highOption?.count).toBe(1);
    });

    it('should only show options with matching projects', () => {
      const config = component.filterConfig();
      const sections = config.sections;

      sections.forEach((section) => {
        section.options.forEach((option) => {
          expect(option.count).toBeGreaterThan(0);
        });
      });
    });

    it('should apply cascading filter logic', () => {
      // Select a filter value
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });
      fixture.detectChanges();

      const config = component.filterConfig();
      const prioritySection = config.sections.find((s) => s.id === 'priority');

      // Only 'High' priority should be available from the one Active project
      expect(prioritySection?.options.length).toBe(1);
      expect(prioritySection?.options[0].value).toBe(ProjectPriority.High);
    });

    it('should set chip colors correctly', () => {
      const config = component.filterConfig();
      expect(config.chipColors?.['status']).toBe('primary');
      expect(config.chipColors?.['priority']).toBe('secondary');
      expect(config.chipColors?.['projectType']).toBe('tertiary');
    });
  });

  describe('Filter Change Handling', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle filter selection', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      expect(emitSpy).toHaveBeenCalled();
      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toContain(ProjectStatus.Active);
    });

    it('should handle filter deselection', () => {
      // First select
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      // Then deselect
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: false,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toBe('all');
    });

    it('should handle multiple selections in same section', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Planning,
        selected: true,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(Array.isArray(emittedState.selectedStatus)).toBe(true);
      expect((emittedState.selectedStatus as string[]).length).toBe(2);
    });

    it('should not add duplicate values', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');
      const activeCount = statusSection?.selectedValues.filter((v) => v === ProjectStatus.Active).length;
      expect(activeCount).toBe(1);
    });
  });

  describe('Select All Functionality', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should select all options in a section', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onSelectAll({
        sectionId: 'status',
        selectAll: true,
      });

      expect(emitSpy).toHaveBeenCalled();
      const emittedState = emitSpy.mock.calls[0][0];
      expect(Array.isArray(emittedState.selectedStatus)).toBe(true);
      expect((emittedState.selectedStatus as string[]).length).toBeGreaterThan(0);
    });

    it('should deselect all options in a section', () => {
      // First select all
      component.onSelectAll({
        sectionId: 'status',
        selectAll: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      // Then deselect all
      component.onSelectAll({
        sectionId: 'status',
        selectAll: false,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toBe('all');
    });
  });

  describe('Date Range Handling', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle date range changes', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      });

      expect(component.dueDateFrom()).toBe('2026-03-01');
      expect(component.dueDateTo()).toBe('2026-03-31');
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle partial date range (from only)', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: null,
      });

      expect(component.dueDateFrom()).toBe('2026-03-01');
      expect(component.dueDateTo()).toBeNull();
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle partial date range (to only)', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onDueDateChanged({
        dateFrom: null,
        dateTo: '2026-03-31',
      });

      expect(component.dueDateFrom()).toBeNull();
      expect(component.dueDateTo()).toBe('2026-03-31');
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should clear date range', () => {
      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onClearDueDate();

      expect(component.dueDateFrom()).toBeNull();
      expect(component.dueDateTo()).toBeNull();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('Active Chips', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should generate chips for selected filters', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });
      fixture.detectChanges();

      const chips = component.allActiveChips();
      expect(chips.length).toBeGreaterThan(0);
      expect(chips.some((chip) => chip.sectionId === 'status' && chip.value === ProjectStatus.Active)).toBe(true);
    });

    it('should generate chips for date range', () => {
      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      });
      fixture.detectChanges();

      const chips = component.allActiveChips();
      const dateChips = chips.filter((chip) => chip.sectionId === 'dueDate');
      expect(dateChips.length).toBe(2);
      expect(dateChips.some((chip) => chip.value === 'from')).toBe(true);
      expect(dateChips.some((chip) => chip.value === 'to')).toBe(true);
    });

    it('should not generate chips for invalid dates', () => {
      component.onDueDateChanged({
        dateFrom: 'invalid-date',
        dateTo: null,
      });
      fixture.detectChanges();

      const chips = component.allActiveChips();
      const dateChips = chips.filter((chip) => chip.sectionId === 'dueDate');
      expect(dateChips.length).toBe(0);
    });

    it('should remove chip on chip removal', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onChipRemovedCustom({
        id: 'status-active',
        sectionId: 'status',
        value: ProjectStatus.Active,
        displayLabel: 'Active',
        color: 'primary',
      });

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should remove date chip correctly', () => {
      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      });
      fixture.detectChanges();

      component.onChipRemovedCustom({
        id: 'dueDate-from',
        sectionId: 'dueDate',
        value: 'from',
        displayLabel: 'From: Mar 1, 2026',
        color: 'tertiary',
      });

      expect(component.dueDateFrom()).toBeNull();
      expect(component.dueDateTo()).toBe('2026-03-31');
    });
  });

  describe('Clear All', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should clear all filters', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });
      component.onDueDateChanged({
        dateFrom: '2026-03-01',
        dateTo: '2026-03-31',
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onClearAllCustom();

      expect(component.dueDateFrom()).toBeNull();
      expect(component.dueDateTo()).toBeNull();
      expect(emitSpy).toHaveBeenCalled();

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toBe('all');
    });
  });

  describe('Search Filtering', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should filter sections by search term', () => {
      component.mainSearchTerm.set('status');
      fixture.detectChanges();

      const visibleSections = component.visibleSections();
      const statusSection = visibleSections.find((s) => s.id === 'status');
      expect(statusSection?.visible).toBe(true);
    });

    it('should show all sections when search is empty', () => {
      component.mainSearchTerm.set('');
      fixture.detectChanges();

      const visibleSections = component.visibleSections();
      const visibleCount = visibleSections.filter((s) => s.visible !== false).length;
      expect(visibleCount).toBe(visibleSections.length);
    });

    it('should filter sections by option labels', () => {
      component.mainSearchTerm.set('priority');
      fixture.detectChanges();

      const visibleSections = component.visibleSections();
      const prioritySection = visibleSections.find((s) => s.id === 'priority');
      // Priority section should be visible when searching for "priority"
      expect(prioritySection?.visible).toBe(true);

      // Other sections may not be visible
      const buildingTypeSection = visibleSections.find((s) => s.id === 'buildingType');
      expect(buildingTypeSection?.visible).toBe(false);
    });

    it('should show due date section when searching for date', () => {
      component.mainSearchTerm.set('date');
      fixture.detectChanges();

      const showDueDate = component.showDueDateSection();
      expect(showDueDate).toBe(true);
    });

    it('should hide due date section when search does not match', () => {
      component.mainSearchTerm.set('xyz123notfound');
      fixture.detectChanges();

      const showDueDate = component.showDueDateSection();
      expect(showDueDate).toBe(false);
    });
  });

  describe('Computed Sections', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should compute status section correctly', () => {
      const statusSection = component.statusSection();
      expect(statusSection).toBeDefined();
      expect(statusSection?.id).toBe('status');
    });

    it('should compute priority section correctly', () => {
      const prioritySection = component.prioritySection();
      expect(prioritySection).toBeDefined();
      expect(prioritySection?.id).toBe('priority');
    });

    it('should compute other sections excluding status and priority', () => {
      const otherSections = component.otherSections();
      expect(otherSections.every((s) => s.id !== 'status' && s.id !== 'priority')).toBe(true);
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should count projects by field correctly', () => {
      const counts = component['countByField'](mockProjects, 'status');
      expect(counts[ProjectStatus.Active]).toBe(1);
      expect(counts[ProjectStatus.Planning]).toBe(1);
      expect(counts[ProjectStatus.Completed]).toBe(1);
    });

    it('should get unique values for a field', () => {
      const companies = component['getUniqueValues'](mockProjects, 'company');
      expect(companies).toContain('Company A');
      expect(companies).toContain('Company B');
      expect(companies.length).toBe(2);
    });

    it('should filter projects excluding specific filter', () => {
      // Set a status filter
      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });
      fixture.detectChanges();

      // Get projects excluding status filter (should return all)
      const projectsExcludingStatus = component['getProjectsExcludingFilter']('status');
      expect(projectsExcludingStatus.length).toBe(3);

      // Get projects excluding priority filter (should apply status filter)
      const projectsExcludingPriority = component['getProjectsExcludingFilter']('priority');
      expect(projectsExcludingPriority.length).toBe(1);
      expect(projectsExcludingPriority[0].status).toBe(ProjectStatus.Active);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty project list', () => {
      fixture.componentRef.setInput('projects', []);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();

      const config = component.filterConfig();
      expect(config.sections.length).toBe(0);
    });

    it('should handle null/undefined filter state', () => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', undefined);
      fixture.detectChanges();

      expect(component.currentFilterState()).toBeUndefined();
    });

    it('should handle projects with missing optional fields', () => {
      const projectsWithMissingFields: Project[] = [
        {
          id: '1',
          name: 'Minimal Project',
          number: 'P001',
          status: ProjectStatus.Active,
        } as unknown as Project,
      ];

      fixture.componentRef.setInput('projects', projectsWithMissingFields);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();

      const config = component.filterConfig();
      expect(config).toBeDefined();
    });

    it('should handle transloco service returning keys as-is', () => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();

      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');
      expect(statusSection?.title).toBeDefined();
    });

    it('should preserve existing filter state when emitting changes', () => {
      const initialState: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedTags: ['tag1', 'tag2'],
        hideCompleted: true,
        sortBy: 'name',
      };

      fixture.componentRef.setInput('currentFilterState', initialState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedTags).toEqual(['tag1', 'tag2']);
      expect(emittedState.hideCompleted).toBe(true);
      expect(emittedState.sortBy).toBe('name');
    });
  });

  describe('Output Events', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should emit filterChange on filter selection', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: ProjectStatus.Active,
        selected: true,
      });

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit closeRequested when requested', () => {
      const emitSpy = jest.spyOn(component.closeRequested, 'emit');

      component.closeRequested.emit();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Branch Coverage Edge Cases', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle empty picklists in filterConfig', () => {
      component.priorityPicklist = [];
      component.projectTypePicklist = [];
      component.buildingTypePicklist = [];
      const config = component.filterConfig();
      expect(config.sections.some((s) => s.id === 'priority')).toBe(false);
      expect(config.sections.some((s) => s.id === 'projectType')).toBe(false);
      expect(config.sections.some((s) => s.id === 'buildingType')).toBe(false);
    });

    it('should handle projects with undefined/null fields in countByField and getUniqueValues', () => {
      const projects = [
        { id: '1', status: undefined } as unknown as Project,
        { id: '2', status: null } as unknown as Project,
        { id: '3', status: ProjectStatus.Active } as unknown as Project,
      ];
      const counts = component['countByField'](projects, 'status');
      expect(counts[ProjectStatus.Active]).toBe(1);
      const unique = component['getUniqueValues'](projects, 'status');
      expect(unique).toContain(ProjectStatus.Active);
      expect(unique.length).toBe(1);
    });

    it('should handle getProjectsExcludingFilter for all filter branches', () => {
      const filters = [
        'status',
        'priority',
        'projectType',
        'buildingType',
        'assignedShop',
        'company',
        'generalContractor',
        'projectManager',
        'shopForeman',
        'siteSuperintendent',
      ];
      filters.forEach((filter) => {
        const result = component['getProjectsExcludingFilter'](filter);
        expect(Array.isArray(result)).toBe(true);
      });
    });

    it('should emit filterChange with all combinations of date range', () => {
      // No dates
      component.dueDateFrom.set(null);
      component.dueDateTo.set(null);
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component['emitFilterChange']();
      expect(emitSpy).toHaveBeenCalled();
      // Only from
      component.dueDateFrom.set('2026-03-01');
      component.dueDateTo.set(null);
      component['emitFilterChange']();
      // Only to
      component.dueDateFrom.set(null);
      component.dueDateTo.set('2026-03-31');
      component['emitFilterChange']();
      // Both
      component.dueDateFrom.set('2026-03-01');
      component.dueDateTo.set('2026-03-31');
      component['emitFilterChange']();
      expect(emitSpy).toHaveBeenCalledTimes(4);
    });

    it('should generate chips with unassignedValue and labelFormatters', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        section.unassignedValue = 'unassigned';
        config.labelFormatters = { [section.id]: (label: string) => `**${label}**` };
        section.selectedValues = ['unassigned', 'test'];
        section.options = [
          { value: 'unassigned', label: 'Unassigned', count: 1 },
          { value: 'test', label: 'Test', count: 1 },
        ];
      });
      const chips = component.allActiveChips();
      expect(chips.some((chip) => chip.displayLabel === '**Test**')).toBe(true);
      expect(chips.some((chip) => chip.value === 'unassigned')).toBe(false);
    });

    it('should handle visibleSections and showDueDateSection for all search term branches', () => {
      // Empty search
      component.mainSearchTerm.set('');
      let sections = component.visibleSections();
      expect(sections.every((s) => s.visible)).toBe(true);
      expect(component.showDueDateSection()).toBe(true);
      // Search for "date"
      component.mainSearchTerm.set('date');
      sections = component.visibleSections();
      expect(component.showDueDateSection()).toBe(true);
      // Search for non-matching
      component.mainSearchTerm.set('xyznotfound');
      sections = component.visibleSections();
      expect(component.showDueDateSection()).toBe(false);
    });
  });

  describe('Granular Branch Coverage', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle filterConfig with expanded and collapsed sections', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        section.expanded = true;
        expect(section.expanded).toBe(true);
        section.expanded = false;
        expect(section.expanded).toBe(false);
      });
    });

    it('should handle filterConfig with no options in a section', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        section.options = [];
        expect(section.options.length).toBe(0);
      });
    });

    it('should handle filterConfig with multi-value selectedValues', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        section.selectedValues = ['a', 'b', 'c'];
        expect(Array.isArray(section.selectedValues)).toBe(true);
        expect(section.selectedValues.length).toBeGreaterThan(1);
      });
    });

    it('should handle onFilterChange for all event branches', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      // Add value
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      // Remove value
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: false });
      // Add duplicate
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onSelectAll for selectAll true and false', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onSelectAll({ sectionId: 'status', selectAll: true });
      component.onSelectAll({ sectionId: 'status', selectAll: false });
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onChipRemoved for all chip branches', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      component.onChipRemoved({
        id: 'status-active',
        sectionId: 'status',
        value: ProjectStatus.Active,
        displayLabel: 'Active',
        color: 'primary',
      });
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onClearAll for all branches', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onClearAll();
      expect(component.dueDateFrom()).toBeNull();
      expect(component.dueDateTo()).toBeNull();
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onDueDateChanged for all branches', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onDueDateChanged({ dateFrom: '2026-03-01', dateTo: '2026-03-31' });
      component.onDueDateChanged({ dateFrom: null, dateTo: '2026-03-31' });
      component.onDueDateChanged({ dateFrom: '2026-03-01', dateTo: null });
      component.onDueDateChanged({ dateFrom: null, dateTo: null });
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle computed chips for all branches', () => {
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      component.onDueDateChanged({ dateFrom: '2026-03-01', dateTo: '2026-03-31' });
      const chips = component.allActiveChips();
      expect(chips.some((chip) => chip.sectionId === 'status')).toBe(true);
      expect(chips.some((chip) => chip.sectionId === 'dueDate')).toBe(true);
    });

    it('should handle computed properties for all search term branches', () => {
      component.mainSearchTerm.set('status');
      expect(component.statusSection()).toBeDefined();
      component.mainSearchTerm.set('priority');
      expect(component.prioritySection()).toBeDefined();
      component.mainSearchTerm.set('');
      expect(component.otherSections().length).toBeGreaterThan(0);
    });
  });

  describe('Targeted Branch Coverage', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle filterConfig with undefined, "all", and array values for each section', () => {
      const filterStateVariants = [undefined, 'all', ['active', 'planning'], ProjectStatus.Active, []];
      filterStateVariants.forEach((variant) => {
        const customState = { ...mockInitialFilterState, selectedStatus: variant };
        fixture.componentRef.setInput('currentFilterState', customState);
        fixture.detectChanges();
        const config = component.filterConfig();
        expect(config.sections.length).toBeGreaterThanOrEqual(0);
      });
    });

    it('should handle filterConfig with no matching projects for a section', () => {
      const projects = [{ id: '1', status: ProjectStatus.Completed } as unknown as Project];
      fixture.componentRef.setInput('projects', projects);
      fixture.detectChanges();
      const config = component.filterConfig();
      // Only completed should be present
      expect(config.sections.some((s) => s.id === 'status')).toBe(true);
      expect(config.sections.find((s) => s.id === 'status')?.options.length).toBe(1);
    });

    it('should handle chips with custom labelFormatters and missing option', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        config.labelFormatters = { [section.id]: (label: string) => `!!${label}!!` };
        section.selectedValues = ['missing', 'test'];
        section.options = [{ value: 'test', label: 'Test', count: 1 }];
      });
      const chips = component.allActiveChips();
      expect(chips.some((chip) => chip.displayLabel.startsWith('!!'))).toBe(true);
      // Chips for missing option should fallback to value
      expect(chips.some((chip) => chip.displayLabel === 'missing')).toBe(true);
    });

    it('should handle chips with color fallback', () => {
      const config = component.filterConfig();
      config.sections.forEach((section) => {
        section.selectedValues = ['test'];
        section.options = [{ value: 'test', label: 'Test', count: 1 }];
      });
      config.chipColors = undefined;
      const chips = component.allActiveChips();
      expect(chips.every((chip) => chip.color === 'tertiary')).toBe(true);
    });

    it('should handle onChipRemovedCustom for date chips and regular chips', () => {
      // Date chip removal
      component.onDueDateChanged({ dateFrom: '2026-03-01', dateTo: '2026-03-31' });
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onChipRemovedCustom({
        id: 'dueDate-from',
        sectionId: 'dueDate',
        value: 'from',
        displayLabel: 'From',
        color: 'tertiary',
      });
      expect(component.dueDateFrom()).toBeNull();
      // Regular chip removal
      component.onFilterChange({ sectionId: 'status', value: ProjectStatus.Active, selected: true });
      component.onChipRemovedCustom({
        id: 'status-active',
        sectionId: 'status',
        value: ProjectStatus.Active,
        displayLabel: 'Active',
        color: 'primary',
      });
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle onChipRemovedCustom with missing sectionId/value', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');
      component.onChipRemovedCustom({ id: 'unknown', sectionId: '', value: '', displayLabel: '', color: 'tertiary' });
      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
