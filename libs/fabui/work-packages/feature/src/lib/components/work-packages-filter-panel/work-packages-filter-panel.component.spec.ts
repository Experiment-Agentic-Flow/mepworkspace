import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsFacade } from '@hcworkspace/fabui/shared/settings/data-access';
import { Workshop } from '@hcworkspace/fabui/shared/settings/models';
import {
  ActiveFilterChip,
  DateFilterChangeEvent,
  FilterChangeEvent,
  FilterSelectAllEvent,
  SectionExpandedChangeEvent,
} from '@hcworkspace/fabui/shared/filter-panel';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { FilterGroup, IWorkPackage, SearchCriteria, WorkPackageStatus } from '@hcworkspace/fabui/work-packages/models';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { WorkPackagesFilterPanelComponent } from './work-packages-filter-panel.component';
import { matchesParsedWorkPackageDateRange, prepareWorkPackageDateRange } from './work-packages-filter-panel.adapter';

describe('WorkPackagesFilterPanelComponent', () => {
  let fixture: ComponentFixture<WorkPackagesFilterPanelComponent>;
  let component: WorkPackagesFilterPanelComponent;
  let settingsFacadeMock: SettingsFacade;
  let workPackagesServiceMock: WorkPackagesService;
  let translocoServiceMock: Pick<TranslocoService, 'translate'>;
  let workshopsSubject: Subject<Workshop[]>;

  type Inputs = {
    viewMode?: 'table' | 'group';
    workPackages?: IWorkPackage[];
    keywordSearchCriteria?: SearchCriteria | undefined;
    filterGroup?: FilterGroup | undefined;
  };

  const createWorkPackage = (overrides: Partial<IWorkPackage> = {}): IWorkPackage =>
    ({
      id: 'wp-1',
      project: { id: 'project-1', name: 'Project One', color: '#000000' },
      status: 'ready' as WorkPackageStatus,
      workshop: undefined,
      tags: [],
      dueDate: null,
      vdcDueDate: null,
      fabricationStartDate: null,
      ...overrides,
    }) as IWorkPackage;

  const createComponent = (inputs: Inputs = {}): void => {
    fixture = TestBed.createComponent(WorkPackagesFilterPanelComponent);
    component = fixture.componentInstance;

    if (inputs.viewMode !== undefined) {
      fixture.componentRef.setInput('viewMode', inputs.viewMode);
    }

    if (inputs.workPackages !== undefined) {
      fixture.componentRef.setInput('workPackages', inputs.workPackages);
    }

    if (Object.prototype.hasOwnProperty.call(inputs, 'keywordSearchCriteria')) {
      fixture.componentRef.setInput('keywordSearchCriteria', inputs.keywordSearchCriteria);
    }

    if (Object.prototype.hasOwnProperty.call(inputs, 'filterGroup')) {
      fixture.componentRef.setInput('filterGroup', inputs.filterGroup);
    }

    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.resetAllMocks();
    workshopsSubject = new Subject<Workshop[]>();
    translocoServiceMock = {
      translate: jest.fn((key: string) => {
        const statusLabels: Record<string, string> = {
          'workPackages.status.draft': 'Draft',
          'workPackages.status.ready': 'Ready for Fab',
          'workPackages.status.released': 'Released to Shop',
          'workPackages.status.in-progress': 'In Progress',
          'workPackages.status.complete': 'Complete',
        };

        return statusLabels[key] ?? key;
      }),
    };
    settingsFacadeMock = MockService(SettingsFacade, {
      workshops$: workshopsSubject.asObservable(),
      getWorkshops: jest.fn(),
    });
    workPackagesServiceMock = MockService(WorkPackagesService, {
      getWorkPackageGrouping: jest.fn(() =>
        of({
          data: [],
          pagination: { pageIndex: 0, pageSize: 0, totalCount: 0 },
        })
      ),
    });

    TestBed.configureTestingModule({
      imports: [WorkPackagesFilterPanelComponent],
      providers: [
        { provide: SettingsFacade, useValue: settingsFacadeMock },
        { provide: WorkPackagesService, useValue: workPackagesServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    });

    TestBed.overrideComponent(WorkPackagesFilterPanelComponent, {
      set: { template: '' },
    });
  });

  afterEach(() => {
    fixture?.destroy();
    workshopsSubject.complete();
  });

  describe('initialization', () => {
    it('should create when initialized', () => {
      createComponent();

      expect(component).toBeTruthy();
      expect(settingsFacadeMock.getWorkshops).toHaveBeenCalled();
      expect(component.mainSearchTerm()).toBe('');
    });

    it('should hydrate selected values and date chips when filter group is provided', () => {
      createComponent({
        workPackages: [createWorkPackage()],
        filterGroup: {
          group: 'AND',
          conditions: [
            { field: 'status', operator: 'eq', values: ['ready'] },
            { field: 'dueDate', operator: 'gte', values: ['2026-06-01'] },
            { field: 'dueDate', operator: 'lte', values: ['2026-06-30'] },
          ],
        },
      });

      expect(component.activeChips()).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ sectionId: 'status', value: 'ready' }),
          expect.objectContaining({
            sectionId: 'dueDate',
            displayLabel: '2026-06-01 - 2026-06-30',
          }),
        ])
      );
    });

    it('should hydrate nested filter groups without duplicating selected values', () => {
      createComponent({
        filterGroup: {
          group: 'AND',
          conditions: [
            {
              group: 'OR',
              conditions: [
                { field: 'status', operator: 'eq', values: ['ready'] },
                { field: 'status', operator: 'eq', values: ['ready'] },
              ],
            },
            { field: 'workshop.id', operator: 'eq', values: ['ws-9'] },
            { field: 'project.id', operator: 'eq', values: ['project-9'] },
            { field: 'vdcDueDate', operator: 'gte', values: ['2026-07-01'] },
            { field: 'vdcDueDate', operator: 'lte', values: ['2026-07-31'] },
            { field: 'fabricationStartDate', operator: 'gte', values: ['2026-08-01'] },
          ],
        },
      });

      expect(component.activeChips().filter((chip) => chip.sectionId === 'status')).toHaveLength(1);
      expect(component.activeChips()).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ sectionId: 'workshopId', value: 'ws-9' }),
          expect.objectContaining({ sectionId: 'projectId', value: 'project-9' }),
          expect.objectContaining({ sectionId: 'vdcDueDate', displayLabel: '2026-07-01 - 2026-07-31' }),
          expect.objectContaining({ sectionId: 'fabricationStartDate', displayLabel: 'From 2026-08-01' }),
        ])
      );
    });
  });

  describe('section building', () => {
    it('should include the project section when view mode is table', () => {
      createComponent({ workPackages: [createWorkPackage()] });

      expect(component.filterConfig().sections.map((section) => section.id)).toEqual(
        expect.arrayContaining([
          'status',
          'workshopId',
          'dueDate',
          'vdcDueDate',
          'fabricationStartDate',
          'projectId',
          'tags',
        ])
      );
    });

    it('should include the project section when view mode is group', () => {
      createComponent({ viewMode: 'group', workPackages: [createWorkPackage()] });

      expect(component.filterConfig().sections.map((section) => section.id)).toEqual(
        expect.arrayContaining([
          'status',
          'workshopId',
          'dueDate',
          'vdcDueDate',
          'fabricationStartDate',
          'projectId',
          'tags',
        ])
      );
    });

    it('should fetch grouped workshop and tag options when sections expand', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockImplementation((request: any) => {
        const firstGroupField = request.grouping.groupBy[0].field;
        if (firstGroupField === 'workshop.name') {
          return of({
            data: [{ groupKey: [{ field: 'workshop.name', value: 'Workshop 1' }], itemCount: 1 }],
            pagination: { pageIndex: 0, pageSize: 1, totalCount: 1 },
          });
        }

        if (firstGroupField === 'tags') {
          return of({
            data: [{ groupKey: [{ field: 'tags', value: 'urgent' }], itemCount: 1 }],
            pagination: { pageIndex: 0, pageSize: 1, totalCount: 1 },
          });
        }

        return of({
          data: [],
          pagination: { pageIndex: 0, pageSize: 0, totalCount: 0 },
        });
      });

      createComponent({
        workPackages: [
          createWorkPackage({
            workshop: { id: 'ws-1', name: 'Workshop 1' } as IWorkPackage['workshop'],
            tags: ['urgent'],
          }),
        ],
      });
      workshopsSubject.next([{ id: 'ws-1', name: 'Workshop 1' }]);
      fixture.detectChanges();

      component.onSectionExpandedChanged({ sectionId: 'workshopId', expanded: true });
      component.onSectionExpandedChanged({ sectionId: 'tags', expanded: true });

      const workshopSection = component.filterConfig().sections.find((section) => section.id === 'workshopId');
      const tagsSection = component.filterConfig().sections.find((section) => section.id === 'tags');

      expect(workshopSection?.options).toEqual([
        expect.objectContaining({ value: 'ws-1', label: 'Workshop 1', count: 1 }),
      ]);
      expect(tagsSection?.options).toEqual([expect.objectContaining({ value: 'urgent', label: 'urgent', count: 1 })]);
    });

    it('should fetch grouped status options when the status section expands', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockImplementation((request: any) => {
        const firstGroupField = request.grouping.groupBy[0].field;
        if (firstGroupField === 'status') {
          return of({
            data: [
              { groupKey: [{ field: 'status', value: 'ready' }], itemCount: 3 },
              { groupKey: [{ field: 'status', value: 'draft' }], itemCount: 1 },
            ],
            pagination: { pageIndex: 0, pageSize: 2, totalCount: 2 },
          });
        }

        return of({
          data: [],
          pagination: { pageIndex: 0, pageSize: 0, totalCount: 0 },
        });
      });

      createComponent({ workPackages: [createWorkPackage()] });

      component.onSectionExpandedChanged({ sectionId: 'status', expanded: true });

      const statusSection = component.filterConfig().sections.find((section) => section.id === 'status');

      expect(statusSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'ready', label: 'Ready for Fab', count: 3 }),
          expect.objectContaining({ value: 'draft', label: 'Draft', count: 1 }),
        ])
      );
      expect(statusSection?.options.map((option) => option.value)).toEqual(['draft', 'ready']);
    });

    it('should aggregate grouped status options by canonical value when grouped data contains case variants', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockImplementation((request: any) => {
        const firstGroupField = request.grouping.groupBy[0].field;
        if (firstGroupField === 'status') {
          return of({
            data: [
              { groupKey: [{ field: 'status', value: 'ready' }], itemCount: 1 },
              { groupKey: [{ field: 'status', value: 'Ready' }], itemCount: 1 },
              { groupKey: [{ field: 'status', value: 'READY' }], itemCount: 10 },
            ],
            pagination: { pageIndex: 0, pageSize: 3, totalCount: 3 },
          });
        }

        return of({
          data: [],
          pagination: { pageIndex: 0, pageSize: 0, totalCount: 0 },
        });
      });

      createComponent({ workPackages: [createWorkPackage()] });

      component.onSectionExpandedChanged({ sectionId: 'status', expanded: true });

      const statusSection = component.filterConfig().sections.find((section) => section.id === 'status');
      const readyOptions = statusSection?.options.filter((option) => option.value === 'ready') ?? [];

      expect(readyOptions).toHaveLength(1);
      expect(readyOptions[0]).toEqual(expect.objectContaining({ value: 'ready', label: 'Ready for Fab', count: 12 }));
    });

    it('should exclude unsupported grouped status values from the status section', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockImplementation((request: any) => {
        const firstGroupField = request.grouping.groupBy[0].field;
        if (firstGroupField === 'status') {
          return of({
            data: [
              { groupKey: [{ field: 'status', value: 'ready' }], itemCount: 2 },
              { groupKey: [{ field: 'status', value: 'at-risk' }], itemCount: 5 },
            ],
            pagination: { pageIndex: 0, pageSize: 2, totalCount: 2 },
          });
        }

        return of({
          data: [],
          pagination: { pageIndex: 0, pageSize: 0, totalCount: 0 },
        });
      });

      createComponent({ workPackages: [createWorkPackage()] });

      component.onSectionExpandedChanged({ sectionId: 'status', expanded: true });

      const statusSection = component.filterConfig().sections.find((section) => section.id === 'status');

      expect(statusSection?.options.map((option) => option.value)).toEqual(['ready']);
      expect(statusSection?.options).toEqual(
        expect.arrayContaining([expect.objectContaining({ value: 'ready', label: 'Ready for Fab', count: 2 })])
      );
      expect(statusSection?.options).toEqual(
        expect.not.arrayContaining([expect.objectContaining({ value: 'at-risk' })])
      );
    });

    it('should render local status options in WorkPackageStatus enum order', () => {
      createComponent({ workPackages: [createWorkPackage()] });

      const statusSection = component.filterConfig().sections.find((section) => section.id === 'status');

      expect(statusSection?.options.map((option) => option.value)).toEqual([
        'draft',
        'ready',
        'released',
        'in-progress',
        'complete',
      ]);
    });

    it('should keep a selected tag visible when the current data has zero matches', () => {
      createComponent({
        workPackages: [createWorkPackage({ tags: ['other-tag'] })],
        filterGroup: {
          group: 'AND',
          conditions: [{ field: 'tags', operator: 'eq', values: ['selected-tag'] }],
        },
      });

      const tagsSection = component.filterConfig().sections.find((section) => section.id === 'tags');

      expect(tagsSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'other-tag', count: 1 }),
          expect.objectContaining({ value: 'selected-tag', count: 0 }),
        ])
      );
    });
  });

  describe('filter changes', () => {
    it('should update chips and emit filter group when a checkbox filter changes', () => {
      createComponent({ workPackages: [createWorkPackage()] });
      const filterChangedSpy = jest.fn();
      const filterGroupChangedSpy = jest.fn();
      const event: FilterChangeEvent = { sectionId: 'status', value: 'ready', selected: true };

      component.filterChanged.subscribe(filterChangedSpy);
      component.filterGroupChanged.subscribe(filterGroupChangedSpy);

      component.onFilterChanged(event);

      expect(filterChangedSpy).toHaveBeenCalledWith(event);
      expect(component.activeChips()).toEqual(
        expect.arrayContaining([expect.objectContaining({ sectionId: 'status', value: 'ready' })])
      );
      expect(filterGroupChangedSpy).toHaveBeenCalledWith({
        group: 'AND',
        conditions: [{ field: 'status', operator: 'eq', values: ['ready'] }],
      });
    });

    it('should cascade workshop options when a status filter is applied', () => {
      createComponent({
        workPackages: [
          createWorkPackage({
            id: 'wp-1',
            status: 'ready' as WorkPackageStatus,
            workshop: { id: 'ws-1', name: 'Workshop 1' } as IWorkPackage['workshop'],
          }),
          createWorkPackage({
            id: 'wp-2',
            status: 'draft' as WorkPackageStatus,
            workshop: { id: 'ws-2', name: 'Workshop 2' } as IWorkPackage['workshop'],
          }),
        ],
      });
      workshopsSubject.next([
        { id: 'ws-1', name: 'Workshop 1' },
        { id: 'ws-2', name: 'Workshop 2' },
      ]);
      fixture.detectChanges();

      component.onFilterChanged({ sectionId: 'status', value: 'ready', selected: true });

      const workshopSection = component.filterConfig().sections.find((section) => section.id === 'workshopId');

      expect(workshopSection?.options.map((option) => option.value)).toEqual(['ws-1']);
    });

    it('should select and clear all status options when requested', () => {
      createComponent({ workPackages: [createWorkPackage()] });
      const selectAllSpy = jest.fn();
      const filterGroupChangedSpy = jest.fn();
      const selectAllEvent: FilterSelectAllEvent = { sectionId: 'status', selectAll: true };

      component.selectAllChanged.subscribe(selectAllSpy);
      component.filterGroupChanged.subscribe(filterGroupChangedSpy);

      component.onSelectAllChanged(selectAllEvent);

      const statusSection = component.filterConfig().sections.find((section) => section.id === 'status');
      expect(selectAllSpy).toHaveBeenCalledWith(selectAllEvent);
      expect(component.activeChips().filter((chip) => chip.sectionId === 'status').length).toBe(
        statusSection?.options.length
      );

      component.onSelectAllChanged({ sectionId: 'status', selectAll: false });

      expect(component.activeChips().filter((chip) => chip.sectionId === 'status')).toHaveLength(0);
      expect(filterGroupChangedSpy).toHaveBeenLastCalledWith(undefined);
    });

    it('should build grouped OR conditions when multiple values are selected in the same section', () => {
      createComponent({
        workPackages: [
          createWorkPackage({ id: 'wp-1', status: 'ready' as WorkPackageStatus, tags: ['urgent'] }),
          createWorkPackage({ id: 'wp-2', status: 'draft' as WorkPackageStatus, tags: ['urgent'] }),
        ],
      });
      const filterGroupChangedSpy = jest.fn();

      component.filterGroupChanged.subscribe(filterGroupChangedSpy);
      component.onFilterChanged({ sectionId: 'status', value: 'ready', selected: true });
      component.onFilterChanged({ sectionId: 'status', value: 'draft', selected: true });
      component.onFilterChanged({ sectionId: 'projectId', value: 'project-1', selected: true });
      component.onFilterChanged({ sectionId: 'tags', value: 'urgent', selected: true });
      component.onDateChanged({ sectionId: 'dueDate', dateFrom: '2026-06-01', dateTo: '2026-06-30' });

      expect(filterGroupChangedSpy).toHaveBeenLastCalledWith({
        group: 'AND',
        conditions: [
          {
            group: 'OR',
            conditions: [
              { field: 'status', operator: 'eq', values: ['ready'] },
              { field: 'status', operator: 'eq', values: ['draft'] },
            ],
          },
          { field: 'tags', operator: 'eq', values: ['urgent'] },
          { field: 'project.id', operator: 'eq', values: ['project-1'] },
          { field: 'dueDate', operator: 'gte', values: ['2026-06-01'] },
          { field: 'dueDate', operator: 'lte', values: ['2026-06-30'] },
        ],
      });
    });
  });

  describe('date filters', () => {
    it('should update date chips and emit filter group when a date range changes', () => {
      createComponent();
      const dateChangedSpy = jest.fn();
      const filterGroupChangedSpy = jest.fn();
      const event: DateFilterChangeEvent = {
        sectionId: 'dueDate',
        dateFrom: '2026-06-01',
        dateTo: null,
      };

      component.dateChanged.subscribe(dateChangedSpy);
      component.filterGroupChanged.subscribe(filterGroupChangedSpy);

      component.onDateChanged(event);

      expect(dateChangedSpy).toHaveBeenCalledWith(event);
      expect(component.activeChips()).toEqual(
        expect.arrayContaining([expect.objectContaining({ sectionId: 'dueDate', displayLabel: 'From 2026-06-01' })])
      );
      expect(filterGroupChangedSpy).toHaveBeenCalledWith({
        group: 'AND',
        conditions: [{ field: 'dueDate', operator: 'gte', values: ['2026-06-01'] }],
      });
    });

    it('should remove a date chip when the chip is cleared', () => {
      createComponent();
      component.onDateChanged({ sectionId: 'dueDate', dateFrom: '2026-06-01', dateTo: '2026-06-30' });
      const chip = component.activeChips().find((activeChip) => activeChip.sectionId === 'dueDate') as ActiveFilterChip;

      component.onChipRemoved(chip);

      expect(component.activeChips().find((activeChip) => activeChip.sectionId === 'dueDate')).toBeUndefined();
    });

    it('should handle date range edge cases when using adapter helpers', () => {
      const openRange = prepareWorkPackageDateRange({ dateFrom: null, dateTo: null });
      const boundedRange = prepareWorkPackageDateRange({ dateFrom: '2026-06-01', dateTo: '2026-06-30' });

      expect(matchesParsedWorkPackageDateRange(null, openRange)).toBe(true);
      expect(matchesParsedWorkPackageDateRange(null, boundedRange)).toBe(false);
      expect(matchesParsedWorkPackageDateRange('not-a-date', boundedRange)).toBe(false);
      expect(matchesParsedWorkPackageDateRange('2026-05-31', boundedRange)).toBe(false);
      expect(matchesParsedWorkPackageDateRange('2026-07-01', boundedRange)).toBe(false);
      expect(matchesParsedWorkPackageDateRange('2026-06-15', boundedRange)).toBe(true);
    });
  });

  describe('chip removal and clearing', () => {
    it('should remove a checkbox chip when the chip is cleared', () => {
      createComponent({ workPackages: [createWorkPackage()] });
      const filterChangedSpy = jest.fn();
      const chipRemovedSpy = jest.fn();

      component.filterChanged.subscribe(filterChangedSpy);
      component.chipRemoved.subscribe(chipRemovedSpy);
      component.onFilterChanged({ sectionId: 'status', value: 'ready', selected: true });

      const chip = component.activeChips().find((activeChip) => activeChip.sectionId === 'status') as ActiveFilterChip;
      component.onChipRemoved(chip);

      expect(filterChangedSpy).toHaveBeenLastCalledWith({ sectionId: 'status', value: 'ready', selected: false });
      expect(chipRemovedSpy).toHaveBeenCalledWith(chip);
      expect(component.activeChips()).toHaveLength(0);
    });

    it('should clear all filters when requested', () => {
      createComponent({ workPackages: [createWorkPackage()] });
      const clearedSpy = jest.fn();
      const filterGroupChangedSpy = jest.fn();

      component.cleared.subscribe(clearedSpy);
      component.filterGroupChanged.subscribe(filterGroupChangedSpy);
      component.onFilterChanged({ sectionId: 'status', value: 'ready', selected: true });
      component.onDateChanged({ sectionId: 'dueDate', dateFrom: '2026-06-01', dateTo: null });

      component.onClearAll();

      expect(clearedSpy).toHaveBeenCalled();
      expect(component.activeChips()).toHaveLength(0);
      expect(filterGroupChangedSpy).toHaveBeenLastCalledWith(undefined);
    });
  });

  describe('display labels and grouped counts', () => {
    it('should resolve project labels from work package inputs when a project is selected', () => {
      createComponent({
        workPackages: [createWorkPackage({ project: { id: 'project-1', name: 'Project One', color: '#000000' } })],
      });

      component.onFilterChanged({ sectionId: 'projectId', value: 'project-1', selected: true });

      expect(component.activeChips()).toEqual(
        expect.arrayContaining([expect.objectContaining({ sectionId: 'projectId', displayLabel: 'Project One' })])
      );
    });

    it('should fetch grouped project options when the project section expands', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockReturnValue(
        of({
          data: [
            {
              groupKey: [{ field: 'project.name', value: 'Project Two' }],
              itemCount: 2,
            },
          ],
          pagination: { pageIndex: 0, pageSize: 1, totalCount: 1 },
        })
      );
      createComponent({
        workPackages: [createWorkPackage({ project: { id: 'project-2', name: 'Project Two', color: '#000000' } })],
        keywordSearchCriteria: { keyword: { value: 'tower' } },
      });
      const event: SectionExpandedChangeEvent = { sectionId: 'projectId', expanded: true };

      component.onSectionExpandedChanged(event);

      expect(workPackagesServiceMock.getWorkPackageGrouping).toHaveBeenCalledWith(
        expect.objectContaining({
          search: { keyword: { value: 'tower' } },
          grouping: {
            groupBy: [{ field: 'project.name' }],
            includeItems: false,
          },
        }),
        'work-packages.filter-panel'
      );

      const projectSection = component.filterConfig().sections.find((section) => section.id === 'projectId');
      expect(projectSection?.options).toEqual([
        expect.objectContaining({ value: 'project-2', label: 'Project Two', count: 2 }),
      ]);
    });

    it('should include selected workshop and project values when they are missing from available options', () => {
      createComponent({
        workPackages: [createWorkPackage()],
        filterGroup: {
          group: 'AND',
          conditions: [
            { field: 'workshop.id', operator: 'eq', values: ['missing-workshop'] },
            { field: 'project.id', operator: 'eq', values: ['missing-project'] },
          ],
        },
      });

      const workshopSection = component.filterConfig().sections.find((section) => section.id === 'workshopId');
      const projectSection = component.filterConfig().sections.find((section) => section.id === 'projectId');

      expect(workshopSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'missing-workshop', label: 'missing-workshop', count: 0 }),
        ])
      );
      expect(projectSection?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ value: 'missing-project', label: 'missing-project', count: 0 }),
        ])
      );
    });

    it('should fetch grouped counts for all expandable sections and ignore collapsed events', () => {
      (workPackagesServiceMock.getWorkPackageGrouping as jest.Mock).mockImplementation((request: any) => {
        const firstGroupField = request.grouping.groupBy[0].field;
        if (firstGroupField === 'project.name') {
          return of({
            data: [
              {
                groupKey: [{ field: 'project.name', value: 'Project Two' }],
                itemCount: 4,
              },
            ],
            pagination: { pageIndex: 0, pageSize: 1, totalCount: 1 },
          });
        }

        return of({
          data: [{ groupKey: [{ field: firstGroupField, value: 'ready' }], itemCount: 3 }],
          pagination: { pageIndex: 0, pageSize: 1, totalCount: 1 },
        });
      });

      createComponent({
        workPackages: [
          createWorkPackage({ tags: ['ready'], project: { id: 'project-2', name: 'Project Two', color: '#000000' } }),
        ],
        keywordSearchCriteria: { keyword: { value: 'tower' } },
      });

      component.onSectionExpandedChanged({ sectionId: 'status', expanded: true });
      component.onSectionExpandedChanged({ sectionId: 'workshopId', expanded: true });
      component.onSectionExpandedChanged({ sectionId: 'tags', expanded: true });
      component.onSectionExpandedChanged({ sectionId: 'projectId', expanded: true });
      component.onSectionExpandedChanged({ sectionId: 'status', expanded: false });
      component.onSectionExpandedChanged({ sectionId: 'unknown' as never, expanded: true });

      expect(workPackagesServiceMock.getWorkPackageGrouping).toHaveBeenCalledTimes(4);
      expect(component.filterConfig().sections.find((section) => section.id === 'projectId')?.options).toEqual(
        expect.arrayContaining([expect.objectContaining({ value: 'project-2', label: 'Project Two', count: 4 })])
      );
    });
  });
});
