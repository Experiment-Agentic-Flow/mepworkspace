import { signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditFacade,
  BulkEditFilterProviderService,
  BulkEditProtectiveDeviceRowOptions,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CellClickEvent,
  CellPreparedEvent,
  ContentReadyEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  RowUpdatingEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';
import {
  BooleanOptions,
  CircuitProtectionDeviceType,
  DeviceCombinationOptions,
  ProtectiveDevice,
  Regulation,
} from '@hcworkspace/electricaldomain/common/data-access';
import {
  LV_AFDD_USE_CASE,
  LV_OCPD_USE_CASE,
  LV_RCD_USE_CASE,
} from 'libs/electricaldomain/common/data-access/src/lib/common.use-cases';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { of } from 'rxjs';
import { BulkEditComponent } from '../bulkedit/bulkedit.component';
import { BulkEditProtectiveDeviceComponent } from './bulkedit-protectivedevice.component';

type MockedBulkEditFacade = Pick<
  BulkEditFacade,
  | 'bulkProtectiveDevicesSignal'
  | 'bulkProtectiveDevicesLoadedSignal'
  | 'isWaitingForFilterSignal'
  | 'extraColumnsSignal'
  | 'extraColumnsValuesSignal'
  | 'protectiveDeviceRowOptionsSignal'
  | 'batchUpdatingProtectiveDevicesSignal'
  | 'batchApplyingProtectiveDevicesSignal'
  | 'modifiedProtectiveDeviceKeysSignal'
  | 'getBulkProtectiveDevices'
  | 'batchUpdateProtectiveDevices'
  | 'batchApplyProtectiveDevices'
  | 'updateBulkProtectiveDeviceRow'
  | 'regulationSignal'
>;

type MockedActivatedRoute = Pick<ActivatedRoute, 'parent' | 'snapshot'>;

type MockedBulkEditFilterProviderService = Pick<
  BulkEditFilterProviderService,
  'requestFilter' | 'filter$' | 'shouldWaitForFilter'
>;

type MockedProjectFacade = Pick<ProjectFacade, never>;

type GridColumnLike = {
  dataField?: string;
  allowEditing?: boolean;
  allowFiltering?: boolean;
  dataType?: string;
  lookup?: {
    dataSource?: Array<{ value: boolean; text: string }>;
    valueExpr?: string;
    displayExpr?: string;
  };
  calculateCellValue?: (rowData: Record<string, unknown>) => unknown;
  calculateDisplayValue?: (rowData: Record<string, unknown>) => string;
  setCellValue?: (newData: Record<string, unknown>, value: unknown, currentRowData: Record<string, unknown>) => void;
};

const createCellClickEvent = (dataField: string | undefined, rowData: Record<string, unknown>): CellClickEvent =>
  ({
    column: dataField != null ? { dataField } : undefined,
    data: rowData,
  }) as unknown as CellClickEvent;

const createContentReadyEvent = (selectRowsMock = jest.fn()): ContentReadyEvent =>
  ({
    component: {
      selectRows: selectRowsMock,
    },
  }) as unknown as ContentReadyEvent;

const mockOcpdDevice = {
  id: '92939344-7e2f-45d1-bd8e-5c86d3c614ab',
  family: 'BS1361 Fuse',
  manufacturer: 'Bill',
  type: 'BRHL',
  protection: 'HRC',
  isAutoRating: true,
  rating: -1,
};

const mockRcdDevice = {
  id: '29bd859b-fffd-4b7e-a7b1-e1eb7de7b989',
  family: 'RCD',
  manufacturer: 'Hager',
  type: 'CCC',
  protection: '10 mA Instantaneous',
  isAutoRating: true,
  rating: -1,
};

const mockAfddDevice = {
  id: '9bcc74c7-d76c-48fd-9ac9-ec814f66c94f',
  family: 'Sentron 5SV6 AFDD',
  manufacturer: 'Siemens',
  type: 'AFDD Add-on for 2MW Devices',
  protection: 'AFD Protection Only',
  isAutoRating: false,
  rating: 16,
};

describe('BulkEditProtectiveDeviceComponent', () => {
  let component: BulkEditProtectiveDeviceComponent;
  let fixture: ComponentFixture<BulkEditProtectiveDeviceComponent>;
  let bulkEditFacadeMock: MockedBulkEditFacade;
  let bulkEditApplyServiceMock: Pick<BulkEditApplyService, 'register' | 'unregister'>;
  let filterProviderMock: MockedBulkEditFilterProviderService;
  let activatedRouteMock: MockedActivatedRoute;
  let projectFacadeMock: MockedProjectFacade & { fetchedProject$?: any };
  let paramMapGetMock: jest.Mock<string | null, [string]>;
  let navigationServiceMock: jest.Mocked<ProtectivedeviceSelectorNavigationService>;
  let routerMock: jest.Mocked<Router>;
  let filterSubject: BehaviorSubject<{ include?: DeviceOwnershipFilter[] } | undefined>;

  const mockProjectId = 'test-project-123';
  const bulkEditComponentMock = {
    translocoService: {
      translate: jest.fn((key: string) => {
        if (key === 'bulkedit.common.blanks') {
          return '(Blanks)';
        }

        return key;
      }),
    },
  } as unknown as BulkEditComponent;

  const createMockProtectiveDevice = (overrides: Partial<ProtectiveDevice> = {}): ProtectiveDevice => ({
    id: 'device-1',
    manufacturer: 'Test Mfg',
    family: 'Test Family',
    type: 'Test Type',
    protection: 'Test Protection',
    protectiveDeviceType: undefined,
    isAutoRating: false,
    rating: 0,
    isExemptFromEarthFaultSelectivityChecks: false,
    ...overrides,
  });

  const createMockDeviceCombinationOptions = (
    overrides: Partial<DeviceCombinationOptions> = {}
  ): DeviceCombinationOptions => ({
    ocpd: {
      hasRcd: true,
      hasAfdd: false,
      isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
    },
    afddOptions: {
      isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
    },
    rcdOptions: {
      isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
    },
    conductor: {
      locationId: 'loc-123',
      ownerId: 'owner-123',
    },
    ...overrides,
  });

  const createRowUpdatingEvent = (key: string | undefined, newData: Record<string, unknown>): RowUpdatingEvent =>
    ({ key, newData }) as unknown as RowUpdatingEvent;

  const createEditorPreparingEvent = (
    dataField: string,
    parentType: string,
    rowDataOrOwnerId?: Record<string, unknown> | string
  ): EditorPreparingEvent =>
    ({
      dataField,
      parentType,
      row: {
        data: typeof rowDataOrOwnerId === 'string' ? { ownerId: rowDataOrOwnerId } : (rowDataOrOwnerId ?? {}),
      },
      editorOptions: {},
    }) as unknown as EditorPreparingEvent;

  const getGridOptions = () => component.gridOptions();

  const createCellPreparedEvent = (dataField: string, rowData?: Record<string, unknown>): CellPreparedEvent =>
    ({
      rowType: 'data',
      column: { dataField },
      data: rowData,
      cellElement: document.createElement('td'),
    }) as unknown as CellPreparedEvent;

  const createEditingStartEvent = (dataField: string, rowData?: Record<string, unknown>): EditingStartEvent =>
    ({
      data: rowData,
      column: { dataField },
      cancel: false,
    }) as unknown as EditingStartEvent;

  const createBooleanOptions = (available: boolean, notAvailableReason = ''): BooleanOptions => ({
    available,
    notAvailableReason,
  });

  const createProtectiveDeviceRowOptionsState = (
    ownerId: string,
    options: DeviceCombinationOptions
  ): Record<string, BulkEditProtectiveDeviceRowOptions> => ({
    [ownerId]: {
      ownerId,
      stateHash: null,
      options,
      loading: false,
      error: null,
    },
  });

  beforeEach(async () => {
    jest.resetAllMocks();
    (bulkEditComponentMock.translocoService.translate as jest.Mock).mockImplementation((key: string) => {
      if (key === 'bulkedit.common.blanks') {
        return '(Blanks)';
      }

      if (key === 'bulkedit.common.yes') {
        return 'Ja';
      }

      if (key === 'bulkedit.common.no') {
        return 'Nee';
      }

      return key;
    });

    paramMapGetMock = jest.fn().mockReturnValue(mockProjectId);
    filterSubject = new BehaviorSubject<{ include?: DeviceOwnershipFilter[] } | undefined>(undefined);

    bulkEditFacadeMock = {
      bulkProtectiveDevicesSignal: signal([]),
      bulkProtectiveDevicesLoadedSignal: signal(false),
      isWaitingForFilterSignal: signal(false),
      extraColumnsSignal: signal([]),
      extraColumnsValuesSignal: signal({}),
      protectiveDeviceRowOptionsSignal: signal<Record<string, BulkEditProtectiveDeviceRowOptions>>({}),
      batchUpdatingProtectiveDevicesSignal: signal(false),
      batchApplyingProtectiveDevicesSignal: signal(false),
      modifiedProtectiveDeviceKeysSignal: signal<string[]>([]),
      getBulkProtectiveDevices: jest.fn(),
      batchUpdateProtectiveDevices: jest.fn(),
      batchApplyProtectiveDevices: jest.fn(),
      updateBulkProtectiveDeviceRow: jest.fn(),
      regulationSignal: signal(null),
    };

    bulkEditApplyServiceMock = {
      register: jest.fn(),
      unregister: jest.fn(),
    };

    filterProviderMock = {
      requestFilter: jest.fn(),
      filter$: filterSubject.asObservable(),
      shouldWaitForFilter: false,
    };

    activatedRouteMock = {
      queryParams: of({
        showOcpd: 'true',
        showRcd: 'true',
        showAfdd: 'true',
      }),
      snapshot: {
        queryParamMap: {
          get: jest.fn().mockReturnValue(null),
        },
      },
      parent: {
        snapshot: {
          paramMap: {
            get: paramMapGetMock,
          },
        },
      },
    } as unknown as MockedActivatedRoute;
    routerMock = {
      navigate: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    navigationServiceMock = {
      bulkEditTargetRows: [],
      deviceType: undefined,
      isReturningWithSelection: jest.fn().mockReturnValue(false),
      isReturningWithCancel: jest.fn().mockReturnValue(false),
      shouldLoadFresh: jest.fn().mockReturnValue(false),
      clearNavigationState: jest.fn(),
      bulkEditSelectedKeys: [],
      deviceCallerPath: '',
      action: undefined,
    } as unknown as jest.Mocked<ProtectivedeviceSelectorNavigationService>;

    projectFacadeMock = {
      fetchedProject$: new BehaviorSubject<any>(null).asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditProtectiveDeviceComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceMock },
        { provide: BulkEditFilterProviderService, useValue: filterProviderMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: BulkEditComponent, useValue: bulkEditComponentMock },
        { provide: ProtectivedeviceSelectorNavigationService, useValue: navigationServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ProtectivedeviceSelectorNavigationService, useValue: navigationServiceMock },
        { provide: ProjectFacade, useValue: projectFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should not set pendingBatchUpdate when not returning with a selection', () => {
      // navigationServiceMock.isReturningWithSelection returns false by default
      expect(component['pendingBatchUpdate']).toBeNull();
    });

    describe.each([
      {
        deviceLabel: 'OCPD',
        deviceType: CircuitProtectionDeviceType.Ocpd,
        hasRcd: true,
        hasAfdd: false,
        expectedPerRowAppliedState: expect.objectContaining({
          ocpd: expect.anything(),
          rcd: null,
          afdd: null,
          hasRcd: true,
          hasAfdd: false,
        }),
      },
      {
        deviceLabel: 'RCD',
        deviceType: CircuitProtectionDeviceType.AddOnRcd,
        hasRcd: null,
        hasAfdd: null,
        expectedPerRowAppliedState: expect.objectContaining({
          ocpd: null,
          rcd: expect.anything(),
          afdd: null,
          hasRcd: null,
          hasAfdd: null,
        }),
      },
      {
        deviceLabel: 'AFDD',
        deviceType: CircuitProtectionDeviceType.AddOnAfdd,
        hasRcd: false,
        hasAfdd: null,
        expectedPerRowAppliedState: expect.objectContaining({
          ocpd: null,
          rcd: null,
          afdd: expect.anything(),
          hasRcd: false,
          hasAfdd: null,
        }),
      },
    ])(
      'when returning with a $deviceLabel selection',
      ({ deviceType, hasRcd, hasAfdd, expectedPerRowAppliedState }) => {
        beforeEach(() => {
          bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([{ ownerId: 'owner1', locationId: 'loc1' }] as any);
          navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
          navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
          navigationServiceMock.deviceType = deviceType;
          navigationServiceMock.hasRcd = hasRcd;
          navigationServiceMock.hasAfdd = hasAfdd;
          navigationServiceMock.deviceDataId = {
            manufacturer: 'Siemens',
            family: '5SY',
            type: 'MCB',
            protection: 'Type B',
          };
          navigationServiceMock.isAutoRating = false;
          navigationServiceMock.rating = 16;
          navigationServiceMock.deviceData = {
            manufacturer: 'Siemens',
            family: '5SY',
            type: 'MCB',
            protection: 'Type B',
          };
          navigationServiceMock.bulkEditSelectedKeys = ['owner1|loc1'];

          fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
          component = fixture.componentInstance;
        });

        it('should set pendingBatchUpdate with the correct device field populated', () => {
          expect(component['pendingBatchUpdate']?.perRowAppliedStates[0]).toEqual(expectedPerRowAppliedState);
        });

        it('should not dispatch batchUpdateProtectiveDevices in the constructor', () => {
          expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).not.toHaveBeenCalled();
        });

        it('should preserve the selected keys in pendingBatchUpdate', () => {
          expect(component['pendingBatchUpdate']?.selectedKeys).toEqual(['owner1|loc1']);
        });
      }
    );

    it('should only include devices matching the target rows in pendingBatchUpdate', () => {
      const matchingDevice = { ownerId: 'owner1', locationId: 'loc1' };
      const unmatchedDevice = { ownerId: 'owner2', locationId: 'loc2' };
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([matchingDevice, unmatchedDevice] as any);
      navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
      navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
      navigationServiceMock.deviceType = CircuitProtectionDeviceType.Ocpd;
      navigationServiceMock.hasRcd = false;
      navigationServiceMock.hasAfdd = false;
      navigationServiceMock.deviceDataId = { manufacturer: '', family: '', type: '', protection: '' };
      navigationServiceMock.isAutoRating = false;
      navigationServiceMock.rating = 0;
      navigationServiceMock.deviceData = null;
      navigationServiceMock.bulkEditSelectedKeys = [];

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component['pendingBatchUpdate']?.devices).toHaveLength(1);
      expect(component['pendingBatchUpdate']?.devices[0]).toBe(matchingDevice);
    });
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize selectedRowKeys signal as empty array', () => {
      expect(component.selectedRowKeys()).toEqual([]);
    });

    it('should have grid options configured correctly', () => {
      expect(getGridOptions().keyExpr).toBe('compositeKey');
      expect(getGridOptions().columns).toHaveLength(6);
      expect(getGridOptions().paging.enabled).toBe(false);
      expect(getGridOptions().editing.mode).toBe('cell');
      expect(getGridOptions().selection.mode).toBe('multiple');
      expect(getGridOptions().width).toBe(undefined);
      expect(getGridOptions().scrolling.showScrollbar).toBe('never');
    });

    it('should have all expected column definitions', () => {
      const dataFields = getGridOptions().columns.map((col) => col.dataField);
      expect(dataFields).toContain('ocpd');
      expect(dataFields).toContain('rcd');
      expect(dataFields).toContain('afdd');
      expect(dataFields).toContain('displayableOwnerName');
      expect(dataFields).toContain('protectedComponentName');
      expect(dataFields).toContain('earthFaultSelectivity');
    });
  });

  describe('initial data loading', () => {
    const createFreshLoadComponent = () => {
      fixture.destroy();
      navigationServiceMock.shouldLoadFresh.mockReturnValue(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;
    };

    it('should not call getBulkProtectiveDevices when projectId is empty', () => {
      paramMapGetMock.mockReturnValue('');
      bulkEditFacadeMock.getBulkProtectiveDevices = jest.fn();

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not call getBulkProtectiveDevices when projectId is null', () => {
      paramMapGetMock.mockReturnValue(null);
      bulkEditFacadeMock.getBulkProtectiveDevices = jest.fn();

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should wait for the ownership filter before loading when filter wait is active', () => {
      const ownershipFilter = [{ ownerId: 'owner-1' }] as DeviceOwnershipFilter[];

      fixture.destroy();
      filterProviderMock.shouldWaitForFilter = true;
      bulkEditFacadeMock.getBulkProtectiveDevices = jest.fn();
      bulkEditFacadeMock.isWaitingForFilterSignal = signal(true);
      navigationServiceMock.shouldLoadFresh.mockReturnValue(true);

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();

      component.isWaitingForFilterSignal = signal(false);
      filterSubject.next({ include: ownershipFilter });

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledTimes(1);
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, ownershipFilter);
    });

    it('should not load data when not loading fresh', () => {
      // shouldLoadFresh returns false by default in beforeEach
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
      expect(filterProviderMock.requestFilter).not.toHaveBeenCalled();
    });

    it('should load devices immediately without requesting a filter when filter wait is not needed', () => {
      // Arrange — shouldWaitForFilter defaults to false
      createFreshLoadComponent();

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, null);
      expect(filterProviderMock.requestFilter).not.toHaveBeenCalled();
    });

    it('should request filter and defer loading when filter wait is active', () => {
      // Arrange
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('pd');
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not load devices when filter$ emits undefined', () => {
      // Arrange
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      // Act — BehaviorSubject already emitted undefined on subscribe; emit again explicitly
      filterSubject.next(undefined);

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should load devices with the filter include array when filter arrives', () => {
      // Arrange
      const ownershipFilter = [{ ownerId: 'owner-1' }] as DeviceOwnershipFilter[];
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      // Act
      filterSubject.next({ include: ownershipFilter });

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, ownershipFilter);
    });

    it('should load devices with null when filter arrives without an include array', () => {
      // Arrange
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      // Act
      filterSubject.next({});

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, null);
    });

    it('should load devices only once when filter$ emits multiple times', () => {
      // Arrange
      const ownershipFilter = [{ ownerId: 'owner-1' }] as DeviceOwnershipFilter[];
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      // Act
      filterSubject.next({ include: ownershipFilter });
      filterSubject.next({ include: ownershipFilter });

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledTimes(1);
    });

    it('should not load devices when component is destroyed before filter arrives', () => {
      // Arrange
      filterProviderMock.shouldWaitForFilter = true;
      createFreshLoadComponent();

      // Act — destroy before filter arrives
      fixture.destroy();
      filterSubject.next({ include: [{ ownerId: 'owner-1' }] as DeviceOwnershipFilter[] });

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });
  });

  describe('grid state', () => {
    it('should lock the grid when protective-device batch update is in progress', () => {
      bulkEditFacadeMock.batchUpdatingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLocked()).toBe(true);
    });

    it('should lock the grid when protective-device batch apply is in progress', () => {
      bulkEditFacadeMock.batchApplyingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLocked()).toBe(true);
    });

    it('should not lock the grid when no protective-device batch operation is running', () => {
      expect(component.gridLocked()).toBe(false);
    });

    it('should return loading translation when protective-device batch update is in progress', () => {
      (bulkEditComponentMock.translocoService.translate as jest.Mock).mockImplementation(
        (key: string) => `translated:${key}`
      );
      bulkEditFacadeMock.batchUpdatingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLoadingMessage()).toBe('translated:bulkedit.window.updatingState');
    });

    it('should return applying translation when protective-device batch apply is in progress', () => {
      (bulkEditComponentMock.translocoService.translate as jest.Mock).mockImplementation(
        (key: string) => `translated:${key}`
      );
      bulkEditFacadeMock.batchApplyingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLoadingMessage()).toBe('translated:bulkedit.window.applyingState');
    });

    it('should return false when no protective-device batch operation is running', () => {
      expect(component.gridLoadingMessage()).toBe(false);
    });

    it('should use the translated blank label in device header filter items', () => {
      const devicesSignal = signal([
        {
          ownerId: 'owner-123',
          locationId: 'location-456',
          ocpd: null,
        },
      ] as DisplayableDeviceCombination[]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = devicesSignal;
      component.bulkProtectiveDevicesSignal = devicesSignal as BulkEditFacade['bulkProtectiveDevicesSignal'];

      expect(component.ocpdHeaderFilterDataSource()).toEqual([{ text: '(Blanks)', value: null }]);
    });
  });

  // describe('onRowUpdating', () => {
  //   it('should update single row when multi-editable column is changed', () => {
  //     const ownerId = 'owner-123';
  //     const event = createRowUpdatingEvent(ownerId, { protectedComponentName: 'Updated Component' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith([ownerId], { protectedComponentName: 'Updated Component' });
  //   });

  //   it('should update multiple rows when multi-edit conditions are met', () => {
  //     const mockDevices = signal([
  //       { ownerId: 'owner-1', displayableOwnerName: 'Device 1' },
  //       { ownerId: 'owner-2', displayableOwnerName: 'Device 2' },
  //     ]);
  //     bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
  //     component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

  //     component.selectedRowKeys.set(['owner-1', 'owner-2']);

  //     const event = createRowUpdatingEvent('owner-1', { protectedComponentName: 'Updated Component' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(['owner-1', 'owner-2'], { protectedComponentName: 'Updated Component' });
  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
  //   });

  //   it('should not apply multi-edit when only one row is selected', () => {
  //     const mockDevices = signal([{ ownerId: 'owner-1' }]);
  //     bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
  //     component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

  //     component.selectedRowKeys.set(['owner-1']);

  //     const event = createRowUpdatingEvent('owner-1', { protectedComponentName: 'Updated Component' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
  //   });

  //   it('should not update when key is missing', () => {
  //     const event = createRowUpdatingEvent(undefined, { protectedComponentName: 'Updated Component' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
  //   });

  //   it('should not update when newData is empty', () => {
  //     const event = createRowUpdatingEvent('owner-123', {});

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
  //   });

  //   it('should not update when changed column is not in editable list', () => {
  //     const mockDevices = signal([{ ownerId: 'owner-1' }, { ownerId: 'owner-2' }]);
  //     bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
  //     component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

  //     component.selectedRowKeys.set(['owner-1', 'owner-2']);

  //     const event = createRowUpdatingEvent('owner-1', { unsupportedField: 'some-value' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
  //   });

  //   it('should skip other selected rows that do not exist in the signal', () => {
  //     const mockDevices = signal([{ ownerId: 'owner-1' }]);
  //     bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
  //     component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

  //     component.selectedRowKeys.set(['owner-1', 'owner-2-nonexistent']);

  //     const event = createRowUpdatingEvent('owner-1', { protectedComponentName: 'Updated Component' });

  //     component['onRowUpdating'](event);

  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(['owner-1'], { protectedComponentName: 'Updated Component' });
  //     expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
  //   });
  // });

  describe('onEditorPreparing', () => {
    it('should disable hasRcd editor when ocpd does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: { hasRcd: undefined, hasAfdd: true },
          })
        )
      );

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should enable hasRcd editor when ocpd supports it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({ ocpd: { hasRcd: true } })
        )
      );

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(false);
    });

    it('should disable hasAfdd editor when ocpd does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: { hasRcd: true, hasAfdd: undefined },
          })
        )
      );

      const event = createEditorPreparingEvent('hasAfdd', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should disable locationId editor when conductor does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            conductor: { locationId: undefined, ownerId: 'owner-123' },
          })
        )
      );

      const event = createEditorPreparingEvent('locationId', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should disable ownerId editor when conductor does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            conductor: { locationId: 'loc-123', ownerId: undefined },
          })
        )
      );

      const event = createEditorPreparingEvent('ownerId', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should disable earth fault selectivity editor when the circuit is not eligible', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: false, notAvailableReason: 'n/a' },
            },
          })
        )
      );

      const event = createEditorPreparingEvent('earthFaultSelectivity', 'dataRow', {
        ownerId: 'owner-123',
        rcd: createMockProtectiveDevice({ id: 'rcd-1' }),
      });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should enable earth fault selectivity editor when the OCPD is an RCBO and its EFS option is available', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );

      const event = createEditorPreparingEvent('earthFaultSelectivity', 'dataRow', {
        ownerId: 'owner-123',
        ocpd: createMockProtectiveDevice({ id: 'ocpd-1', family: 'RCBO' }),
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
        },
        rcd: null,
        hasRcd: true,
      });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(false);
    });

    it('should not customize editor for non-dataRow parent type', () => {
      const event = createEditorPreparingEvent('hasRcd', 'header', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
    });

    it('should not customize editor when ownerId is missing', () => {
      const event = createEditorPreparingEvent('hasRcd', 'dataRow');

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
    });

    it('should not customize editor when protective device options are not found', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({});

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', { ownerId: 'owner-123' });

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
    });
  });

  describe('onCellPrepared', () => {
    it('should add readonly styling to merged earth fault selectivity cells when they are not editable', () => {
      const event = createCellPreparedEvent('earthFaultSelectivity', {
        ocpd: null,
        rcd: null,
      });

      component['onCellPrepared'](event);

      expect((event.cellElement as HTMLElement).classList.contains('readonly-column')).toBe(true);
      expect((event.cellElement as HTMLElement).classList.contains('disabled-cell')).toBe(false);
      expect((event.cellElement as HTMLElement).getAttribute('aria-disabled')).toBe('true');
    });

    it('should preserve existing disabled styling for non-earth fault selectivity cells', () => {
      const event = createCellPreparedEvent('displayableOwnerName', {
        ocpd: null,
        rcd: null,
      });
      (event.cellElement as HTMLElement).classList.add('disabled-cell');
      (event.cellElement as HTMLElement).setAttribute('title', 'existing');
      (event.cellElement as HTMLElement).setAttribute('aria-disabled', 'true');

      component['onCellPrepared'](event);

      expect((event.cellElement as HTMLElement).classList.contains('disabled-cell')).toBe(true);
      expect((event.cellElement as HTMLElement).getAttribute('title')).toBe('existing');
      expect((event.cellElement as HTMLElement).getAttribute('aria-disabled')).toBe('true');
    });

    it('should add readonly styling when RCBO EFS availability is false in store-backed options', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(false, 'n/a'),
            },
          })
        )
      );

      const event = createCellPreparedEvent('earthFaultSelectivity', {
        ownerId: 'owner-123',
        ocpd: { family: 'RCBO' },
        rcd: null,
      });

      component['onCellPrepared'](event);

      expect((event.cellElement as HTMLElement).classList.contains('readonly-column')).toBe(true);
      expect((event.cellElement as HTMLElement).getAttribute('aria-disabled')).toBe('true');
    });

    it('should clear readonly styling from merged earth fault selectivity cells when they are editable', () => {
      const event = createCellPreparedEvent('earthFaultSelectivity', {
        ocpd: { family: 'RCBO' },
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(true, ''),
        },
        rcd: null,
      });
      (event.cellElement as HTMLElement).classList.add('readonly-column');
      (event.cellElement as HTMLElement).setAttribute('aria-disabled', 'true');

      component['onCellPrepared'](event);

      expect((event.cellElement as HTMLElement).classList.contains('readonly-column')).toBe(false);
      expect((event.cellElement as HTMLElement).hasAttribute('aria-disabled')).toBe(false);
    });

    it('should clear stale disabled styling for merged earth fault selectivity cells', () => {
      const event = createCellPreparedEvent('earthFaultSelectivity', {
        ocpd: { family: 'RCBO' },
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(true, ''),
        },
        rcd: null,
      });
      (event.cellElement as HTMLElement).classList.add('disabled-cell');
      (event.cellElement as HTMLElement).setAttribute('title', 'old');
      (event.cellElement as HTMLElement).setAttribute('aria-disabled', 'true');

      component['onCellPrepared'](event);

      expect((event.cellElement as HTMLElement).classList.contains('disabled-cell')).toBe(false);
      expect((event.cellElement as HTMLElement).hasAttribute('title')).toBe(false);
      expect((event.cellElement as HTMLElement).hasAttribute('aria-disabled')).toBe(false);
    });
  });

  describe('onEditingStart', () => {
    it('should allow editing when merged earth fault selectivity is editable', () => {
      const event = createEditingStartEvent('earthFaultSelectivity', {
        ocpd: { family: 'RCBO' },
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(true, ''),
        },
        rcd: null,
      });

      component['onEditingStart'](event);

      expect(event.cancel).toBe(false);
    });
  });

  describe('onSelectionChanged', () => {
    it('should update selectedRowKeys signal with selected row keys', () => {
      const event = { selectedRowKeys: ['owner-1', 'owner-2', 'owner-3'] };

      component['onSelectionChanged'](event);

      expect(component.selectedRowKeys()).toEqual(['owner-1', 'owner-2', 'owner-3']);
    });

    it('should handle empty selectedRowKeys array', () => {
      const event = { selectedRowKeys: [] };

      component['onSelectionChanged'](event);

      expect(component.selectedRowKeys()).toEqual([]);
    });

    it('should handle undefined selectedRowKeys', () => {
      const event = { selectedRowKeys: undefined };

      component['onSelectionChanged'](event);

      expect(component.selectedRowKeys()).toEqual([]);
    });

    it('should replace previous selected rows with new selection', () => {
      component.selectedRowKeys.set(['old-1', 'old-2']);
      const event = { selectedRowKeys: ['new-1'] };

      component['onSelectionChanged'](event);

      expect(component.selectedRowKeys()).toEqual(['new-1']);
    });
  });

  // describe('getProtectiveDeviceDisplayValue', () => {
  //   it('should return formatted display value with all device properties', () => {
  //     const device = createMockProtectiveDevice({ rating: 16 });
  //     const result = component['getProtectiveDeviceDisplayValue'](device);

  //     expect(result).toBe('Test Mfg / Test Family / Test Type / Test Protection');
  //   });

  //   it('should skip empty properties', () => {
  //     const device = createMockProtectiveDevice({
  //       manufacturer: 'Test Mfg',
  //       family: '',
  //       type: 'Test Type',
  //       protection: undefined,
  //       rating: 16,
  //     });
  //     const result = component['getProtectiveDeviceDisplayValue'](device);

  //     expect(result).toBe('Test Mfg / Test Type');
  //   });

  //   it('should skip whitespace-only properties', () => {
  //     const device = createMockProtectiveDevice({
  //       manufacturer: 'Test Mfg',
  //       family: '   ',
  //       type: 'Test Type',
  //       protection: 'Test Protection',
  //       rating: 16,
  //     });
  //     const result = component['getProtectiveDeviceDisplayValue'](device);

  //     expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
  //   });

  //   it('should return device id when no valid properties exist', () => {
  //     const device = createMockProtectiveDevice({
  //       manufacturer: '',
  //       family: '',
  //       type: '',
  //       protection: '',
  //       id: 'device-id-123',
  //     });
  //     const result = component['getProtectiveDeviceDisplayValue'](device);

  //     expect(result).toBe('device-id-123');
  //   });

  //   it('should return empty string when device is null', () => {
  //     const result = component['getProtectiveDeviceDisplayValue'](null);

  //     expect(result).toBe('');
  //   });

  //   it('should return empty string when device is undefined', () => {
  //     const result = component['getProtectiveDeviceDisplayValue'](undefined);

  //     expect(result).toBe('');
  //   });

  //   it('should return empty string when all properties are empty and id is missing', () => {
  //     const device = createMockProtectiveDevice({
  //       manufacturer: '',
  //       family: '',
  //       type: '',
  //       protection: '',
  //       id: undefined,
  //     });
  //     const result = component['getProtectiveDeviceDisplayValue'](device);

  //     expect(result).toBe('');
  //   });
  // });

  describe('Column Configuration', () => {
    it('should set container.title to the device display value in protective device cell template', () => {
      const ocpdColumn = getGridOptions().columns.find((col) => col.dataField === 'ocpd');
      const container = document.createElement('div');

      ocpdColumn?.cellTemplate?.(container, {
        data: {
          ocpd: createMockProtectiveDevice(),
        },
      });

      expect(container.title).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure earth fault selectivity lookup with translated yes and no labels', () => {
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      expect(selectivityColumn?.lookup?.dataSource).toEqual([
        { value: true, text: 'Ja' },
        { value: false, text: 'Nee' },
      ]);
    });

    it('should configure ocpd column to display formatted device value', () => {
      const ocpdColumn = getGridOptions().columns.find((col) => col.dataField === 'ocpd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = ocpdColumn?.calculateDisplayValue?.({ ocpd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure rcd column to display formatted device value', () => {
      const rcdColumn = getGridOptions().columns.find((col) => col.dataField === 'rcd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = rcdColumn?.calculateDisplayValue?.({ rcd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should include the calculated nominal rating in auto-rated device names when available', () => {
      const ocpdColumn = getGridOptions().columns.find((col) => col.dataField === 'ocpd') as GridColumnLike | undefined;

      (bulkEditComponentMock.translocoService.translate as jest.Mock).mockReturnValue('Auto');

      const result = ocpdColumn?.calculateDisplayValue?.({
        ocpd: createMockProtectiveDevice({ isAutoRating: true, rating: 1 }),
        ocpdOptions: { calculatedNominalRating: 125 },
      });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection Auto (125 A)');
    });

    it('should configure afdd column to display formatted device value', () => {
      const afddColumn = getGridOptions().columns.find((col) => col.dataField === 'afdd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = afddColumn?.calculateDisplayValue?.({ afdd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should have correct editing configuration for columns', () => {
      const editableColumns = getGridOptions().columns.filter((col) => col.allowEditing);
      const editableDataFields = editableColumns.map((col) => col.dataField);

      expect(editableDataFields).not.toContain('locationId');
      expect(editableDataFields).not.toContain('ocpd');
      expect(editableDataFields).not.toContain('displayableOwnerName');
    });

    it('should have correct filtering configuration for columns', () => {
      const filterableColumns = getGridOptions().columns.filter((col) => col.allowFiltering);
      const filterableDataFields = filterableColumns.map((col) => col.dataField);

      expect(filterableDataFields).toContain('ocpd');
      expect(filterableDataFields).toContain('rcd');
      expect(filterableDataFields).toContain('afdd');
    });
  });

  describe('Grid Event Handlers', () => {
    it('should call onRowUpdating when row updating event is triggered', () => {
      const spyOnRowUpdating = jest.spyOn(component as any, 'onRowUpdating');
      const event = createRowUpdatingEvent('owner-123', { locationId: 'new-location' });

      getGridOptions().onRowUpdating?.(event);

      expect(spyOnRowUpdating).toHaveBeenCalledWith(event);
    });

    it('should call onEditorPreparing when editor preparing event is triggered', () => {
      const spyOnEditorPreparing = jest.spyOn(component as any, 'onEditorPreparing');
      const event = createEditorPreparingEvent('hasRcd', 'dataRow', { ownerId: 'owner-123' });

      getGridOptions().onEditorPreparing?.(event);

      expect(spyOnEditorPreparing).toHaveBeenCalledWith(event);
    });

    it('should call onCellPrepared when cell prepared event is triggered', () => {
      const spyOnCellPrepared = jest.spyOn(component as any, 'onCellPrepared');
      const event = createCellPreparedEvent('earthFaultSelectivity', {
        ocpd: { family: 'RCBO' },
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(true, ''),
        },
        rcd: null,
      });

      getGridOptions().onCellPrepared?.(event);

      expect(spyOnCellPrepared).toHaveBeenCalledWith(event);
    });

    it('should call onEditingStart when editing start event is triggered', () => {
      const spyOnEditingStart = jest.spyOn(component as any, 'onEditingStart');
      const event = createEditingStartEvent('earthFaultSelectivity', {
        ocpd: { family: 'RCBO' },
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: createBooleanOptions(true, ''),
        },
        rcd: null,
      });

      getGridOptions().onEditingStart?.(event);

      expect(spyOnEditingStart).toHaveBeenCalledWith(event);
    });

    it('should call onSelectionChanged when selection changed event is triggered', () => {
      const spyOnSelectionChanged = jest.spyOn(component as any, 'onSelectionChanged');
      const event = { selectedRowKeys: ['owner-1'] } as SelectionChangedEvent;

      getGridOptions().onSelectionChanged?.(event);

      expect(spyOnSelectionChanged).toHaveBeenCalledWith(event);
    });
  });

  describe('onCellClick', () => {
    // ── Branch 1: Non-device column clicked → no navigation ──

    it('should do nothing when a non-device column is clicked', () => {
      const event = createCellClickEvent('displayableOwnerName', { displayableOwnerName: 'Source-1' });

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should do nothing when column has no dataField', () => {
      const event = createCellClickEvent(undefined, {});

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    // ── Branch 2: Device column clicked but cell value is null → early return ──

    it('should not navigate when OCPD cell is null', () => {
      const event = createCellClickEvent('ocpd', { ocpd: null, compositeKey: 'owner1|loc1' });

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when RCD cell is null', () => {
      const event = createCellClickEvent('rcd', { rcd: null, compositeKey: 'owner1|loc1' });

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when the RCD section is disabled by an integrated OCPD RCD', () => {
      const event = createCellClickEvent('rcd', {
        rcd: mockRcdDevice,
        hasRcd: true,
        compositeKey: 'owner1|loc1',
      });

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate when AFDD cell is null', () => {
      const event = createCellClickEvent('afdd', { afdd: null, compositeKey: 'owner1|loc1' });

      component['onCellClick'](event);

      expect(routerMock.navigate).not.toHaveBeenCalled();
    });

    // ── Branch 3: Single row (not in selection) → target = clicked row only ──

    it('should set single target row when clicked row is not in selection', () => {
      component.selectedRowKeys.set([]);

      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|OUTPUT',
        ownerId: 'owner1',
        locationId: 'OUTPUT',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.bulkEditTargetRows).toEqual([{ ownerId: 'owner1', locationId: 'OUTPUT' }]);
      expect(routerMock.navigate).toHaveBeenCalled();
    });

    it('should set single target row when only one row is selected', () => {
      component.selectedRowKeys.set(['owner1|OUTPUT']);

      const event = createCellClickEvent('rcd', {
        rcd: mockRcdDevice,
        compositeKey: 'owner1|OUTPUT',
        ownerId: 'owner1',
        locationId: 'OUTPUT',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.bulkEditTargetRows).toEqual([{ ownerId: 'owner1', locationId: 'OUTPUT' }]);
    });

    // ── Branch 4: Multi-selection → target = all selected rows ──

    it('should set all selected rows as targets when multiple rows are selected', () => {
      component.selectedRowKeys.set([
        'a6e8f6b8-d629-4f3e-81cb-f706db053aaa|OUTPUT',
        'f39b6f4d-30b4-402c-a916-b3092b5eb22b|OUTPUT_WAY1',
      ]);

      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'a6e8f6b8-d629-4f3e-81cb-f706db053aaa|OUTPUT',
        ownerId: 'a6e8f6b8-d629-4f3e-81cb-f706db053aaa',
        locationId: 'OUTPUT',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.bulkEditTargetRows).toEqual([
        { ownerId: 'a6e8f6b8-d629-4f3e-81cb-f706db053aaa', locationId: 'OUTPUT' },
        { ownerId: 'f39b6f4d-30b4-402c-a916-b3092b5eb22b', locationId: 'OUTPUT_WAY1' },
      ]);
    });

    it('should set single target when clicked row is NOT among multiple selected rows', () => {
      component.selectedRowKeys.set(['other1|loc1', 'other2|loc2']);

      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|OUTPUT',
        ownerId: 'owner1',
        locationId: 'OUTPUT',
      });

      component['onCellClick'](event);

      // Clicked row is not in the selection → single row target
      expect(navigationServiceMock.bulkEditTargetRows).toEqual([{ ownerId: 'owner1', locationId: 'OUTPUT' }]);
    });

    // ── Branch 5: Device type set correctly per column ──

    it('should set deviceType to Ocpd when OCPD column is clicked', () => {
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceType).toBe(CircuitProtectionDeviceType.Ocpd);
    });

    it('should set deviceType to AddOnRcd when RCD column is clicked', () => {
      const event = createCellClickEvent('rcd', {
        rcd: mockRcdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceType).toBe(CircuitProtectionDeviceType.AddOnRcd);
    });

    it('should set deviceType to AddOnAfdd when AFDD column is clicked', () => {
      const event = createCellClickEvent('afdd', {
        afdd: mockAfddDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceType).toBe(CircuitProtectionDeviceType.AddOnAfdd);
    });

    // ── Branch 6: Use case set correctly per column ──

    it('should set LV_OCPD_USE_CASE when OCPD column is clicked', () => {
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceUseCase).toEqual(LV_OCPD_USE_CASE);
    });

    it('should set LV_RCD_USE_CASE when RCD column is clicked', () => {
      const event = createCellClickEvent('rcd', {
        rcd: mockRcdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceUseCase).toEqual(LV_RCD_USE_CASE);
    });

    it('should set LV_AFDD_USE_CASE when AFDD column is clicked', () => {
      const event = createCellClickEvent('afdd', {
        afdd: mockAfddDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.deviceUseCase).toEqual(LV_AFDD_USE_CASE);
    });

    // ── Branch 7: Navigation state preserved ──

    it('should store the clicked device in navigationService', () => {
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.selectedDevice).toBe(mockOcpdDevice);
    });

    it('should preserve selected keys for checkbox restoration after navigation', () => {
      component.selectedRowKeys.set(['owner1|loc1', 'owner2|loc2']);

      const event = createCellClickEvent('rcd', {
        rcd: mockRcdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(navigationServiceMock.bulkEditSelectedKeys).toEqual(['owner1|loc1', 'owner2|loc2']);
    });

    // ── Branch 8: Router navigation ──

    it('should navigate to /pd/selector with regulation query param', () => {
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      component['onCellClick'](event);

      expect(routerMock.navigate).toHaveBeenCalledWith(
        ['/pd/selector'],
        expect.objectContaining({
          queryParams: expect.objectContaining({ reg: expect.anything() }),
          queryParamsHandling: 'merge',
        })
      );
    });

    it('should pass the regulation from the store as the reg query param when navigating', () => {
      // Arrange
      bulkEditFacadeMock.regulationSignal = signal(Regulation.Iec);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      // Act
      component['onCellClick'](event);

      // Assert
      expect(routerMock.navigate).toHaveBeenCalledWith(
        ['/pd/selector'],
        expect.objectContaining({ queryParams: { reg: Regulation.Iec } })
      );
    });

    it('should fall back to DefaultRegulation when the regulation signal is null', () => {
      // Arrange — regulationSignal defaults to signal(null) in facade
      const event = createCellClickEvent('ocpd', {
        ocpd: mockOcpdDevice,
        compositeKey: 'owner1|loc1',
        ownerId: 'owner1',
        locationId: 'loc1',
      });

      // Act
      component['onCellClick'](event);

      // Assert
      expect(routerMock.navigate).toHaveBeenCalledWith(
        ['/pd/selector'],
        expect.objectContaining({ queryParams: { reg: Regulation.Vde2023 } })
      );
    });
  });

  describe('onContentReady', () => {
    // ── Branch 1: pendingBatchUpdate is set (just returned from selector with selection) ──

    describe('when pendingBatchUpdate is set', () => {
      const selectedKeys = ['owner1|loc1', 'owner2|loc2'];
      let selectRowsMock: jest.Mock;

      beforeEach(() => {
        selectRowsMock = jest.fn();
        component['pendingBatchUpdate'] = {
          devices: [{ ownerId: 'owner1', locationId: 'loc1' } as any],
          perRowAppliedStates: [{ ocpd: mockOcpdDevice, rcd: null, afdd: null, hasRcd: false, hasAfdd: false } as any],
          selectedKeys,
        };
      });

      it('should dispatch batchUpdateProtectiveDevices with the pending devices and selected device', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).toHaveBeenCalledWith(
          mockProjectId,
          [expect.objectContaining({ ownerId: 'owner1', locationId: 'loc1' })],
          [expect.objectContaining({ ocpd: mockOcpdDevice, rcd: null, afdd: null })]
        );
      });

      it('should restore the grid selection to the pre-navigation selected keys', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(selectRowsMock).toHaveBeenCalledWith(selectedKeys, false);
        expect(component.selectedRowKeys()).toEqual(selectedKeys);
      });

      it('should clear pendingBatchUpdate so it does not fire again on next render', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(component['pendingBatchUpdate']).toBeNull();
      });

      it('should return early and not check isReturningWithCancel', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(navigationServiceMock.isReturningWithCancel).not.toHaveBeenCalled();
      });
    });

    // ── Branch 2: pendingBatchUpdate is null, user cancelled in the selector ──

    describe('when returning with cancel', () => {
      let selectRowsMock: jest.Mock;

      beforeEach(() => {
        selectRowsMock = jest.fn();
        component['pendingBatchUpdate'] = null;
        navigationServiceMock.isReturningWithCancel.mockReturnValue(true);
        navigationServiceMock.bulkEditSelectedKeys = ['owner1|loc1', 'owner2|loc2'];
      });

      it('should restore the grid selection to the pre-navigation selected keys', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(selectRowsMock).toHaveBeenCalledWith(['owner1|loc1', 'owner2|loc2'], false);
        expect(component.selectedRowKeys()).toEqual(['owner1|loc1', 'owner2|loc2']);
      });

      it('should not dispatch batchUpdateProtectiveDevices', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).not.toHaveBeenCalled();
      });
    });

    // ── Branch 3: pendingBatchUpdate is null, normal grid render (no navigation state) ──

    describe('when no navigation state is active', () => {
      let selectRowsMock: jest.Mock;

      beforeEach(() => {
        selectRowsMock = jest.fn();
        component['pendingBatchUpdate'] = null;
        navigationServiceMock.isReturningWithCancel.mockReturnValue(false);
      });

      it('should not restore grid selection', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(selectRowsMock).not.toHaveBeenCalled();
      });

      it('should not dispatch batchUpdateProtectiveDevices', () => {
        component['onContentReady'](createContentReadyEvent(selectRowsMock));

        expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).not.toHaveBeenCalled();
      });
    });

    // ── Always: clearNavigationState is always called (deferred via Promise.resolve) ──

    it('should always clear navigation state after handling', async () => {
      component['pendingBatchUpdate'] = null;
      navigationServiceMock.isReturningWithCancel.mockReturnValue(false);

      component['onContentReady'](createContentReadyEvent());
      await Promise.resolve(); // flush the microtask

      expect(navigationServiceMock.clearNavigationState).toHaveBeenCalled();
    });
  });

  describe('preserveGridSelection', () => {
    let selectRowsMock: jest.Mock;
    let gridComponent: any;

    beforeEach(() => {
      selectRowsMock = jest.fn();
      gridComponent = { selectRows: selectRowsMock };
    });

    it('should call selectRows and update selectedRowKeys when keys are provided', () => {
      const keys = ['owner1|loc1', 'owner2|loc2'];

      component['preserveGridSelection'](gridComponent, keys);

      expect(selectRowsMock).toHaveBeenCalledWith(keys, false);
      expect(component.selectedRowKeys()).toEqual(keys);
    });

    it('should do nothing when the keys array is empty', () => {
      component['preserveGridSelection'](gridComponent, []);

      expect(selectRowsMock).not.toHaveBeenCalled();
      expect(component.selectedRowKeys()).toEqual([]);
    });
  });

  describe('applyDevicesChanges', () => {
    it('should not batch apply when projectId is empty', async () => {
      paramMapGetMock.mockReturnValue('');
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-1|loc-1']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([{ ownerId: 'owner-1', locationId: 'loc-1' }]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      await component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not batch apply when no protective-device rows were modified', async () => {
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal([]);

      await component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not batch apply when modified keys do not match any device', async () => {
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-9|loc-9']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([{ ownerId: 'owner-1', locationId: 'loc-1' }]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      await component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should batch apply only the modified protective-device rows', async () => {
      const device1 = { ownerId: 'owner-1', locationId: 'loc-1', displayableOwnerName: 'Owner 1' };
      const device2 = { ownerId: 'owner-2', locationId: 'loc-2', displayableOwnerName: 'Owner 2' };
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-1|loc-1']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([device1, device2]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      await component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).toHaveBeenCalledWith(mockProjectId, [device1]);
    });
    it('should skip saveEditData when gridInstance is null', async () => {
      const saveEditDataMock = jest.fn();
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal([]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([]);
      (component as any).bulkEditGrid = signal(null);

      await component['applyDevicesChanges']();

      expect(saveEditDataMock).not.toHaveBeenCalled();
    });

    it('should skip saveEditData when hasEditData returns false', async () => {
      const saveEditDataMock = jest.fn();
      (component as any).bulkEditGrid = signal({
        gridInstance: { hasEditData: jest.fn().mockReturnValue(false) },
      });
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal([]);

      await component['applyDevicesChanges']();

      expect(saveEditDataMock).not.toHaveBeenCalled();
    });

    it('should call saveEditData when hasEditData returns true', async () => {
      const saveEditDataMock = jest.fn().mockResolvedValue(undefined);
      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: saveEditDataMock,
        },
      });
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal([]);

      await component['applyDevicesChanges']();

      expect(saveEditDataMock).toHaveBeenCalled();
    });

    it('should await saveEditData completion before reading store state', async () => {
      // Arrange
      const callOrder: string[] = [];
      const saveEditDataMock = jest.fn().mockImplementation(() => {
        callOrder.push('saveEditData');
        return Promise.resolve();
      });
      (bulkEditFacadeMock.batchApplyProtectiveDevices as jest.Mock).mockImplementation(() => {
        callOrder.push('batchApplyProtectiveDevices');
      });

      const device = { ownerId: 'owner-1', locationId: 'loc-1', displayableOwnerName: 'Owner 1' };
      (component as any).bulkEditGrid = signal({
        gridInstance: {
          hasEditData: jest.fn().mockReturnValue(true),
          saveEditData: saveEditDataMock,
        },
      });
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-1|loc-1']);
      // Component captures bulkProtectiveDevicesSignal at construction — set it directly on the component
      component.bulkProtectiveDevicesSignal = signal([device]) as any;

      // Act
      await component['applyDevicesChanges']();

      // Assert
      expect(callOrder).toEqual(['saveEditData', 'batchApplyProtectiveDevices']);
      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).toHaveBeenCalledWith(mockProjectId, [device]);
    });
  });

  describe('earth fault selectivity', () => {
    it("should update earth fault selectivity for each selected row using that row's own device state", () => {
      const firstRcd = createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: false });
      const secondRcd = createMockProtectiveDevice({ id: 'rcd-2', isExemptFromEarthFaultSelectivityChecks: false });
      const devicesSignal = signal<DisplayableDeviceCombination[]>([
        {
          ownerId: 'owner-123',
          locationId: 'loc-1',
          rcd: firstRcd,
        },
        {
          ownerId: 'owner-456',
          locationId: 'loc-2',
          rcd: secondRcd,
        },
      ]);
      const rowOptionsSignal = signal({
        ...createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        ),
        ...createProtectiveDeviceRowOptionsState(
          'owner-456',
          createMockDeviceCombinationOptions({
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        ),
      });

      bulkEditFacadeMock.bulkProtectiveDevicesSignal = devicesSignal;
      component.bulkProtectiveDevicesSignal = devicesSignal as BulkEditFacade['bulkProtectiveDevicesSignal'];
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = rowOptionsSignal;
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        rowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];
      component.selectedRowKeys.set(['owner-123|loc-1', 'owner-456|loc-2']);
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;
      const newData: Record<string, unknown> = {};

      selectivityColumn?.setCellValue?.(newData, true, {
        ownerId: 'owner-123',
        rcd: firstRcd,
        rcdOptions: {
          isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
        },
      });
      component['onRowUpdating'](createRowUpdatingEvent('owner-123|loc-1', newData));

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenNthCalledWith(
        1,
        [{ ownerId: 'owner-123', locationId: 'loc-1' }],
        {
          rcd: {
            ...firstRcd,
            isExemptFromEarthFaultSelectivityChecks: true,
          },
        }
      );
      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenNthCalledWith(
        2,
        [{ ownerId: 'owner-456', locationId: 'loc-2' }],
        {
          rcd: {
            ...secondRcd,
            isExemptFromEarthFaultSelectivityChecks: true,
          },
        }
      );
    });

    it('should update the nested protective device when earth fault selectivity is changed', () => {
      // Arrange
      const originalRcd = createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: false });
      const devicesSignal = signal<DisplayableDeviceCombination[]>([
        {
          ownerId: 'owner-123',
          locationId: 'loc-1',
          rcd: originalRcd,
        },
      ]);
      const rowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = devicesSignal;
      component.bulkProtectiveDevicesSignal = devicesSignal as BulkEditFacade['bulkProtectiveDevicesSignal'];
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = rowOptionsSignal;
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        rowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;
      const newData: Record<string, unknown> = {};

      // Act
      selectivityColumn?.setCellValue?.(newData, true, {
        ownerId: 'owner-123',
        rcd: originalRcd,
        rcdOptions: {
          isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
        },
      });
      component['onRowUpdating'](createRowUpdatingEvent('owner-123|loc-1', newData));

      // Assert
      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(
        [{ ownerId: 'owner-123', locationId: 'loc-1' }],
        {
          rcd: {
            ...originalRcd,
            isExemptFromEarthFaultSelectivityChecks: true,
          },
        }
      );
    });

    it('should configure merged earth fault selectivity column using the add-on RCD value when it exists', () => {
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: false, notAvailableReason: 'n/a' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        bulkEditFacadeMock.protectiveDeviceRowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];

      expect(selectivityColumn?.dataType).toBeUndefined();
      expect(
        selectivityColumn?.calculateCellValue?.({
          ownerId: 'owner-123',
          ocpd: createMockProtectiveDevice({ isExemptFromEarthFaultSelectivityChecks: false }),
          rcd: createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: true }),
          rcdOptions: {
            isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
          },
        })
      ).toBe(true);
    });

    it('should use the OCPD earth fault selectivity value when the OCPD is an RCBO', () => {
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        bulkEditFacadeMock.protectiveDeviceRowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];

      expect(
        selectivityColumn?.calculateCellValue?.({
          ownerId: 'owner-123',
          ocpd: createMockProtectiveDevice({ family: 'RCBO', isExemptFromEarthFaultSelectivityChecks: true }),
          ocpdOptions: {
            isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
          },
          rcd: null,
          hasRcd: true,
        })
      ).toBe(true);
    });

    it('should show no value when the OCPD is not an RCBO and the RCD option is not available', () => {
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: false, notAvailableReason: 'n/a' },
            },
          })
        )
      );
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        bulkEditFacadeMock.protectiveDeviceRowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];

      expect(
        selectivityColumn?.calculateCellValue?.({
          ownerId: 'owner-123',
          ocpd: createMockProtectiveDevice({ family: 'Fuse', isExemptFromEarthFaultSelectivityChecks: true }),
          rcd: createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: true }),
        })
      ).toBeNull();
    });

    it('should still use the RCD side for earth fault selectivity when an RCD exists and its EFS option is available', async () => {
      fixture.destroy();
      activatedRouteMock = {
        ...activatedRouteMock,
        queryParams: of({
          showOcpd: 'true',
          showRcd: 'false',
          showAfdd: 'true',
        }),
      } as unknown as MockedActivatedRoute;

      await TestBed.resetTestingModule()
        .configureTestingModule({
          imports: [
            BulkEditProtectiveDeviceComponent,
            TranslocoTestingModule.forRoot({
              langs: {},
              translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
            }),
          ],
          providers: [
            { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
            { provide: BulkEditApplyService, useValue: bulkEditApplyServiceMock },
            { provide: BulkEditFilterProviderService, useValue: filterProviderMock },
            { provide: ActivatedRoute, useValue: activatedRouteMock },
            { provide: BulkEditComponent, useValue: bulkEditComponentMock },
            { provide: ProtectivedeviceSelectorNavigationService, useValue: navigationServiceMock },
            { provide: Router, useValue: routerMock },
            { provide: ProtectivedeviceSelectorNavigationService, useValue: navigationServiceMock },
            { provide: ProjectFacade, useValue: projectFacadeMock },
          ],
        })
        .compileComponents();

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        bulkEditFacadeMock.protectiveDeviceRowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];

      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      expect(
        selectivityColumn?.calculateCellValue?.({
          ownerId: 'owner-123',
          ocpd: createMockProtectiveDevice({ isExemptFromEarthFaultSelectivityChecks: false }),
          rcd: createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: true }),
          rcdOptions: {
            isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
          },
        })
      ).toBe(true);
    });

    it('should show no value when an RCD exists but its EFS option is not available and the OCPD is not an RCBO', () => {
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;

      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
            rcdOptions: {
              isExemptFromEarthFaultSelectivityChecks: { available: false, notAvailableReason: 'n/a' },
            },
          })
        )
      );
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        bulkEditFacadeMock.protectiveDeviceRowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];

      expect(
        selectivityColumn?.calculateCellValue?.({
          ownerId: 'owner-123',
          ocpd: createMockProtectiveDevice({ family: 'Fuse', isExemptFromEarthFaultSelectivityChecks: false }),
          rcd: createMockProtectiveDevice({ id: 'rcd-1', isExemptFromEarthFaultSelectivityChecks: true }),
        })
      ).toBeNull();
    });

    it('should update the OCPD when the selected earth fault selectivity source is an RCBO', () => {
      const originalOcpd = createMockProtectiveDevice({
        id: 'ocpd-1',
        family: 'RCBO',
        isExemptFromEarthFaultSelectivityChecks: false,
      });
      const devicesSignal = signal<DisplayableDeviceCombination[]>([
        {
          ownerId: 'owner-123',
          locationId: 'loc-1',
          ocpd: originalOcpd,
          rcd: null,
        },
      ]);
      const rowOptionsSignal = signal(
        createProtectiveDeviceRowOptionsState(
          'owner-123',
          createMockDeviceCombinationOptions({
            ocpd: {
              hasRcd: true,
              hasAfdd: false,
              isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
            },
          })
        )
      );

      bulkEditFacadeMock.bulkProtectiveDevicesSignal = devicesSignal;
      component.bulkProtectiveDevicesSignal = devicesSignal as BulkEditFacade['bulkProtectiveDevicesSignal'];
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = rowOptionsSignal;
      component['bulkEditFacade'].protectiveDeviceRowOptionsSignal =
        rowOptionsSignal as BulkEditFacade['protectiveDeviceRowOptionsSignal'];
      const selectivityColumn = getGridOptions().columns.find((col) => col.dataField === 'earthFaultSelectivity') as
        | GridColumnLike
        | undefined;
      const newData: Record<string, unknown> = {};

      selectivityColumn?.setCellValue?.(newData, true, {
        ownerId: 'owner-123',
        ocpd: originalOcpd,
        ocpdOptions: {
          isExemptFromEarthFaultSelectivityChecks: { available: true, notAvailableReason: '' },
        },
        rcd: null,
      });
      component['onRowUpdating'](createRowUpdatingEvent('owner-123|loc-1', newData));

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(
        [{ ownerId: 'owner-123', locationId: 'loc-1' }],
        {
          ocpd: {
            ...originalOcpd,
            isExemptFromEarthFaultSelectivityChecks: true,
          },
        }
      );
    });
  });

  describe('applyCableChanges - grid repaint on batch apply completion', () => {
    it('should repaint grid when batchApplyingSignal transitions from true to false', async () => {
      // Arrange
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Simulate batch apply in progress
      (bulkEditFacadeMock as any).batchApplyingProtectiveDevicesSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called yet
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Simulate batch apply completion (true → false)
      (bulkEditFacadeMock as any).batchApplyingProtectiveDevicesSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint called when transitioning from true to false
      expect(mockRepaint).toHaveBeenCalledTimes(1);
    });

    it('should not repaint grid on other signal transitions', async () => {
      // Arrange
      const mockRepaint = jest.fn();
      (component as any).bulkEditGrid = signal({
        repaint: mockRepaint,
      });

      // Act: Emit false → false (no transition)
      (bulkEditFacadeMock as any).batchApplyingProtectiveDevicesSignal.set(false);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: repaint not called
      expect(mockRepaint).not.toHaveBeenCalled();

      // Act: Emit true → true (no transition)
      (bulkEditFacadeMock as any).batchApplyingProtectiveDevicesSignal.set(true);
      fixture.detectChanges();
      await Promise.resolve();

      // Assert: still not called
      expect(mockRepaint).not.toHaveBeenCalled();
    });
  });
});
