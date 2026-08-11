import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditFacade,
  BulkEditFilterProviderService,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { BulkEditLoadComponent } from './bulkedit-load.component';
import * as Helper from '../common/helper';

describe('BulkEditLoadComponent', () => {
  let component: BulkEditLoadComponent;
  let fixture: ComponentFixture<BulkEditLoadComponent>;
  let bulkLoadsSignal: WritableSignal<any[]>;
  let loadRowOptionsSignal: WritableSignal<Record<string, any>>;
  let filterProviderMock: Pick<BulkEditFilterProviderService, 'filter$' | 'requestFilter' | 'shouldWaitForFilter'>;
  let mockParamMap: { get: jest.Mock };
  let shouldWaitForFilter: boolean;
  let registeredApplyHandler: () => Promise<void>;

  // Create facade mock as object literal with writable signals
  const bulkEditFacadeMock = {
    bulkLoadsSignal: signal<any[]>([]),
    bulkLoadsLoadedSignal: signal(false),
    loadRowOptionsSignal: signal<Record<string, any>>({}),
    isWaitingForFilterSignal: signal(false),
    extraColumnsSignal: signal<any[]>([]),
    extraColumnsValuesSignal: signal<Record<string, any>>({}),
    modifiedLoadIdsSignal: signal<string[]>([]),
    batchUpdatingLoadsSignal: signal(false),
    batchApplyingLoadsSignal: signal(false),
    batchUpdateErrorSignal: signal(null),
    hasValidationErrorsSignal: signal(false),
    getBulkLoads: jest.fn(),
    getRowLoadOptionsWithCurrentState: jest.fn(),
    batchApplyLoads: jest.fn(),
    batchUpdateLoads: jest.fn(),
    updateBulkLoadRow: jest.fn(),
    setValidationErrors: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    shouldWaitForFilter = false;

    bulkLoadsSignal = signal<any[]>([]);
    loadRowOptionsSignal = signal<Record<string, any>>({});
    bulkEditFacadeMock.bulkLoadsSignal = bulkLoadsSignal;
    bulkEditFacadeMock.bulkLoadsLoadedSignal = signal(false);
    bulkEditFacadeMock.loadRowOptionsSignal = loadRowOptionsSignal;
    bulkEditFacadeMock.isWaitingForFilterSignal = signal(false);
    bulkEditFacadeMock.extraColumnsSignal = signal<any[]>([]);
    bulkEditFacadeMock.extraColumnsValuesSignal = signal<Record<string, any>>({});
    bulkEditFacadeMock.modifiedLoadIdsSignal = signal<string[]>([]);
    bulkEditFacadeMock.batchUpdatingLoadsSignal = signal(false);
    bulkEditFacadeMock.batchApplyingLoadsSignal = signal(false);
    bulkEditFacadeMock.batchUpdateErrorSignal = signal(null);
    bulkEditFacadeMock.hasValidationErrorsSignal = signal(false);
    bulkEditFacadeMock.setValidationErrors = jest.fn((hasErrors: boolean) => {
      bulkEditFacadeMock.hasValidationErrorsSignal.set(hasErrors);
    });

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
        BulkEditLoadComponent,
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
    fixture = TestBed.createComponent(BulkEditLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  const createDisconnectionOptions = () => ({
    disconnectionTime: {
      availableOptions: [
        { value: 0.4, displayValue: '0.4 s', available: true },
        { value: 5, displayValue: '5 s', available: false },
      ],
    },
  });

  const createBulkLoad = (overrides: Record<string, unknown> = {}) => ({
    id: 'load-1',
    name: 'Load 1',
    description: 'Description 1',
    loadType: {
      id: 'type-1',
      isDomesticLighting: true,
      lengthToFirstFitting: 12,
      socketIsForSpecificEquipment: false,
      socketUsedByInstructedOrSkilledPerson: true,
      socketUsedUnderSupervision: false,
      socketNotInDwelling: true,
      installedInLocationWhichRequiresAfdd: true,
    },
    connectionType: 'single-phase',
    loading: {
      current: 20,
      powerFactor: 0.85,
      thirdHarmonic: 3,
    },
    disconnection: {
      maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Auto,
      disconnectionTime: 0.4,
    },
    diversity: {
      diversityFactor: 80,
      isDuty: true,
    },
    cableSizing: {
      maxCableSize: 35,
    },
    voltageDrop: {
      useGlobalLimit: false,
      limitPercentage: 3,
    },
    displayableLoadType: {
      descriptionDisplayName: 'Socket outlet',
      isDomesticLightingAvailable: true,
      lengthToFirstFittingAvailable: true,
      socketIsForSpecificEquipment: { available: true, socketIsForSpecificEquipmentValue: false },
      socketUsedByInstructedOrSkilledPersonAvailable: true,
      socketUsedUnderSupervision: { available: true, socketUsedUnderSupervisionValue: false },
      socketNotInDwellingAvailable: true,
      installedInLocationWhichRequiresAfddAvailable: true,
      is30mARcdRequired: { available: true, is30mARcdRequiredValue: false },
    },
    connectionTypeDisplayName: 'Single phase',
    earthFaultDisconnectionTimeDisplayName: {
      maxDisconnectionTimeModeDisplayName: 'Auto',
      disconnectionTimeDisplayNameValue: '0.4 s',
    },
    ...overrides,
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should request the load filter when created', () => {
    // Act
    createComponent();

    // Assert
    expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('load');
  });

  describe('ngOnInit', () => {
    it('should dispatch getBulkLoads when projectId is present and waitForFilter is disabled', () => {
      // Arrange
      mockParamMap.get.mockReturnValue('proj-1');

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', undefined);
    });

    it('should not dispatch getBulkLoads on init when waitForFilter is enabled', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).not.toHaveBeenCalled();
    });

    it('should not dispatch getBulkLoads when projectId is absent', () => {
      // Arrange
      mockParamMap.get.mockReturnValue(null);

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).not.toHaveBeenCalled();
    });

    it('should set grid width when initialized', () => {
      // Act
      createComponent();

      // Assert
      expect(component.gridOptions().width).toBeUndefined();
    });
  });

  describe('gridDataSource', () => {
    it('should map load rows for display when bulk loads are available', () => {
      // Arrange
      bulkLoadsSignal.set([createBulkLoad()] as any);
      createComponent();

      // Act
      const result = component.gridDataSource();

      // Assert
      expect(result).toEqual([
        expect.objectContaining({
          id: 'load-1',
          loadTypeDisplayName: 'Socket outlet',
          isDomesticLighting: null,
          socketUsedByInstructedOrSkilledPerson: true,
          socketNotInDwelling: true,
          connectionTypeDisplay: 'Single phase',
          earthFaultValue: 'auto',
          earthFaultDisplay: 'Auto',
          diversityFactor: 80,
          applyGlobalLimit: false,
          maxCableSize: undefined,
          voltageDropLimitPercentage: null,
          installedInLocationWhichRequiresAfdd: true,
        }),
      ]);
    });

    it('should map fixed earth fault display when mode is not auto', () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          disconnection: {
            maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Fixed,
            disconnectionTime: 5,
          },
          earthFaultDisconnectionTimeDisplayName: {
            maxDisconnectionTimeModeDisplayName: 'Auto',
            disconnectionTimeDisplayNameValue: '5 s',
          },
        }),
      ] as any);
      createComponent();

      // Act
      const result = component.gridDataSource();

      // Assert
      expect(result[0]).toEqual(
        expect.objectContaining({
          earthFaultValue: 'fixed:5',
          earthFaultDisplay: '5 s',
        })
      );
    });
  });

  describe('onEditorPreparing', () => {
    it('should configure earth fault editor options when earth fault cell is edited', async () => {
      // Arrange
      loadRowOptionsSignal.set({
        'load-1': {
          loading: false,
          options: { disconnection: createDisconnectionOptions() },
        },
      } as any);
      createComponent();

      const event = {
        dataField: 'earthFaultValue',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'load-1',
            earthFaultValue: 'auto',
            earthFaultDisplay: 'Auto',
          },
        },
        editorOptions: {},
      } as any;

      // Act
      component['onEditorPreparing'](event);
      const options = await event.editorOptions.dataSource.load();
      const currentItem = await event.editorOptions.dataSource.byKey('auto');

      // Assert
      expect(event.editorOptions.searchEnabled).toBe(false);
      expect(options).toEqual([
        { value: 'auto', description: 'bulkedit.common.auto', disabled: false },
        { value: 'fixed:0.4', description: '0.4 s', disabled: false },
        { value: 'fixed:5', description: '5 s', disabled: true },
      ]);
      expect(currentItem).toEqual({ value: 'auto', description: 'Auto' });
    });

    it('should ignore non earth fault columns when preparing editors', () => {
      // Arrange
      createComponent();
      const event = {
        dataField: 'name',
        parentType: 'dataRow',
        row: { data: { id: 'load-1' } },
        editorOptions: {},
      } as any;

      // Act
      component['onEditorPreparing'](event);

      // Assert
      expect(event.editorOptions).toEqual({});
    });

    it('should load earth fault options when they arrive after editor preparation', async () => {
      // Arrange
      createComponent();
      const event = {
        dataField: 'earthFaultValue',
        parentType: 'dataRow',
        row: {
          data: {
            id: 'load-1',
            earthFaultValue: 'auto',
            earthFaultDisplay: 'Auto',
          },
        },
        editorOptions: {},
      } as any;

      // Act
      component['onEditorPreparing'](event);
      const loadPromise = event.editorOptions.dataSource.load();
      loadRowOptionsSignal.set({
        'load-1': {
          loading: false,
          options: { disconnection: createDisconnectionOptions() },
        },
      } as any);

      // Assert
      await expect(loadPromise).resolves.toEqual([
        { value: 'auto', description: 'bulkedit.common.auto', disabled: false },
        { value: 'fixed:0.4', description: '0.4 s', disabled: false },
        { value: 'fixed:5', description: '5 s', disabled: true },
      ]);
    });
  });

  describe('row option loading', () => {
    it('should request row options when a data row is clicked', () => {
      // Arrange
      jest.useFakeTimers();
      bulkLoadsSignal.set([createBulkLoad()] as any);
      createComponent();

      const event = {
        rowType: 'data',
        data: {
          id: 'load-1',
          earthFaultValue: 'auto',
          disconnectionTimeMode: MaxDisconnectionTimeMode.Auto,
          disconnectionTime: 0.4,
        },
      } as any;

      // Act
      component['onRowClick'](event);
      jest.runAllTimers();

      // Assert
      expect(bulkEditFacadeMock.getRowLoadOptionsWithCurrentState).toHaveBeenCalledWith(
        'proj-1',
        'load-1',
        JSON.stringify({
          loadTypeId: null,
          connectionType: null,
          useGlobalVoltageDropLimit: null,
          isDomesticLighting: null,
          socketIsForSpecificEquipment: null,
          socketUsedUnderSupervision: null,
        }),
        expect.objectContaining({
          id: 'load-1',
          disconnection: {
            maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Auto,
            disconnectionTime: 0.4,
          },
        })
      );
    });

    it('should request row options when editing starts', () => {
      // Arrange
      jest.useFakeTimers();
      bulkLoadsSignal.set([createBulkLoad()] as any);
      createComponent();

      const event = {
        data: {
          id: 'load-1',
          earthFaultValue: 'fixed:5',
          disconnectionTimeMode: MaxDisconnectionTimeMode.Fixed,
          disconnectionTime: 5,
        },
      } as any;

      // Act
      component['onEditingStart'](event);
      jest.runAllTimers();

      // Assert
      expect(bulkEditFacadeMock.getRowLoadOptionsWithCurrentState).toHaveBeenCalledWith(
        'proj-1',
        'load-1',
        JSON.stringify({
          loadTypeId: null,
          connectionType: null,
          useGlobalVoltageDropLimit: null,
          isDomesticLighting: null,
          socketIsForSpecificEquipment: null,
          socketUsedUnderSupervision: null,
        }),
        expect.objectContaining({
          id: 'load-1',
          disconnection: {
            maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Fixed,
            disconnectionTime: 5,
          },
        })
      );
    });

    it('should not request row options when a non-data row is clicked', () => {
      // Arrange
      jest.useFakeTimers();
      createComponent();

      const event = {
        rowType: 'header',
        data: { id: 'load-1' },
      } as any;

      // Act
      component['onRowClick'](event);
      jest.runAllTimers();

      // Assert
      expect(bulkEditFacadeMock.getRowLoadOptionsWithCurrentState).not.toHaveBeenCalled();
    });

    it('should dispatch getBulkLoads with included load ids when the filter arrives', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      createComponent();

      // Act
      filterSubject.next({ include: ['load-1', 'load-2'] });

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', ['load-1', 'load-2']);
    });

    it('should dispatch getBulkLoads without load ids when only excluded load ids are provided', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      createComponent();

      // Act
      filterSubject.next({ exclude: ['load-2'] });

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', undefined);
    });

    it('should keep the loaded grid data unchanged when the filter only excludes ids', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      bulkEditFacadeMock.bulkLoadsSignal = signal([
        { id: 'load-1', name: 'Load 1', description: 'Visible load' } as any,
        { id: 'load-2', name: 'Load 2', description: 'Hidden load' } as any,
      ]);
      createComponent();

      // Act
      filterSubject.next({ exclude: ['load-2'] });

      // Assert
      expect(component.gridDataSource()).toEqual([
        expect.objectContaining({ id: 'load-1', name: 'Load 1' }),
        expect.objectContaining({ id: 'load-2', name: 'Load 2' }),
      ]);
    });
  });

  describe('applyLoadChanges - grid repaint on batch apply completion', () => {
    it('should repaint grid when batchApplyingSignal transitions from true to false', async () => {
      // Arrange
      createComponent();
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Simulate batch apply in progress
      bulkEditFacadeMock.batchApplyingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called yet
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Simulate batch apply completion (true → false)
      bulkEditFacadeMock.batchApplyingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint called when transitioning from true to false
      expect(mockRepaint).toHaveBeenCalledTimes(1);
    });
    it('should not repaint grid on other signal transitions', async () => {
      // Arrange
      createComponent();
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Emit false → false (no transition)
      bulkEditFacadeMock.batchApplyingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Emit true → true (no transition)
      bulkEditFacadeMock.batchApplyingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: still not called
      expect(mockRepaint).not.toHaveBeenCalled();
    });
  });
  describe('async design current validation', () => {
    it('should mark recalculated design current as invalid when it exceeds the validation max', async () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 1666666.67,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert
      expect(bulkEditFacadeMock.setValidationErrors).toHaveBeenCalledWith(true);
      expect(mockRepaint).toHaveBeenCalledTimes(1);
      expect((component as any).hasCalculatedDesignCurrentValidationError(component.gridDataSource()[0])).toBe(true);
    });

    it('should clear calculated validation errors after a later recalculation returns to a valid value', async () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 1666666.67,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();

      // Act: first batch update produces an invalid calculated value
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Arrange: next recalculation returns a valid value
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 20,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);

      // Act: second batch update should clear the calculated validation error
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert
      expect(bulkEditFacadeMock.setValidationErrors).toHaveBeenLastCalledWith(false);
      expect((component as any).hasCalculatedDesignCurrentValidationError(component.gridDataSource()[0])).toBe(false);
    });

    it('should preserve grid validation errors when calculated validation clears', async () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 20,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();
      component.onValidationErrorsChanged(true);

      // Act
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert
      expect(bulkEditFacadeMock.setValidationErrors).toHaveBeenLastCalledWith(true);
    });

    it('should not block other row edits with calculated design current validation until the cell is explicitly activated', () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 1666666.67,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();

      const designCurrentColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'designCurrent');
      const validationRule = designCurrentColumn?.validationRules?.[0];
      const row = component.gridDataSource()[0];

      // Act
      const result = validationRule.validationCallback({
        data: row,
        value: row.designCurrent,
        rule: { message: '' },
      });

      // Assert
      expect(result).toBe(true);
    });

    it('should restore design current validation after clicking the invalid calculated design current cell', () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 1666666.67,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();

      component['onCellClick']({
        rowType: 'data',
        column: { dataField: 'designCurrent' },
        data: component.gridDataSource()[0],
      });

      const designCurrentColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'designCurrent');
      const validationRule = designCurrentColumn?.validationRules?.[0];
      const row = component.gridDataSource()[0];
      const rule = { message: '' };

      // Act
      const result = validationRule.validationCallback({
        data: row,
        value: row.designCurrent,
        rule,
      });

      // Assert
      expect(result).toBe(false);
      expect(rule.message).toContain('1000000');
    });

    it('should clear interactive design current validation when true power is selected for recovery editing', () => {
      // Arrange
      bulkLoadsSignal.set([
        createBulkLoad({
          loading: {
            current: 1666666.67,
            powerFactor: 0.6,
            thirdHarmonic: 3,
          },
          displayableLoading: {
            currentValidation: {
              minValue: 0,
              minValueInclusive: true,
              maxValue: 1000000,
              maxValueInclusive: true,
              mustBeInteger: false,
            },
            currentDecimalPlaces: 2,
            currentIsCalculated: true,
            powerFactorValidation: null,
            thirdHarmonicValidation: null,
          },
        }),
      ] as any);
      createComponent();

      component['onCellClick']({
        rowType: 'data',
        column: { dataField: 'designCurrent' },
        data: component.gridDataSource()[0],
      });
      component['onCellClick']({
        rowType: 'data',
        column: { dataField: 'truePower' },
        data: component.gridDataSource()[0],
      });

      const designCurrentColumn = component
        .gridOptions()
        .columns.find((column) => column.dataField === 'designCurrent');
      const validationRule = designCurrentColumn?.validationRules?.[0];
      const row = component.gridDataSource()[0];

      // Act
      const result = validationRule.validationCallback({
        data: row,
        value: row.designCurrent,
        rule: { message: '' },
      });

      // Assert
      expect(result).toBe(true);
    });

    it('should add an invalid class to design current cells when the recalculated value exceeds the validation max', () => {
      // Arrange
      createComponent();
      const event = {
        rowType: 'data',
        data: {
          designCurrent: 1666666.67,
          designCurrentValidation: {
            minValue: 0,
            minValueInclusive: true,
            maxValue: 1000000,
            maxValueInclusive: true,
            mustBeInteger: false,
          },
        },
        column: {
          dataField: 'designCurrent',
        },
        cellElement: {
          classList: {
            add: jest.fn(),
          },
          style: {},
        },
      } as any;

      // Act
      component['onCellPrepared'](event);

      // Assert
      expect(event.cellElement.classList.add).toHaveBeenCalledWith('bulkedit-invalid-cell');
    });
  });
  describe('BulkEditLoadComponent - applyLoadChanges race condition fix', () => {
    it('should not dispatch batchApplyLoads until batchUpdateLoads HTTP completes when there is a pending load type edit on apply', async () => {
      // Arrange
      const loadId = ['load-1', 'load-2'];

      bulkEditFacadeMock.modifiedLoadIdsSignal.set(loadId);
      // I haven't created the loadType for simplicity
      bulkEditFacadeMock.bulkLoadsSignal.set([
        createBulkLoad({ id: loadId[0], name: 'Updated Load Name', description: 'Updated Description' }),
        createBulkLoad({ id: loadId[1], name: 'Updated Load Name', description: 'Updated Description' }),
      ] as any);
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(true);

      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(false),
          saveEditData: mockSaveEditData,
        },
      });

      const batchUpdatingLoads$ = new BehaviorSubject<boolean>(true);
      (component as any).batchUpdating$ = batchUpdatingLoads$.asObservable();

      // Act: trigger the apply handler registered during ngOnInit
      const applyPromise = registeredApplyHandler();

      // Drain microtasks
      await Promise.resolve();
      await Promise.resolve();

      // Assert: batchApplyLoads must NOT be called while HTTP is still in-flight
      expect(bulkEditFacadeMock.batchApplyLoads).not.toHaveBeenCalled();

      // Simulate: batchUpdateLoadsSuccess received → batchUpdating flips to false
      batchUpdatingLoads$.next(false);
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));

      // Wait for the full apply flow to complete
      await applyPromise;

      // Assert: saveEditData was called first, then batchApplyLoads after HTTP completed
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchApplyLoads).toHaveBeenCalledWith('proj-1', [
        expect.objectContaining({ id: loadId[0], name: 'Updated Load Name', description: 'Updated Description' }),
        expect.objectContaining({ id: loadId[1], name: 'Updated Load Name', description: 'Updated Description' }),
      ]);
    });
    it('should rethrow the error and not call batchApplyLoads when saveEditData fails', async () => {
      // Arrange
      const saveError = new Error('Grid save failed');

      bulkEditFacadeMock.modifiedLoadIdsSignal.set(['load-1']);
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      bulkEditFacadeMock.batchUpdateErrorSignal.set(null);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: jest.fn().mockRejectedValue(saveError),
        },
      });

      // Act & Assert
      await expect(registeredApplyHandler()).rejects.toThrow('Grid save failed');
      expect(bulkEditFacadeMock.batchApplyLoads).not.toHaveBeenCalled();
    });
  });
  describe('applyLoadChanges - validation error handling', () => {
    it('should call showToast and not proceed with apply when saveEditData detects validation error', async () => {
      // Arrange
      const mockShowToast = jest.spyOn(Helper, 'showToast').mockImplementation(() => {});
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      bulkEditFacadeMock.modifiedLoadIdsSignal.set(['load-1']);
      bulkEditFacadeMock.bulkLoadsSignal.set([createBulkLoad()] as any);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(true), // After saveEditData — validation error
          saveEditData: mockSaveEditData,
        },
      });

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(mockShowToast).toHaveBeenCalledWith('bulkedit.common.validation.applyCanceledDueToValidationError');
      expect(bulkEditFacadeMock.batchApplyLoads).not.toHaveBeenCalled();
    });

    it('should not call batchApplyLoads when validation fails during apply', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      bulkEditFacadeMock.modifiedLoadIdsSignal.set(['load-1']);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(true), // After saveEditData — validation error
          saveEditData: mockSaveEditData,
        },
      });

      // Act
      await registeredApplyHandler();

      // Assert
      expect(bulkEditFacadeMock.batchApplyLoads).not.toHaveBeenCalled();
    });

    it('should proceed with apply when saveEditData succeeds (hasEditData returns false after save)', async () => {
      // Arrange
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      bulkEditFacadeMock.modifiedLoadIdsSignal.set(['load-1']);
      bulkEditFacadeMock.bulkLoadsSignal.set([createBulkLoad()] as any);
      bulkEditFacadeMock.batchUpdatingLoadsSignal.set(false);
      bulkEditFacadeMock.batchUpdateErrorSignal.set(null);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest
            .fn()
            .mockReturnValueOnce(true) // Before saveEditData
            .mockReturnValueOnce(false), // After saveEditData — success
          saveEditData: mockSaveEditData,
        },
      });

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockSaveEditData).toHaveBeenCalled();
      expect(bulkEditFacadeMock.batchApplyLoads).toHaveBeenCalledWith(
        'proj-1',
        expect.arrayContaining([expect.objectContaining({ id: 'load-1', name: 'Load 1' })])
      );
    });

    it('should handle validation error with no modified loads', async () => {
      // Arrange
      const mockShowToast = jest.spyOn(Helper, 'showToast').mockImplementation(() => {});
      const mockSaveEditData = jest.fn().mockResolvedValue(undefined);

      bulkEditFacadeMock.modifiedLoadIdsSignal.set([]);

      createComponent();

      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValueOnce(true).mockReturnValueOnce(true), // Validation error
          saveEditData: mockSaveEditData,
        },
      });

      // Act
      await registeredApplyHandler();

      // Assert
      expect(mockShowToast).toHaveBeenCalledWith('bulkedit.common.validation.applyCanceledDueToValidationError');
      expect(bulkEditFacadeMock.batchApplyLoads).not.toHaveBeenCalled();
    });
  });

  describe('onRowUpdating - Apply Global Limit', () => {
    it('should dispatch batchUpdateLoads with voltageDrop patch when applyGlobalLimit is set to true', () => {
      // Arrange
      bulkLoadsSignal.set([createBulkLoad()] as any);
      createComponent();

      const event = {
        key: 'load-1',
        newData: { applyGlobalLimit: true },
      };

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.batchUpdateLoads).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'load-1' })],
        { voltageDrop: { useGlobalLimit: true } }
      );
    });

    it('should dispatch batchUpdateLoads with voltageDrop patch when applyGlobalLimit is set to false', () => {
      // Arrange
      bulkLoadsSignal.set([createBulkLoad({ voltageDrop: { useGlobalLimit: true, limitPercentage: 3 } })] as any);
      createComponent();

      const event = {
        key: 'load-1',
        newData: { applyGlobalLimit: false },
      };

      // Act
      component['onRowUpdating'](event);

      // Assert
      expect(bulkEditFacadeMock.batchUpdateLoads).toHaveBeenCalledWith(
        'proj-1',
        [expect.objectContaining({ id: 'load-1' })],
        { voltageDrop: { useGlobalLimit: false } }
      );
    });
  });
});
