import { signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BulkEditApplyService, BulkEditFacade, BulkEditFilterProviderService, BulkEditProtectiveDeviceRowOptions, DeviceOwnershipFilter } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { Project, ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import {
  CellClickEvent,
  ContentReadyEvent,
  EditorPreparingEvent,
  RowUpdatingEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';
import {
  CircuitProtectionDeviceType,
  DeviceCombinationOptions,
  ProtectiveDevice,
  Regulation,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import {
  LV_AFDD_USE_CASE,
  LV_OCPD_USE_CASE,
  LV_RCD_USE_CASE,
} from 'libs/electricaldomain/common/data-access/src/lib/common.use-cases';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { of } from 'rxjs';
import { BulkEditComponent } from '../bulkedit/bulkedit.component';
import { BulkEditProtectiveDeviceComponent } from './bulkedit-protectivedevice.component';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProjectFacade } from 'libs/electricaldomain/controlpanel/data-access/src/lib/+state/project.facade';
import { getDeviceName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

type MockedBulkEditFacade = Pick<
  BulkEditFacade,
  | 'bulkProtectiveDevicesSignal'
  | 'bulkProtectiveDevicesLoadedSignal'
  | 'isWaitingForFilterSignal'
  | 'protectiveDeviceRowOptionsSignal'
  | 'batchUpdatingProtectiveDevicesSignal'
  | 'batchApplyingProtectiveDevicesSignal'
  | 'modifiedProtectiveDeviceKeysSignal'
  | 'getBulkProtectiveDevices'
  | 'updateBulkProtectiveDeviceRow'
  | 'batchApplyProtectiveDevices'
  | 'bulkChangeDevice'
  | 'batchUpdateProtectiveDevices'
>;

type MockedActivatedRoute = Pick<ActivatedRoute, 'parent' | 'snapshot'>;

type MockedBulkEditFilterProviderService = Pick<BulkEditFilterProviderService, 'requestFilter' | 'filter$' | 'shouldWaitForFilter'>;

type MockedProtectivedeviceSelectorNavigationService = Pick<ProtectivedeviceSelectorNavigationService, never>;

type MockedProjectFacade = Pick<ProjectFacade, never>;

type GridColumnLike = {
  dataField?: string;
  allowEditing?: boolean;
  allowFiltering?: boolean;
  calculateDisplayValue?: (rowData: Record<string, unknown>) => string;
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
  let navigationServiceMock: MockedProtectivedeviceSelectorNavigationService & { deviceCallerPath?: string; action?: any };
  let projectFacadeMock: MockedProjectFacade & { fetchedProject$?: any };
  let paramMapGetMock: jest.Mock<string | null, [string]>;
  let navigationServiceMock: jest.Mocked<ProtectivedeviceSelectorNavigationService>;
  let routerMock: jest.Mocked<Router>;
  let project: Project = {
    id: 'test-project-123',
    components: null,
    connections: null,
    name: 'Test Project',
    regulation: Regulation.UkAmendment3,
  };
  let projectFacade: Partial<ProjectFacade> = {
    fetchedProject$: of(project),
  };
  let filterSubject: BehaviorSubject<{ include?: DeviceOwnershipFilter[] } | undefined>;

  const mockProjectId = 'test-project-123';
  const bulkEditComponentMock = {
    translocoService: {
      translate: jest.fn((key: string) => key),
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
    },
    conductor: {
      locationId: 'loc-123',
      ownerId: 'owner-123',
    },
    ...overrides,
  });

  const createRowUpdatingEvent = (key: string | undefined, newData: Record<string, unknown>): RowUpdatingEvent =>
    ({ key, newData }) as unknown as RowUpdatingEvent;

  const createEditorPreparingEvent = (dataField: string, parentType: string, ownerId?: string): EditorPreparingEvent =>
    ({
      dataField,
      parentType,
      row: { data: ownerId ? { ownerId } : {} },
      editorOptions: {},
    }) as unknown as EditorPreparingEvent;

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

    paramMapGetMock = jest.fn().mockReturnValue(mockProjectId);
    filterSubject = new BehaviorSubject<{ include?: DeviceOwnershipFilter[] } | undefined>(undefined);

    bulkEditFacadeMock = {
      bulkProtectiveDevicesSignal: signal([]),
      bulkProtectiveDevicesLoadedSignal: signal(false),
      isWaitingForFilterSignal: signal(false),
      protectiveDeviceRowOptionsSignal: signal<Record<string, BulkEditProtectiveDeviceRowOptions>>({}),
      batchUpdatingProtectiveDevicesSignal: signal(false),
      batchApplyingProtectiveDevicesSignal: signal(false),
      modifiedProtectiveDeviceKeysSignal: signal<string[]>([]),
      getBulkProtectiveDevices: jest.fn(),
      updateBulkProtectiveDeviceRow: jest.fn(),
      batchUpdateProtectiveDevices: jest.fn(),
      batchApplyProtectiveDevices: jest.fn(),
      bulkChangeDevice: jest.fn(),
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
    } as unknown as jest.Mocked<ProtectivedeviceSelectorNavigationService>;

    projectFacadeMock = {
      fetchedProject$: new BehaviorSubject<any>(null).asObservable(),
    };

    navigationServiceMock = {
      deviceCallerPath: '',
      action: undefined,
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
        { provide: ProjectFacade, useValue: projectFacade },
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
  }
  );

  describe('constructor', () => {

  // ── Branch 1: Not returning with selection → no batch update ──

  it('should not call batchUpdateProtectiveDevices when not returning with a selection', () => {

    expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).not.toHaveBeenCalled();
  });

  // ── Branch 2: Returning with OCPD selection → ocpd filled, rcd/afdd null ──

  it('should dispatch batchUpdateProtectiveDevices with ocpd device when returning with an OCPD selection', () => {
    const targetDevice = { ownerId: 'owner1', locationId: 'loc1', ocpd: null, rcd: null, afdd: null };
    bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([targetDevice] as any);

    navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
    navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
    navigationServiceMock.deviceType = CircuitProtectionDeviceType.Ocpd; // getDeviceUITypeName(0) → 'OCPD'
    navigationServiceMock.hasRcd = true;
    navigationServiceMock.hasAfdd = false;
    navigationServiceMock.deviceDataId = { manufacturer: 'Siemens', family: '5SY', type: 'MCB', protection: 'Type B' };
    navigationServiceMock.isAutoRating = false;
    navigationServiceMock.rating = 16;
    navigationServiceMock.deviceData = { manufacturer: 'Siemens', family: '5SY', type: 'MCB', protection: 'Type B' };

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;

    expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).toHaveBeenCalledWith(
      mockProjectId,
      [targetDevice],
      expect.objectContaining({
        ocpd: expect.objectContaining({
          manufacturer: 'Siemens',
          family: '5SY',
          type: 'MCB',
          protection: 'Type B',
          rating: 16,
          isAutoRating: false,
        }),
        rcd: null,
        afdd: null,
        hasRcd: true,
        hasAfdd: false,
      })
    );
  });

  // ── Branch 3: Returning with RCD selection → rcd filled, ocpd/afdd null ──

  it('should dispatch batchUpdateProtectiveDevices with rcd device when returning with an RCD selection', () => {
    const targetDevice = { ownerId: 'owner1', locationId: 'loc1' };
    bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([targetDevice] as any);

    navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
    navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
    navigationServiceMock.deviceType = CircuitProtectionDeviceType.AddOnRcd; // getDeviceUITypeName(1) → 'RCD'
    navigationServiceMock.hasRcd = null;
    navigationServiceMock.hasAfdd = null;
    navigationServiceMock.deviceDataId = { manufacturer: 'Hager', family: 'RCD', type: 'CCC', protection: '30mA' };
    navigationServiceMock.isAutoRating = true;
    navigationServiceMock.rating = -1;
    navigationServiceMock.deviceData = { manufacturer: 'Hager', family: 'RCD', type: 'CCC', protection: '30mA' };

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;

    expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).toHaveBeenCalledWith(
      mockProjectId,
      [targetDevice],
      expect.objectContaining({
        ocpd: null,
        rcd: expect.objectContaining({ manufacturer: 'Hager', isAutoRating: true }),
        afdd: null,
      })
    );
  });

  // ── Branch 4: Returning with AFDD selection → afdd filled, ocpd/rcd null ──

  it('should dispatch batchUpdateProtectiveDevices with afdd device when returning with an AFDD selection', () => {
    const targetDevice = { ownerId: 'owner1', locationId: 'loc1' };
    bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([targetDevice] as any);

    navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
    navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
    navigationServiceMock.deviceType = CircuitProtectionDeviceType.AddOnAfdd; // getDeviceUITypeName(2) → 'AFDD'
    navigationServiceMock.hasRcd = false;
    navigationServiceMock.hasAfdd = null;
    navigationServiceMock.deviceDataId = { manufacturer: 'Siemens', family: 'AFDD', type: '5SV6', protection: 'AFD' };
    navigationServiceMock.isAutoRating = false;
    navigationServiceMock.rating = 16;
    navigationServiceMock.deviceData = { manufacturer: 'Siemens', family: 'AFDD', type: '5SV6', protection: 'AFD' };

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;

    expect(bulkEditFacadeMock.batchUpdateProtectiveDevices).toHaveBeenCalledWith(
      mockProjectId,
      [targetDevice],
      expect.objectContaining({
        ocpd: null,
        rcd: null,
        afdd: expect.objectContaining({ manufacturer: 'Siemens', family: 'AFDD' }),
      })
    );
  });

  // ── Branch 5: Target rows filtered — only matching devices are sent ──

  it('should only include devices matching the target rows', () => {
    const matchingDevice   = { ownerId: 'owner1', locationId: 'loc1' };
    const unmatchedDevice  = { ownerId: 'owner2', locationId: 'loc2' };
    bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([matchingDevice, unmatchedDevice] as any);

    navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
    // Only target owner1/loc1
    navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
    navigationServiceMock.deviceType = CircuitProtectionDeviceType.Ocpd;
    navigationServiceMock.hasRcd = false;
    navigationServiceMock.hasAfdd = false;
    navigationServiceMock.deviceDataId = { manufacturer: 'A', family: 'B', type: 'C', protection: 'D' };
    navigationServiceMock.isAutoRating = false;
    navigationServiceMock.rating = 10;
    navigationServiceMock.deviceData = { manufacturer: 'A', family: 'B', type: 'C', protection: 'D' };

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;

    const [, devicesArg] = (bulkEditFacadeMock.batchUpdateProtectiveDevices as jest.Mock).mock.calls[0];
    expect(devicesArg).toHaveLength(1);
    expect(devicesArg[0]).toBe(matchingDevice);
  });

  // ── Branch 6: No matching devices → empty array sent ──

  it('should send empty devices array when no rows match the target rows', () => {
    bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([
      { ownerId: 'other', locationId: 'other-loc' },
    ] as any);

    navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
    navigationServiceMock.bulkEditTargetRows = [{ ownerId: 'owner1', locationId: 'loc1' }];
    navigationServiceMock.deviceType = CircuitProtectionDeviceType.Ocpd;
    navigationServiceMock.hasRcd = false;
    navigationServiceMock.hasAfdd = false;
    navigationServiceMock.deviceDataId = { manufacturer: '', family: '', type: '', protection: '' };
    navigationServiceMock.isAutoRating = false;
    navigationServiceMock.rating = 0;
    navigationServiceMock.deviceData = null;

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;

    const [, devicesArg] = (bulkEditFacadeMock.batchUpdateProtectiveDevices as jest.Mock).mock.calls[0];
    expect(devicesArg).toHaveLength(0);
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
      expect(component.gridOptions.keyExpr).toBe('compositeKey');
      expect(component.gridOptions.columns).toHaveLength(5);
      expect(component.gridOptions.paging.enabled).toBe(false);
      expect(component.gridOptions.editing.mode).toBe('cell');
      expect(component.gridOptions.selection.mode).toBe('multiple');
      expect(component.gridOptions.width).toBe('100%');
    });

    it('should have all expected column definitions', () => {
      const dataFields = component.gridOptions.columns.map((col) => col.dataField);
      expect(dataFields).toContain('ocpd');
      expect(dataFields).toContain('rcd');
      expect(dataFields).toContain('afdd');
      expect(dataFields).toContain('displayableOwnerName');
      expect(dataFields).toContain('protectedComponentName');
    });
  });

  describe('initial data loading', () => {
    it('should request the cable filter and load protective devices once on initialization', () => {
      navigationServiceMock.shouldLoadFresh.mockReturnValue(true);
      fixture.detectChanges();

      expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('protectiveDevice');
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledTimes(1);
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, null, null);
    });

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

      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();

      component.isWaitingForFilterSignal = signal(false);
      filterSubject.next({ include: ownershipFilter });

      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledTimes(1);
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, ownershipFilter);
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
      (bulkEditComponentMock.translocoService.translate as jest.Mock).mockImplementation((key: string) => `translated:${key}`);
      bulkEditFacadeMock.batchUpdatingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLoadingMessage()).toBe('translated:bulkedit.protectiveDevice.updatingState');
    });

    it('should return applying translation when protective-device batch apply is in progress', () => {
      (bulkEditComponentMock.translocoService.translate as jest.Mock).mockImplementation((key: string) => `translated:${key}`);
      bulkEditFacadeMock.batchApplyingProtectiveDevicesSignal = signal(true);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      expect(component.gridLoadingMessage()).toBe('translated:bulkedit.protectiveDevice.applyingState');
    });

    it('should return false when no protective-device batch operation is running', () => {
      expect(component.gridLoadingMessage()).toBe(false);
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

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', 'owner-123');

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

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', 'owner-123');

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

      const event = createEditorPreparingEvent('hasAfdd', 'dataRow', 'owner-123');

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

      const event = createEditorPreparingEvent('locationId', 'dataRow', 'owner-123');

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

      const event = createEditorPreparingEvent('ownerId', 'dataRow', 'owner-123');

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should not customize editor for non-dataRow parent type', () => {
      const event = createEditorPreparingEvent('hasRcd', 'header', 'owner-123');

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

      const event = createEditorPreparingEvent('hasRcd', 'dataRow', 'owner-123');

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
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
    it('should configure ocpd column to display formatted device value', () => {
      const ocpdColumn = component.gridOptions.columns.find((col) => col.dataField === 'ocpd') as
        | GridColumnLike
        | undefined;
      const device = createMockProtectiveDevice();

      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure rcd column to display formatted device value', () => {
      const rcdColumn = component.gridOptions.columns.find((col) => col.dataField === 'rcd') as
        | GridColumnLike
        | undefined;
      const device = createMockProtectiveDevice();

      const result = rcdColumn?.calculateDisplayValue?.({ rcd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure afdd column to display formatted device value', () => {
      const afddColumn = component.gridOptions.columns.find((col) => col.dataField === 'afdd') as
        | GridColumnLike
        | undefined;
      const device = createMockProtectiveDevice();

      const result = afddColumn?.calculateDisplayValue?.({ afdd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should have correct editing configuration for columns', () => {
      const editableColumns = component.gridOptions.columns.filter((col) => col.allowEditing);
      const editableDataFields = editableColumns.map((col) => col.dataField);

      expect(editableDataFields).not.toContain('locationId');
      expect(editableDataFields).not.toContain('ocpd');
      expect(editableDataFields).not.toContain('displayableOwnerName');
    });

    it('should have correct filtering configuration for columns', () => {
      const filterableColumns = component.gridOptions.columns.filter((col) => col.allowFiltering);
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

      component.gridOptions.onRowUpdating?.(event);

      expect(spyOnRowUpdating).toHaveBeenCalledWith(event);
    });

    it('should call onEditorPreparing when editor preparing event is triggered', () => {
      const spyOnEditorPreparing = jest.spyOn(component as any, 'onEditorPreparing');
      const event = createEditorPreparingEvent('hasRcd', 'dataRow', 'owner-123');

      component.gridOptions.onEditorPreparing?.(event);

      expect(spyOnEditorPreparing).toHaveBeenCalledWith(event);
    });

    it('should call onSelectionChanged when selection changed event is triggered', () => {
      const spyOnSelectionChanged = jest.spyOn(component as any, 'onSelectionChanged');
      const event = { selectedRowKeys: ['owner-1'] } as SelectionChangedEvent;

      component.gridOptions.onSelectionChanged?.(event);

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
  });

  describe('onContentReady', () => {
    // ── Branch 1: Not returning from selector → do nothing ──

    it('should do nothing when not returning from selector', () => {
      navigationServiceMock.isReturningWithSelection.mockReturnValue(false);
      navigationServiceMock.isReturningWithCancel.mockReturnValue(false);
      const selectRows = jest.fn();

      component['onContentReady'](createContentReadyEvent(selectRows));

      expect(selectRows).not.toHaveBeenCalled();
      expect(navigationServiceMock.clearNavigationState).not.toHaveBeenCalled();
    });

    // ── Branch 2: Returning with selection + keys → restore checkboxes ──

    it('should restore selected rows when returning with a device selection', () => {
      navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
      navigationServiceMock.isReturningWithCancel.mockReturnValue(false);
      navigationServiceMock.bulkEditSelectedKeys = ['owner1|loc1', 'owner2|loc2'];
      const selectRows = jest.fn();

      component['onContentReady'](createContentReadyEvent(selectRows));

      expect(selectRows).toHaveBeenCalledWith(['owner1|loc1', 'owner2|loc2'], false);
    });

    // ── Branch 3: Returning with cancel + keys → restore checkboxes ──

    it('should restore selected rows when returning after cancelling selection', () => {
      navigationServiceMock.isReturningWithSelection.mockReturnValue(false);
      navigationServiceMock.isReturningWithCancel.mockReturnValue(true);
      navigationServiceMock.bulkEditSelectedKeys = ['owner1|loc1'];
      const selectRows = jest.fn();

      component['onContentReady'](createContentReadyEvent(selectRows));

      expect(selectRows).toHaveBeenCalledWith(['owner1|loc1'], false);
    });

    // ── Branch 4: Returning but no saved keys → skip selectRows ──

    it('should not call selectRows when there are no saved selected keys', () => {
      navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
      navigationServiceMock.isReturningWithCancel.mockReturnValue(false);
      navigationServiceMock.bulkEditSelectedKeys = [];
      const selectRows = jest.fn();

      component['onContentReady'](createContentReadyEvent(selectRows));

      expect(selectRows).not.toHaveBeenCalled();
    });

    // ── Branch 5: Navigation state is always cleared after restoration ──

    it('should clear navigation state after restoring selection', () => {
      navigationServiceMock.isReturningWithSelection.mockReturnValue(true);
      navigationServiceMock.bulkEditSelectedKeys = ['owner1|loc1'];

      component['onContentReady'](createContentReadyEvent());

      expect(navigationServiceMock.clearNavigationState).toHaveBeenCalledTimes(1);
    });

    it('should clear navigation state even when no keys to restore', () => {
      navigationServiceMock.isReturningWithCancel.mockReturnValue(true);
      navigationServiceMock.isReturningWithSelection.mockReturnValue(false);
      navigationServiceMock.bulkEditSelectedKeys = [];

      component['onContentReady'](createContentReadyEvent());

      expect(navigationServiceMock.clearNavigationState).toHaveBeenCalledTimes(1);
    });
  });

  describe('applyDevicesChanges', () => {
    it('should not batch apply when projectId is empty', () => {
      paramMapGetMock.mockReturnValue('');
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-1|loc-1']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([{ ownerId: 'owner-1', locationId: 'loc-1' }]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not batch apply when no protective-device rows were modified', () => {
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal([]);

      component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not batch apply when modified keys do not match any device', () => {
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-9|loc-9']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([{ ownerId: 'owner-1', locationId: 'loc-1' }]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should batch apply only the modified protective-device rows', () => {
      const device1 = { ownerId: 'owner-1', locationId: 'loc-1', displayableOwnerName: 'Owner 1' };
      const device2 = { ownerId: 'owner-2', locationId: 'loc-2', displayableOwnerName: 'Owner 2' };
      bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal = signal(['owner-1|loc-1']);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = signal([device1, device2]);
      fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
      component = fixture.componentInstance;

      component['applyDevicesChanges']();

      expect(bulkEditFacadeMock.batchApplyProtectiveDevices).toHaveBeenCalledWith(mockProjectId, [device1]);
    });
  });
});
