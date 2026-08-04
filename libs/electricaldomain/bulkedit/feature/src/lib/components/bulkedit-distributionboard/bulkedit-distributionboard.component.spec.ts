import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditFacade,
  BulkEditFilterProviderService,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { BulkEditDistributionBoardComponent } from './bulkedit-distributionboard.component';

describe('BulkEditDistributionBoardComponent', () => {
  let component: BulkEditDistributionBoardComponent;
  let fixture: ComponentFixture<BulkEditDistributionBoardComponent>;
  let bulkDistributionBoardsSignal: WritableSignal<any[]>;
  let distributionBoardRowOptionsSignal: WritableSignal<Record<string, any>>;
  let filterProviderMock: Pick<BulkEditFilterProviderService, 'filter$' | 'requestFilter' | 'shouldWaitForFilter'>;
  let mockParamMap: { get: jest.Mock };
  let shouldWaitForFilter: boolean;
  let registeredApplyHandler: () => Promise<void>;

  const bulkEditFacadeMock = {
    bulkDistributionBoardsSignal: signal<any[]>([]),
    bulkDistributionBoardsLoadedSignal: signal(false),
    distributionBoardRowOptionsSignal: signal<Record<string, any>>({}),
    isWaitingForFilterSignal: signal(false),
    extraColumnsSignal: signal<any[]>([]),
    extraColumnsValuesSignal: signal<Record<string, any>>({}),
    batchUpdateDistributionBoardsSignal: signal(false),
    batchApplyDistributionBoardsSignal: signal(false),
    batchUpdateErrorSignal: signal<any>(null),
    modifiedDistributionBoardIdsSignal: signal<string[]>([]),
    hasValidationErrorsSignal: signal(false),
    getBulkDistributionBoards: jest.fn(),
    getRowBulkDistributionOptionsWithCurrentState: jest.fn(),
    updateBulkDistributionBoardRow: jest.fn(),
    batchUpdateDistributionBoards: jest.fn(),
    batchApplyDistributionBoards: jest.fn(),
    setValidationErrors: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    shouldWaitForFilter = false;

    bulkDistributionBoardsSignal = signal<any[]>([]);
    distributionBoardRowOptionsSignal = signal<Record<string, any>>({});

    bulkEditFacadeMock.bulkDistributionBoardsSignal = bulkDistributionBoardsSignal;
    bulkEditFacadeMock.bulkDistributionBoardsLoadedSignal = signal(false);
    bulkEditFacadeMock.distributionBoardRowOptionsSignal = distributionBoardRowOptionsSignal;
    bulkEditFacadeMock.isWaitingForFilterSignal = signal(false);
    bulkEditFacadeMock.extraColumnsSignal = signal<any[]>([]);
    bulkEditFacadeMock.extraColumnsValuesSignal = signal<Record<string, any>>({});
    bulkEditFacadeMock.batchUpdateDistributionBoardsSignal = signal(false);
    bulkEditFacadeMock.batchApplyDistributionBoardsSignal = signal(false);
    bulkEditFacadeMock.batchUpdateErrorSignal = signal<any>(null);
    bulkEditFacadeMock.modifiedDistributionBoardIdsSignal = signal<string[]>([]);
    bulkEditFacadeMock.hasValidationErrorsSignal = signal(false);

    filterProviderMock = {
      filter$: EMPTY,
      requestFilter: jest.fn(),
      get shouldWaitForFilter() {
        return shouldWaitForFilter;
      },
    };

    mockParamMap = { get: jest.fn().mockReturnValue('proj-1') };

    const bulkEditApplyServiceStub = {
      register: jest.fn((handler: () => Promise<void>) => {
        registeredApplyHandler = handler;
      }),
      unregister: jest.fn(),
      applyChanges: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditDistributionBoardComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: BulkEditFilterProviderService, useValue: filterProviderMock },
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: mockParamMap } } },
        },
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceStub },
      ],
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(BulkEditDistributionBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  const createDistributionBoard = (overrides: Record<string, unknown> = {}) => ({
    id: 'db-1',
    name: 'DB 1',
    description: 'Main board',
    connectionType: 1,
    noOfWays: 12,
    diversity: {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: { manualDiversity: 1.1 },
        singlePhaseB: { manualDiversity: 1.2 },
        singlePhaseC: { manualDiversity: 1.3 },
      },
    },
    displayableManualDiversity: {
      l1: {
        available: true,
        validation: { minValue: 0, minValueInclusive: true, maxValue: 2, maxValueInclusive: true },
      },
      l2: {
        available: true,
        validation: { minValue: 0, minValueInclusive: true, maxValue: 2, maxValueInclusive: true },
      },
      l3: {
        available: true,
        validation: { minValue: 0, minValueInclusive: true, maxValue: 2, maxValueInclusive: true },
      },
    },
    connectionTypeDisplayName: 'Single phase',
    diversityModeDisplayName: 'Auto',
    ...overrides,
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should request the distributionBoard filter when created', () => {
    createComponent();
    expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('distributionBoard');
  });

  describe('ngOnInit', () => {
    it('should dispatch getBulkDistributionBoards when projectId is present and waitForFilter is disabled', () => {
      // Arrange
      mockParamMap.get.mockReturnValue('proj-1');

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkDistributionBoards).toHaveBeenCalledWith('proj-1', undefined);
    });

    it('should register apply handler on init', () => {
      // Act
      createComponent();

      // Assert
      expect(registeredApplyHandler).toBeDefined();
    });
  });

  describe('gridDataSource', () => {
    it('should map connection type display text from connectionTypeDisplayName', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([createDistributionBoard()] as any);
      createComponent();

      // Act
      const result = component.gridDataSource();

      // Assert
      expect(result).toEqual([
        expect.objectContaining({
          id: 'db-1',
          connectionType: 1,
          connectionTypeDisplay: 'Single phase',
        }),
      ]);
    });

    it('should map noOfWays from noOfWays', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([createDistributionBoard({ noOfWays: 42 })] as any);
      createComponent();

      // Act
      const result = component.gridDataSource();

      // Assert
      expect(result).toEqual([
        expect.objectContaining({
          id: 'db-1',
          noOfWays: 42,
        }),
      ]);
    });

    it('should hide L2 and L3 manual diversity values when availability is false', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: false, validation: null },
            l3: { available: false, validation: null },
          },
          diversity: {
            diversityBreakdownByPhase: {
              threePhaseOrSinglePhaseA: { manualDiversity: 1.1 },
              singlePhaseB: { manualDiversity: 1.2 },
              singlePhaseC: { manualDiversity: 1.3 },
            },
          },
        }),
      ] as any);
      createComponent();

      // Act
      const result = component.gridDataSource();

      // Assert
      expect(result[0]).toEqual(
        expect.objectContaining({
          manualDiversityL1Available: true,
          manualDiversityL2Available: false,
          manualDiversityL3Available: false,
          manualDiversityL1: 1.1,
          manualDiversityL2: null,
          manualDiversityL3: null,
        })
      );
    });
  });

  describe('gridOptions', () => {
    it('should enable column fixing on the grid', () => {
      // Arrange
      createComponent();

      // Act
      const options = component.gridOptions();

      // Assert
      expect(options.columnFixing).toEqual({ enabled: true });
    });

    it('should keep name and description columns fixed on the left', () => {
      // Arrange
      createComponent();

      // Act
      const options = component.gridOptions();
      const nameColumn = options.columns.find((column: any) => column.dataField === 'name') as any;
      const descriptionColumn = options.columns.find((column: any) => column.dataField === 'description') as any;

      // Assert
      expect(nameColumn).toEqual(
        expect.objectContaining({
          fixed: true,
          fixedPosition: 'left',
        })
      );
      expect(descriptionColumn).toEqual(
        expect.objectContaining({
          fixed: true,
          fixedPosition: 'left',
        })
      );
    });

    it('should make the name column read-only and keep readonly styling class', () => {
      // Arrange
      createComponent();

      // Act
      const options = component.gridOptions();
      const nameColumn = options.columns.find((column: any) => column.dataField === 'name') as any;

      // Assert
      expect(nameColumn).toEqual(
        expect.objectContaining({
          allowEditing: false,
          cssClass: 'column-header readonly-column-header',
        })
      );
    });

    it('should exclude name from multi edit columns', () => {
      // Arrange
      createComponent();

      // Act
      const multiEditColumns = (component as any).multiEditColumns as string[];

      // Assert
      expect(multiEditColumns).not.toContain('name');
    });
  });

  describe('onEditorPreparing', () => {
    it('should configure connection type editor options with dropdown values', async () => {
      // Arrange
      distributionBoardRowOptionsSignal.set({
        'db-1': {
          loading: false,
          options: {
            connectionType: {
              availableOptions: [
                { value: 1, displayValue: 'Single phase', available: true },
                { value: 2, displayValue: 'Three phase', available: true },
              ],
            },
          },
        },
      } as any);
      createComponent();

      const event = {
        dataField: 'connectionType',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            connectionType: 1,
            connectionTypeDisplay: 'Single phase',
          },
        },
        editorOptions: {},
      } as any;

      // Act
      component['onEditorPreparing'](event);
      const options = await event.editorOptions.dataSource.load();
      const currentItem = await event.editorOptions.dataSource.byKey(1);

      // Assert
      expect(event.editorOptions.searchEnabled).toBe(true);
      expect(options).toEqual([
        { value: 1, description: 'Single phase', disabled: false },
        { value: 2, description: 'Three phase', disabled: false },
      ]);
      expect(currentItem).toEqual({ value: 1, description: 'Single phase' });
    });

    it('should cancel editor for unavailable manual diversity cells', () => {
      // Arrange
      createComponent();
      const event = {
        dataField: 'manualDiversityL2',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL2Available: false,
          },
        },
      } as any;

      // Act
      component['onEditorPreparing'](event);

      // Assert
      expect(event.cancel).toBe(true);
    });

    it('should cancel editor for unavailable manual diversity L1 cells', () => {
      // Arrange
      createComponent();
      const event = {
        dataField: 'manualDiversityL1',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL1Available: false,
          },
        },
      } as any;

      // Act
      component['onEditorPreparing'](event);

      // Assert
      expect(event.cancel).toBe(true);
    });

    it('should cancel editor for unavailable manual diversity L3 cells', () => {
      // Arrange
      createComponent();
      const event = {
        dataField: 'manualDiversityL3',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL3Available: false,
          },
        },
      } as any;

      // Act
      component['onEditorPreparing'](event);

      // Assert
      expect(event.cancel).toBe(true);
    });

    it('should allow editor for available manual diversity phase cells', () => {
      // Arrange
      createComponent();
      const l1Event = {
        dataField: 'manualDiversityL1',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL1Available: true,
          },
        },
      } as any;
      const l2Event = {
        dataField: 'manualDiversityL2',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL2Available: true,
          },
        },
      } as any;
      const l3Event = {
        dataField: 'manualDiversityL3',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'db-1',
            manualDiversityL3Available: true,
          },
        },
      } as any;

      // Act
      component['onEditorPreparing'](l1Event);
      component['onEditorPreparing'](l2Event);
      component['onEditorPreparing'](l3Event);

      // Assert
      expect(l1Event.cancel).toBeUndefined();
      expect(l2Event.cancel).toBeUndefined();
      expect(l3Event.cancel).toBeUndefined();
    });
  });

  describe('row option loading', () => {
    it('should request row options when a data row is clicked', () => {
      // Arrange
      jest.useFakeTimers();
      bulkDistributionBoardsSignal.set([createDistributionBoard()] as any);
      createComponent();

      const event = {
        rowType: 'data',
        data: {
          id: 'db-1',
          name: 'DB 1',
          description: 'Main board',
          connectionType: 1,
        },
      } as any;

      // Act
      component['onRowClick'](event);
      jest.runAllTimers();

      // Assert
      expect(bulkEditFacadeMock.getRowBulkDistributionOptionsWithCurrentState).toHaveBeenCalledWith(
        'proj-1',
        'db-1',
        JSON.stringify({ connectionType: 1, noOfWays: null }),
        expect.objectContaining({
          id: 'db-1',
          connectionType: 1,
        })
      );
    });

    it('should request row options when editing starts', () => {
      // Arrange
      jest.useFakeTimers();
      bulkDistributionBoardsSignal.set([createDistributionBoard()] as any);
      createComponent();

      const event = {
        data: {
          id: 'db-1',
          name: 'DB 1',
          description: 'Main board',
          connectionType: 2,
        },
      } as any;

      // Act
      component['onEditingStart'](event);
      jest.runAllTimers();

      // Assert
      expect(bulkEditFacadeMock.getRowBulkDistributionOptionsWithCurrentState).toHaveBeenCalledWith(
        'proj-1',
        'db-1',
        JSON.stringify({ connectionType: 2, noOfWays: null }), // Updated to match component's hash
        expect.objectContaining({
          id: 'db-1',
          connectionType: 2,
        })
      );
    });
  });

  describe('onRowUpdating', () => {
    it('should dispatch batch update for single connectionType edit', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([createDistributionBoard()] as any);
      createComponent();

      const event = {
        key: 'db-1',
        newData: { connectionType: 2 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).not.toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1', connectionType: 1 })],
        { connectionType: 2 }
      );
    });

    it('should propagate connectionType multi edit to selected rows and dispatch one batch update', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({ id: 'db-1', connectionType: 1 }),
        createDistributionBoard({ id: 'db-2', connectionType: 1, name: 'DB 2' }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);

      const event = {
        key: 'db-1',
        newData: { connectionType: 2 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).not.toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [
          expect.objectContaining({ id: 'db-1', connectionType: 1 }),
          expect.objectContaining({ id: 'db-2', connectionType: 1 }),
        ],
        { connectionType: 2 }
      );
    });

    it('should dispatch batch update patch with noOfWays for noOfWays edit', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([createDistributionBoard({ noOfWays: 12 })] as any);
      createComponent();

      const event = {
        key: 'db-1',
        newData: { noOfWays: 24 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).not.toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1', noOfWays: 12 })],
        { noOfWays: 24 }
      );
    });

    it('should propagate noOfWays multi edit to selected rows and dispatch one batch update', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({ id: 'db-1', noOfWays: 8 }),
        createDistributionBoard({ id: 'db-2', noOfWays: 16, name: 'DB 2' }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);

      const event = {
        key: 'db-1',
        newData: { noOfWays: 20 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).not.toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1', noOfWays: 8 }), expect.objectContaining({ id: 'db-2', noOfWays: 16 })],
        { noOfWays: 20 }
      );
    });

    it('should update current row locally and NOT dispatch batch update patch for description edit', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([createDistributionBoard({ description: 'Old Description' })] as any);
      createComponent();
  
      const event = {
        key: 'db-1',
        newData: { description: 'New Description' },
      } as any;
  
      // Act
      component['onRowUpdating'](event);
  
      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenCalledWith('db-1', { description: 'New Description' });
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).not.toHaveBeenCalled();
    });
  
    it('should propagate description multi edit to selected rows locally and NOT dispatch batch update', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({ id: 'db-1', description: 'Desc 1' }),
        createDistributionBoard({ id: 'db-2', description: 'Desc 2', name: 'DB 2' }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);
  
      const event = {
        key: 'db-1',
        newData: { description: 'Updated Description' },
      } as any;
  
      // Act
      component['onRowUpdating'](event);
  
      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(1, 'db-1', {
        description: 'Updated Description',
      });
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(2, 'db-2', {
        description: 'Updated Description',
      });
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).not.toHaveBeenCalled();
    });

    it('should build diversity breakdown patch object when manual diversity is edited', () => {
      // Arrange
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({
          id: 'db-1',
          diversity: {
            diversityBreakdownByPhase: {
              threePhaseOrSinglePhaseA: { manualDiversity: 1.1 },
              singlePhaseB: { manualDiversity: 1.2 },
              singlePhaseC: { manualDiversity: 1.3 },
            },
          },
        }),
      ] as any);
      createComponent();

      const event = {
        key: 'db-1',
        newData: { manualDiversityL2: 1.6 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1' })],
        expect.objectContaining({
          diversityBreakdownByPhase: {
            singlePhaseB: { manualDiversity: 1.6 },
          },
        })
      );
    });

    it('should include all selected boards in batch update even when phase availability differs', () => {
      // Arrange — db-2 has L2 unavailable but the backend decides what to do with the patch
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({
          id: 'db-1',
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: true, validation: null },
            l3: { available: true, validation: null },
          },
        }),
        createDistributionBoard({
          id: 'db-2',
          name: 'DB 2',
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: false, validation: null },
            l3: { available: false, validation: null },
          },
        }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);

      const event = {
        key: 'db-1',
        newData: { manualDiversityL2: 1.7 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert — both boards are updated; backend handles phase availability
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenCalledTimes(2);
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(1, 'db-1', {
        manualDiversityL2: 1.7,
      });
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(2, 'db-2', {
        manualDiversityL2: 1.7,
      });
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1' }), expect.objectContaining({ id: 'db-2' })],
        expect.objectContaining({ diversityBreakdownByPhase: expect.any(Object) })
      );
    });

    it('should include all selected boards when editing L1 even if some boards have L1 unavailable', () => {
      // Arrange — db-2 has L1 unavailable; backend decides what to apply
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({
          id: 'db-1',
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: true, validation: null },
            l3: { available: true, validation: null },
          },
        }),
        createDistributionBoard({
          id: 'db-2',
          name: 'DB 2',
          displayableManualDiversity: {
            l1: { available: false, validation: null },
            l2: { available: true, validation: null },
            l3: { available: true, validation: null },
          },
        }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);

      const event = {
        key: 'db-1',
        newData: { manualDiversityL1: 1.4 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenCalledTimes(2);
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(1, 'db-1', {
        manualDiversityL1: 1.4,
      });
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(2, 'db-2', {
        manualDiversityL1: 1.4,
      });
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1' }), expect.objectContaining({ id: 'db-2' })],
        expect.objectContaining({
          diversityBreakdownByPhase: {
            threePhaseOrSinglePhaseA: { manualDiversity: 1.4 },
          },
        })
      );
    });

    it('should include all selected boards when editing L3 even if some boards have L3 unavailable', () => {
      // Arrange — db-2 has L3 unavailable; backend decides what to apply
      bulkDistributionBoardsSignal.set([
        createDistributionBoard({
          id: 'db-1',
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: true, validation: null },
            l3: { available: true, validation: null },
          },
        }),
        createDistributionBoard({
          id: 'db-2',
          name: 'DB 2',
          displayableManualDiversity: {
            l1: { available: true, validation: null },
            l2: { available: true, validation: null },
            l3: { available: false, validation: null },
          },
        }),
      ] as any);
      createComponent();
      component.selectedRowKeys.set(['db-1', 'db-2']);

      const event = {
        key: 'db-1',
        newData: { manualDiversityL3: 1.9 },
      } as any;

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenCalledTimes(2);
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(1, 'db-1', {
        manualDiversityL3: 1.9,
      });
      expect(bulkEditFacadeMock.updateBulkDistributionBoardRow).toHaveBeenNthCalledWith(2, 'db-2', {
        manualDiversityL3: 1.9,
      });
      expect(bulkEditFacadeMock.batchUpdateDistributionBoards).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'db-1' }), expect.objectContaining({ id: 'db-2' })],
        expect.objectContaining({
          diversityBreakdownByPhase: {
            singlePhaseC: { manualDiversity: 1.9 },
          },
        })
      );
    });
  });

  describe('applyDistributionBoardChanges - race condition and guards', () => {
    it('should not dispatch batchApplyDistributionBoards until batch update completes when there is a pending connection type edit', async () => {
      // Arrange
      const distributionBoardIds = ['db-1', 'db-2'];
      bulkEditFacadeMock.modifiedDistributionBoardIdsSignal.set(distributionBoardIds);
      bulkEditFacadeMock.bulkDistributionBoardsSignal.set([
        createDistributionBoard({ id: distributionBoardIds[0], connectionType: 2 }),
        createDistributionBoard({ id: distributionBoardIds[1], connectionType: 2, name: 'DB 2' }),
      ] as any);
      bulkEditFacadeMock.batchUpdateDistributionBoardsSignal.set(true);

      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);
      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: mockSaveEditData,
        },
      });

      const batchUpdatingDistributionBoards$ = new BehaviorSubject<boolean>(true);
      (component as any).batchUpdatingDistributionBoards$ = batchUpdatingDistributionBoards$.asObservable();

      // Act
      const applyPromise = registeredApplyHandler();
      await Promise.resolve();
      await Promise.resolve();

      // Assert
      expect(bulkEditFacadeMock.batchApplyDistributionBoards).not.toHaveBeenCalled();

      // Act
      batchUpdatingDistributionBoards$.next(false);
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await applyPromise;

      // Assert
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchApplyDistributionBoards).toHaveBeenCalledWith('proj-1', [
        expect.objectContaining({ id: distributionBoardIds[0], connectionType: 2 }),
        expect.objectContaining({ id: distributionBoardIds[1], connectionType: 2 }),
      ]);
    });

    it('should return without applying when validation errors exist', async () => {
      // Arrange
      bulkEditFacadeMock.hasValidationErrorsSignal.set(true);
      createComponent();

      // Act
      await registeredApplyHandler();

      // Assert
      expect(bulkEditFacadeMock.batchApplyDistributionBoards).not.toHaveBeenCalled();
    });

    it('should return without applying when batch update error exists after save', async () => {
      // Arrange
      bulkEditFacadeMock.batchUpdateErrorSignal.set('update failed');
      bulkEditFacadeMock.modifiedDistributionBoardIdsSignal.set(['db-1']);
      bulkEditFacadeMock.bulkDistributionBoardsSignal.set([createDistributionBoard()] as any);
      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: jest.fn().mockResolvedValue(undefined),
        },
      });

      // Act
      await registeredApplyHandler();

      // Assert
      expect(bulkEditFacadeMock.batchApplyDistributionBoards).not.toHaveBeenCalled();
    });

    it('should rethrow when saveEditData fails and should not call apply', async () => {
      // Arrange
      const saveError = new Error('Grid save failed');
      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: jest.fn().mockRejectedValue(saveError),
        },
      });

      // Act & Assert
      await expect(registeredApplyHandler()).rejects.toThrow('Grid save failed');
      expect(bulkEditFacadeMock.batchApplyDistributionBoards).not.toHaveBeenCalled();
    });
  });

  it('should call setValidationErrors when onValidationErrorsChanged is triggered', () => {
    // Arrange
    createComponent();

    // Act
    component.onValidationErrorsChanged(true);

    // Assert
    expect(bulkEditFacadeMock.setValidationErrors).toHaveBeenCalledWith(true);
  });

  it('should not dispatch batchApplyDistributionBoards if there are no modified distribution board IDs', async () => {
    // Arrange
    bulkEditFacadeMock.modifiedDistributionBoardIdsSignal.set([]);
    createComponent();

    (component as any).bulkEditGrid = signal({
      gridInstance: {
        hasEditData: jest.fn().mockReturnValue(false),
      },
    });

    // Act
    await registeredApplyHandler();

    // Assert
    expect(bulkEditFacadeMock.batchApplyDistributionBoards).not.toHaveBeenCalled();
  });

  it('should strip display properties from proposed states before applying', async () => {
    // Arrange
    const board = createDistributionBoard({
      id: 'db-1',
      connectionTypeDisplayName: 'Single Phase',
      diversityModeDisplayName: 'Auto',
      diversityBreakdownByPhaseDisplayName: 'Breakdown',
      demandThresholdDisplayName: 'Threshold',
    });
    bulkEditFacadeMock.modifiedDistributionBoardIdsSignal.set(['db-1']);
    bulkEditFacadeMock.bulkDistributionBoardsSignal.set([board] as any);
    createComponent();

    (component as any).bulkEditGrid = signal({
      gridInstance: {
        hasEditData: jest.fn().mockReturnValue(false),
      },
    });

    // Act
    await registeredApplyHandler();

    // Assert
    expect(bulkEditFacadeMock.batchApplyDistributionBoards).toHaveBeenCalledWith('proj-1', [
      expect.not.objectContaining({
        connectionTypeDisplayName: expect.anything(),
        diversityModeDisplayName: expect.anything(),
        diversityBreakdownByPhaseDisplayName: expect.anything(),
        demandThresholdDisplayName: expect.anything(),
      }),
    ]);
  });
});