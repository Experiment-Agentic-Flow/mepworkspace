import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { BulkEditLoadComponent } from './bulkedit-load.component';
import { BulkEditFacade, BulkEditFilterProviderService, BulkEditExtraInfoProviderService } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';

describe('BulkEditLoadComponent', () => {
  let component: BulkEditLoadComponent;
  let fixture: ComponentFixture<BulkEditLoadComponent>;
  let bulkEditFacadeMock: BulkEditFacade;
  let bulkLoadsSignal: WritableSignal<any[]>;
  let bulkLoadsLoadedSignal: WritableSignal<boolean>;
  let loadRowOptionsSignal: WritableSignal<Record<string, any>>;
  let filterProviderMock: Pick<BulkEditFilterProviderService, 'filter$' | 'requestFilter' | 'shouldWaitForFilter'>;
  let extraInfoProviderMock: Pick<BulkEditExtraInfoProviderService, 'requestExtraInfo'>;
  let mockParamMap: { get: jest.Mock };
  let shouldWaitForFilter: boolean;

  beforeEach(async () => {
    jest.resetAllMocks();

    bulkEditFacadeMock = MockService(BulkEditFacade);
    bulkLoadsSignal = signal<any[]>([]);
    bulkLoadsLoadedSignal = signal(false);
    loadRowOptionsSignal = signal<Record<string, any>>({});
    bulkEditFacadeMock.bulkLoadsSignal = bulkLoadsSignal as BulkEditFacade['bulkLoadsSignal'];
    bulkEditFacadeMock.bulkLoadsLoadedSignal = bulkLoadsLoadedSignal as BulkEditFacade['bulkLoadsLoadedSignal'];
    bulkEditFacadeMock.loadRowOptionsSignal = loadRowOptionsSignal as BulkEditFacade['loadRowOptionsSignal'];
    bulkEditFacadeMock.isWaitingForFilterSignal = signal(false);
    bulkEditFacadeMock.extraColumnsSignal = signal([]);
    bulkEditFacadeMock.extraColumnsValuesSignal = signal({});
    bulkEditFacadeMock.getBulkLoads = jest.fn();
    bulkEditFacadeMock.getRowLoadOptionsWithCurrentState = jest.fn();

    shouldWaitForFilter = false;

    filterProviderMock = {
      filter$: EMPTY,
      requestFilter: jest.fn(),
      get shouldWaitForFilter() {
        return shouldWaitForFilter;
      },
    };

    extraInfoProviderMock = {
      requestExtraInfo: jest.fn(),
    };

    mockParamMap = { get: jest.fn().mockReturnValue('proj-1') };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditLoadComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: BulkEditFilterProviderService, useValue: filterProviderMock },
        { provide: BulkEditExtraInfoProviderService, useValue: extraInfoProviderMock },
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: mockParamMap } } },
        },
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
      socketIsForSpecificEquipmentAvailable: true,
      socketUsedByInstructedOrSkilledPersonAvailable: true,
      socketUsedUnderSupervisionAvailable: true,
      socketNotInDwellingAvailable: true,
      installedInLocationWhichRequiresAfddAvailable: true,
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
      // Arrange
      const expectedWidth = component.gridOptions().columns
        .reduce((sum, col) => sum + ((col.width as number) ?? 100), 0) + 70;

      // Act
      createComponent();

      // Assert
      expect(component.gridOptions().width).toBe(expectedWidth);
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
          isDomesticLighting: true,
          socketUsedByInstructedOrSkilledPerson: true,
          socketNotInDwelling: true,
          connectionTypeDisplay: 'Single phase',
          earthFaultValue: 'auto',
          earthFaultDisplay: 'Auto',
          diversityFactor: 80,
          maxCableSize: 35,
          voltageDropLimitPercentage: 3,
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
        'auto',
        {
          id: 'load-1',
          disconnection: {
            maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Auto,
            disconnectionTime: 0.4,
          },
        }
      );
    });

    it('should request row options when editing starts', () => {
      // Arrange
      jest.useFakeTimers();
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
        'fixed:5',
        {
          id: 'load-1',
          disconnection: {
            maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Fixed,
            disconnectionTime: 5,
          },
        }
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
});
