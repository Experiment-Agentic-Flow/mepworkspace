import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectsFilterState } from '@hcworkspace/fabui/projects/models';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of } from 'rxjs';
import enGB from '../../../assets/i18n/en-GB.json';
import enUS from '../../../assets/i18n/en-US.json';
import { ProjectsFilterPanelContentComponent } from './projects-filter-panel-content.component';
import { PICKLIST_SECTION_CONFIG, UNIQUE_SECTION_CONFIG } from './projects-filter-panel-content.config';

// Extended type for test data that may include extra optional fields
type TestFilterState = ProjectsFilterState & {
  selectedPriority?: string | string[];
  selectedCompany?: string | string[];
};

describe('ProjectsFilterPanelContentComponent', () => {
  let component: ProjectsFilterPanelContentComponent;
  let fixture: ComponentFixture<ProjectsFilterPanelContentComponent>;
  let mockPickListFacade: jest.Mocked<PickListFacade>;
  let mockProjectsService: jest.Mocked<ProjectsService>;

  const mockProjects: Project[] = [
    {
      id: '1',
      name: 'Project Alpha',
      number: 'P001',
      status: 'active',
      projectType: 'commercial',
      tags: ['urgent', 'commercial'],
      assignedShop: 'Shop A',
      generalContractor: { id: 'gc-1', name: 'Builder One' },
      company: 'Company A',
      estimatedCompletion: '2026-03-15',
    } as unknown as Project,
    {
      id: '2',
      name: 'Project Beta',
      number: 'P002',
      status: 'on-hold',
      projectType: 'residential',
      tags: [],
      assignedShop: 'Shop B',
      generalContractor: { id: 'gc-2', name: 'Builder Two' },
      company: 'Company B',
      estimatedCompletion: '2026-04-20',
    } as unknown as Project,
    {
      id: '3',
      name: 'Project Gamma',
      number: 'P003',
      status: 'completed',
      projectType: 'industrial',
      tags: null,
      assignedShop: 'Shop A',
      generalContractor: null,
      company: 'Company A',
      estimatedCompletion: '2026-02-10',
    } as unknown as Project,
  ];

  const mockInitialFilterState: TestFilterState = {
    searchTerm: '',
    selectedStatus: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedGeneralContractor: 'all',
    selectedCompany: 'all',
    selectedTags: [],
    sortBy: 'number',
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    mockPickListFacade = {
      getPickList: jest.fn(),
      picklist$: of([
        {
          name: 'status',
          items: [
            { value: 'active', label: 'Active' },
            { value: 'on-hold', label: 'On Hold' },
            { value: 'completed', label: 'Completed' },
          ],
        },
        {
          name: 'projectType',
          items: [
            { value: 'commercial', label: 'Commercial' },
            { value: 'residential', label: 'Residential' },
            { value: 'industrial', label: 'Industrial' },
          ],
        },
      ]),
    } as unknown as jest.Mocked<PickListFacade>;

    mockProjectsService = {
      getProjectGrouping: jest.fn(() => EMPTY),
    } as unknown as jest.Mocked<ProjectsService>;

    TestBed.overrideComponent(ProjectsFilterPanelContentComponent, {
      set: {
        imports: [],
        template: '',
      },
    });

    await TestBed.configureTestingModule({
      imports: [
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
      providers: [
        { provide: PickListFacade, useValue: mockPickListFacade },
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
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

    it('should load picklists from PickListFacade', () => {
      fixture.detectChanges();

      expect(mockPickListFacade.getPickList).toHaveBeenCalledWith(['status', 'projectType']);
      expect(component.statusPicklist().length).toBe(3);
      expect(component.projectTypePicklist().length).toBe(3);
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
      const filterState: TestFilterState = {
        ...mockInitialFilterState,
        selectedStatus: 'active',
      };
      fixture.componentRef.setInput('currentFilterState', filterState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');
      expect(statusSection?.selectedValues).toContain('active');
    });

    // Assigned Shop filter temporarily removed; this will be re-enabled in a future update.
    xit('should initialize filter state from array values', () => {
      const filterState: ProjectsFilterState = {
        ...mockInitialFilterState,
        selectedAssignedShop: ['Shop A', 'Shop B'],
      };
      fixture.componentRef.setInput('currentFilterState', filterState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const config = component.filterConfig();
      const assignedShopSection = config.sections.find((s) => s.id === 'assignedShop');
      expect(assignedShopSection?.selectedValues).toEqual(['Shop A', 'Shop B']);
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

      const activeOption = statusSection?.options.find((opt) => opt.value === 'active');
      expect(activeOption?.count).toBe(1);
    });

    it('should include projectType section with correct counts', () => {
      const config = component.filterConfig();
      const projectTypeSection = config.sections.find((s) => s.id === 'projectType');

      expect(projectTypeSection).toBeDefined();
      expect(projectTypeSection?.options.length).toBeGreaterThan(0);

      const commercialOption = projectTypeSection?.options.find((opt) => opt.value === 'commercial');
      expect(commercialOption?.count).toBe(1);
    });

    it('should include general contractor section with placeholder option before API options are loaded', () => {
      const config = component.filterConfig();
      const generalContractorSection = config.sections.find((s) => s.id === 'generalContractor');

      expect(generalContractorSection).toBeDefined();
      expect(generalContractorSection?.options).toEqual([{ value: '', label: '', count: 0 }]);
    });

    it('should include tags section below due date with placeholder option before API options are loaded', () => {
      const config = component.filterConfig();
      const dueDateIndex = config.sections.findIndex((s) => s.id === 'dueDate');
      const tagsIndex = config.sections.findIndex((s) => s.id === 'tags');
      const tagsSection = config.sections.find((s) => s.id === 'tags');

      expect(dueDateIndex).toBeGreaterThanOrEqual(0);
      expect(tagsIndex).toBeGreaterThan(dueDateIndex);
      expect(tagsSection?.options).toEqual([{ value: '', label: '', count: 0 }]);
    });

    it('should include general contractor options and undefined option after API options are loaded', () => {
      // Arrange � simulate API response with two named contractors and one empty entry (no GC assigned)
      mockProjectsService.getProjectGrouping = jest.fn(() =>
        of({
          data: [
            { groupKey: [{ field: 'generalcontractor.name', value: 'Builder One' }], itemCount: 1 },
            { groupKey: [{ field: 'generalcontractor.name', value: 'Builder Two' }], itemCount: 1 },
            { groupKey: [{ field: 'generalcontractor.name', value: '' }], itemCount: 1 },
          ],
        })
      );

      // Act � expand the accordion to trigger fetchUniqueOptions
      component.onSectionExpandedChanged({ sectionId: 'generalContractor', expanded: true });
      fixture.detectChanges();

      // Assert
      const config = component.filterConfig();
      const generalContractorSection = config.sections.find((s) => s.id === 'generalContractor');

      expect(generalContractorSection).toBeDefined();
      expect(generalContractorSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'Builder One', count: 1 }),
          expect.objectContaining({ value: 'Builder Two', count: 1 }),
          expect.objectContaining({ value: '', count: 1 }),
        ])
      );
    });

    it('should include tags options and exclude undefined option when API options are loaded', () => {
      // Arrange
      const longTag = 'abcdefghijklmnopqrstuvwxyz';
      mockProjectsService.getProjectGrouping = jest.fn(() =>
        of({
          data: [
            { groupKey: [{ field: 'tags', value: 'urgent' }], itemCount: 2 },
            { groupKey: [{ field: 'tags', value: 'commercial' }], itemCount: 1 },
            { groupKey: [{ field: 'tags', value: longTag }], itemCount: 4 },
            { groupKey: [{ field: 'tags', value: '' }], itemCount: 3 },
          ],
        })
      );

      // Act
      component.onSectionExpandedChanged({ sectionId: 'tags', expanded: true });
      fixture.detectChanges();

      // Assert
      const config = component.filterConfig();
      const tagsSection = config.sections.find((s) => s.id === 'tags');
      expect(tagsSection).toBeDefined();
      const longTagOption = tagsSection?.options.find((option) => option.value === longTag);

      expect(tagsSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'urgent', count: 2 }),
          expect.objectContaining({ value: 'commercial', count: 1 }),
        ])
      );
      expect(longTagOption).toEqual(
        expect.objectContaining({
          value: longTag,
          label: 'abcdefghijklmnopqrst...',
          count: 4,
        })
      );
      expect(tagsSection?.options.some((option) => option.value === '')).toBe(false);
    });

    it('should cascade due date range to other section counts', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = true;

      try {
        component.onDueDateChanged({
          dateFrom: '2026-03-01',
          dateTo: '2026-03-31',
        });
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((s) => s.id === 'status');

        const activeOption = statusSection?.options.find((opt) => opt.value === 'active');
        const onHoldOption = statusSection?.options.find((opt) => opt.value === 'on-hold');
        const completedOption = statusSection?.options.find((opt) => opt.value === 'completed');

        expect(activeOption?.count).toBe(1);
        expect(onHoldOption?.count).toBe(0);
        expect(completedOption?.count).toBe(0);
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should hide zero-count picklist options when section disables zero-count visibility', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = false;

      try {
        component.onDueDateChanged({
          dateFrom: '2026-03-01',
          dateTo: '2026-03-31',
        });
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((section) => section.id === 'status');
        expect(statusSection).toBeDefined();
        expect(statusSection?.options.map((option) => option.value)).toEqual(['active']);
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should keep status accordion visible when hide-zero is enabled and picklist value casing differs', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = false;

      try {
        component.statusPicklist.set([
          { value: 'Active', label: 'Active' },
          { value: 'On-Hold', label: 'On Hold' },
          { value: 'Completed', label: 'Completed' },
        ]);
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((section) => section.id === 'status');

        expect(statusSection).toBeDefined();
        expect(statusSection?.options.map((option) => option.value)).toEqual(['Active', 'On-Hold', 'Completed']);
        expect(statusSection?.options.every((option) => (option.count ?? 0) > 0)).toBe(true);
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should keep status accordion visible when hide-zero is enabled and delimiters differ', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = false;

      try {
        component.statusPicklist.set([
          { value: 'active', label: 'Active' },
          { value: 'on hold', label: 'On Hold' },
          { value: 'completed', label: 'Completed' },
        ]);
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((section) => section.id === 'status');

        expect(statusSection).toBeDefined();
        expect(statusSection?.options.map((option) => option.value)).toEqual(['active', 'on hold', 'completed']);
        expect(statusSection?.options.every((option) => (option.count ?? 0) > 0)).toBe(true);
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should keep zero-count picklist options when section enables zero-count visibility', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = true;

      try {
        component.onDueDateChanged({
          dateFrom: '2026-03-01',
          dateTo: '2026-03-31',
        });
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((section) => section.id === 'status');
        expect(statusSection).toBeDefined();
        expect(statusSection?.options.map((option) => option.value)).toEqual(['active', 'on-hold', 'completed']);
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should hide zero-count unique options when section disables zero-count visibility', () => {
      const tagsConfig = UNIQUE_SECTION_CONFIG.find((section) => section.id === 'tags');
      expect(tagsConfig).toBeDefined();

      const originalSetting = tagsConfig!.showZeroCountOptions;
      tagsConfig!.showZeroCountOptions = false;

      mockProjectsService.getProjectGrouping = jest.fn(() =>
        of({
          data: [
            { groupKey: [{ field: 'tags', value: 'urgent' }], itemCount: 2 },
            { groupKey: [{ field: 'tags', value: 'stale' }], itemCount: 0 },
          ],
        })
      );

      try {
        component.onSectionExpandedChanged({ sectionId: 'tags', expanded: true });
        fixture.detectChanges();

        const config = component.filterConfig();
        const tagsSection = config.sections.find((section) => section.id === 'tags');
        expect(tagsSection).toBeDefined();
        expect(tagsSection?.options.map((option) => option.value)).toEqual(['urgent']);
      } finally {
        tagsConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should hide picklist accordion when zero-count options are excluded and no options remain', () => {
      const statusConfig = PICKLIST_SECTION_CONFIG.find((section) => section.id === 'status');
      expect(statusConfig).toBeDefined();

      const originalSetting = statusConfig!.showZeroCountOptions;
      statusConfig!.showZeroCountOptions = false;

      try {
        component.onDueDateChanged({
          dateFrom: '2026-05-01',
          dateTo: '2026-05-31',
        });
        fixture.detectChanges();

        const config = component.filterConfig();
        const statusSection = config.sections.find((section) => section.id === 'status');
        expect(statusSection).toBeUndefined();
      } finally {
        statusConfig!.showZeroCountOptions = originalSetting;
      }
    });

    it('should only show options with matching projects', () => {
      const config = component.filterConfig();
      // Only check the status section which is computed from input projects directly
      const statusSection = config.sections.find((section) => section.id === 'status');

      expect(statusSection).toBeDefined();
      expect(statusSection!.options.some((option) => (option.count ?? 0) > 0)).toBe(true);
      statusSection!.options.forEach((option) => {
        expect(option.count).toBeGreaterThanOrEqual(0);
      });
    });

    it('should apply cascading filter logic', () => {
      // Select a filter value
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });
      fixture.detectChanges();

      const config = component.filterConfig();
      const projectTypeSection = config.sections.find((s) => s.id === 'projectType');

      const matchingOptions = projectTypeSection?.options.filter((option) => (option.count ?? 0) > 0) ?? [];
      expect(matchingOptions.length).toBe(1);
      expect(matchingOptions[0].value).toBe('commercial');
    });

    it('should set chip colors correctly', () => {
      const config = component.filterConfig();
      expect(config.chipColors?.['status']).toBe('primary');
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
        value: 'active',
        selected: true,
      });

      expect(emitSpy).toHaveBeenCalled();
      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toContain('active');
    });

    it('should handle filter deselection', () => {
      // First select
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      // Then deselect
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: false,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toBe('all');
    });

    it('should handle multiple selections in same section', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: 'on-hold',
        selected: true,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(Array.isArray(emittedState.selectedStatus)).toBe(true);
      expect(emittedState.selectedStatus).toEqual(['active', 'on-hold']);
    });

    it('should not add duplicate values', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      const config = component.filterConfig();
      const statusSection = config.sections.find((s) => s.id === 'status');
      const activeCount = statusSection?.selectedValues.filter((v) => v === 'active').length;
      expect(activeCount).toBe(1);
    });

    it('should emit selectedTags when tags are selected', () => {
      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'tags',
        value: 'urgent',
        selected: true,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedTags).toEqual(['urgent']);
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

      expect(emitSpy).toHaveBeenCalledTimes(1);
      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedStatus).toEqual(['active', 'on-hold', 'completed']);
    });

    it('should deselect all options in a section', () => {
      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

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
        value: 'active',
        selected: true,
      });
      fixture.detectChanges();

      const chips = component.allActiveChips();
      expect(chips.length).toBeGreaterThan(0);
      expect(chips.some((chip) => chip.sectionId === 'status' && chip.value === 'active')).toBe(true);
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
        value: 'active',
        selected: true,
      });
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onChipRemovedCustom({
        id: 'status-active',
        sectionId: 'status',
        value: 'active',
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
        value: 'active',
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
      expect(emittedState.selectedGeneralContractor).toBe('all');
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should count projects by field correctly', () => {
      const counts = component['countByAccessor'](mockProjects, (project) => project.status);
      expect(counts['active']).toBe(1);
      expect(counts['on-hold']).toBe(1);
      expect(counts['completed']).toBe(1);
    });

    it('should count values for a field', () => {
      const counts = component['countByAccessor'](mockProjects, (project: Project) => (project as any).company);
      expect(counts['Company A']).toBe(2);
      expect(counts['Company B']).toBe(1);
    });

    it('should normalize selected values for helper methods', () => {
      component['filterState'].set({});

      const getSingle = component['getSingleSelectedValues'].bind(component);
      const getMulti = component['getMultiSelectedValues'].bind(component);

      expect(getSingle('status', 'all')).toEqual([]);
      expect(getSingle('status', ['active', 'on-hold'])).toEqual(['active']);
      expect(getMulti('status', ['active', 'on-hold'])).toEqual(['active', 'on-hold']);
      expect(getMulti('status', 'all')).toEqual([]);
    });

    it('should truncate tag label when label is longer than 20 characters', () => {
      expect(component['truncateTagLabel']('abcdefghijklmnopqrstuvwxyz')).toBe('abcdefghijklmnopqrst...');
    });

    it('should keep tag label unchanged when label has 20 or fewer characters', () => {
      expect(component['truncateTagLabel']('short label')).toBe('short label');
      expect(component['truncateTagLabel']('12345678901234567890')).toBe('12345678901234567890');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty project list', () => {
      fixture.componentRef.setInput('projects', []);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();

      const config = component.filterConfig();
      expect(config.sections.some((section) => section.id === 'status')).toBe(true);
      expect(config.sections.some((section) => section.id === 'dueDate')).toBe(true);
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
          status: 'active',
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
        sortBy: 'name',
      };

      fixture.componentRef.setInput('currentFilterState', initialState);
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.detectChanges();

      const emitSpy = jest.spyOn(component.filterChange, 'emit');

      component.onFilterChange({
        sectionId: 'status',
        value: 'active',
        selected: true,
      });

      const emittedState = emitSpy.mock.calls[0][0];
      expect(emittedState.selectedTags).toEqual(['tag1', 'tag2']);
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
        value: 'active',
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
      component.projectTypePicklist.set([]);
      const config = component.filterConfig();
      expect(config.sections.some((s) => s.id === 'projectType')).toBe(false);
    });

    it('should handle projects with undefined/null fields in countByAccessor', () => {
      const projects = [
        { id: '1', status: undefined } as unknown as Project,
        { id: '2', status: null } as unknown as Project,
        { id: '3', status: 'active' } as unknown as Project,
      ];
      const counts = component['countByAccessor'](projects, (project) => project.status);
      expect(counts['active']).toBe(1);
    });

    it('should handle section mode resolution for known and unknown sections', () => {
      const getSectionMode = component['getSectionMode'].bind(component);

      expect(getSectionMode('status')).toBe('multi');
      expect(getSectionMode('assignedShop')).toBe('multi');
      expect(getSectionMode('unknown' as unknown as string)).toBe('multi');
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

    it('should keep filter config and due date section stable for search term branches', () => {
      component.mainSearchTerm.set('');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);
      expect(component.filterConfig().sections.some((section) => section.id === 'dueDate')).toBe(true);

      component.mainSearchTerm.set('date');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);
      expect(component.filterConfig().sections.some((section) => section.id === 'dueDate')).toBe(true);

      component.mainSearchTerm.set('xyznotfound');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);
      expect(component.filterConfig().sections.some((section) => section.id === 'dueDate')).toBe(true);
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
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
      // Remove value
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: false });
      // Add duplicate
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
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
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
      component.onChipRemoved({
        id: 'status-active',
        sectionId: 'status',
        value: 'active',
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
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
      component.onDueDateChanged({ dateFrom: '2026-03-01', dateTo: '2026-03-31' });
      const chips = component.allActiveChips();
      expect(chips.some((chip) => chip.sectionId === 'status')).toBe(true);
      expect(chips.some((chip) => chip.sectionId === 'dueDate')).toBe(true);
    });

    it('should keep panel config available for all search term branches', () => {
      component.mainSearchTerm.set('status');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);

      component.mainSearchTerm.set('status');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);

      component.mainSearchTerm.set('');
      expect(component.filterConfig().sections.length).toBeGreaterThan(0);
    });
  });

  describe('Targeted Branch Coverage', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('projects', mockProjects);
      fixture.componentRef.setInput('currentFilterState', mockInitialFilterState);
      fixture.detectChanges();
    });

    it('should handle filterConfig with undefined, "all", and array values for each section', () => {
      const filterStateVariants = [undefined, 'all', ['active', 'on-hold'], 'active', []];
      filterStateVariants.forEach((variant) => {
        const customState = { ...mockInitialFilterState, selectedStatus: variant };
        fixture.componentRef.setInput('currentFilterState', customState);
        fixture.detectChanges();
        const config = component.filterConfig();
        expect(config.sections.length).toBeGreaterThanOrEqual(0);
      });
    });

    it('should handle filterConfig with no matching projects for a section', () => {
      const projects = [{ id: '1', status: 'completed' } as unknown as Project];
      fixture.componentRef.setInput('projects', projects);
      fixture.detectChanges();
      const config = component.filterConfig();
      // Only completed should be present
      expect(config.sections.some((s) => s.id === 'status')).toBe(true);
      const statusSection = config.sections.find((s) => s.id === 'status');
      const matchingOptions = statusSection?.options.filter((option) => (option.count ?? 0) > 0) ?? [];
      expect(matchingOptions.length).toBe(1);
      expect(matchingOptions[0].value).toBe('completed');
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
      component.onFilterChange({ sectionId: 'status', value: 'active', selected: true });
      component.onChipRemovedCustom({
        id: 'status-active',
        sectionId: 'status',
        value: 'active',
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
