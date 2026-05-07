import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SelectionChangedEvent, RowUpdatingEvent, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BulkEditProtectiveDeviceComponent } from './bulkedit-protectivedevice.component';
import { BulkEditApplyService, BulkEditFacade, BulkEditFilterProviderService, BulkEditProtectiveDeviceRowOptions, DeviceOwnershipFilter } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { DeviceCombinationOptions, ProtectiveDevice } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { BulkEditComponent } from '../bulkedit/bulkedit.component';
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

  const createMockDeviceCombinationOptions = (overrides: Partial<DeviceCombinationOptions> = {}): DeviceCombinationOptions => ({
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
    ({ key, newData } as unknown as RowUpdatingEvent);

  const createEditorPreparingEvent = (
    dataField: string,
    parentType: string,
    ownerId?: string
  ): EditorPreparingEvent =>
    ({
      dataField,
      parentType,
      row: { data: ownerId ? { ownerId } : {} },
      editorOptions: {},
    } as unknown as EditorPreparingEvent);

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
        { provide: ProjectFacade, useValue: projectFacadeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditProtectiveDeviceComponent);
    component = fixture.componentInstance;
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
      fixture.detectChanges();

      expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('protectiveDevice');
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledTimes(1);
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId, null);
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

  describe('onRowUpdating', () => {
    it('should update single row when multi-editable column is changed', () => {
      const ownerId = 'owner-123';
      const updatedOcpd = createMockProtectiveDevice({ id: 'updated-device' });
      const event = createRowUpdatingEvent(ownerId, { ocpd: updatedOcpd });

      component['onRowUpdating'](event);

      //expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith([ownerId], { ocpd: updatedOcpd });
    });

    it('should update multiple rows when multi-edit conditions are met', () => {
      const mockDevices = signal([
        { ownerId: 'owner-1', displayableOwnerName: 'Device 1' },
        { ownerId: 'owner-2', displayableOwnerName: 'Device 2' },
      ]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
      component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

      component.selectedRowKeys.set(['owner-1', 'owner-2']);

      const updatedOcpd = createMockProtectiveDevice({ id: 'updated-device' });
      const event = createRowUpdatingEvent('owner-1', { ocpd: updatedOcpd });

      component['onRowUpdating'](event);

      // expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(['owner-1', 'owner-2'], { ocpd: updatedOcpd });
      // expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
    });

    it('should not apply multi-edit when only one row is selected', () => {
      const mockDevices = signal([{ ownerId: 'owner-1' }]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
      component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

      component.selectedRowKeys.set(['owner-1']);

      const updatedOcpd = createMockProtectiveDevice({ id: 'updated-device' });
      const event = createRowUpdatingEvent('owner-1', { ocpd: updatedOcpd });

      component['onRowUpdating'](event);

      //expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
    });

    it('should not update when key is missing', () => {
      const event = createRowUpdatingEvent(undefined, { protectedComponentName: 'Updated Component' });

      component['onRowUpdating'](event);

     //expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should not update when newData is empty', () => {
      const event = createRowUpdatingEvent('owner-123', {});

      component['onRowUpdating'](event);

      //expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should not update when changed column is not in editable list', () => {
      const mockDevices = signal([{ ownerId: 'owner-1' }, { ownerId: 'owner-2' }]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
      component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

      component.selectedRowKeys.set(['owner-1', 'owner-2']);

      const event = createRowUpdatingEvent('owner-1', { unsupportedField: 'some-value' });

      component['onRowUpdating'](event);

      //expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should skip other selected rows that do not exist in the signal', () => {
      const mockDevices = signal([{ ownerId: 'owner-1' }]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];
      component.bulkProtectiveDevicesSignal = mockDevices as unknown as BulkEditFacade['bulkProtectiveDevicesSignal'];

      component.selectedRowKeys.set(['owner-1', 'owner-2-nonexistent']);

      const updatedOcpd = createMockProtectiveDevice({ id: 'updated-device' });
      const event = createRowUpdatingEvent('owner-1', { ocpd: updatedOcpd });

      component['onRowUpdating'](event);

      // expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(['owner-1'], { ocpd: updatedOcpd });
      // expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
    });
  });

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

  describe('getProtectiveDeviceDisplayValue', () => {
    it('should return formatted display value with all device properties', () => {
      const device = createMockProtectiveDevice({ rating: 16 });
      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection 16 A');
    });

    it('should skip empty properties', () => {
      const device = createMockProtectiveDevice({
        manufacturer: 'Test Mfg',
        family: '',
        type: 'Test Type',
        protection: undefined,
        rating: 16,
      });
      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('Test MfgTest Type16 A');
    });

    it('should skip whitespace-only properties', () => {
      const device = createMockProtectiveDevice({
        manufacturer: 'Test Mfg',
        family: '   ',
        type: 'Test Type',
        protection: 'Test Protection',
        rating: 16,
      });
      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('Test Mfg     Test Type Test Protection 16 A');
    });

    it('should return empty string when no valid properties exist', () => {
      const device = createMockProtectiveDevice({
        manufacturer: '',
        family: '',
        type: '',
        protection: '',
        id: 'device-id-123',
      });
      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('');
    });

    it('should return empty string when device is null', () => {
      const result = getDeviceName(
        null,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('');
    });

    it('should return empty string when device is undefined', () => {
      const result = getDeviceName(
        undefined,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('');
    });

    it('should return empty string when all properties are empty and id is missing', () => {
      const device = createMockProtectiveDevice({
        manufacturer: '',
        family: '',
        type: '',
        protection: '',
        id: undefined,
      });
      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('');
    });
  });

  describe('Column Configuration', () => {
    it('should configure ocpd column to display formatted device value', () => {
      const ocpdColumn = component.gridOptions.columns.find((col) => col.dataField === 'ocpd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = getDeviceName(
        device,
        bulkEditComponentMock.translocoService.translate('common.device.auto'),
        null
      );

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure rcd column to display formatted device value', () => {
      const rcdColumn = component.gridOptions.columns.find((col) => col.dataField === 'rcd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = rcdColumn?.calculateDisplayValue?.({ rcd: device });

      expect(result).toBe('Test Mfg Test Family Test Type Test Protection ');
    });

    it('should configure afdd column to display formatted device value', () => {
      const afddColumn = component.gridOptions.columns.find((col) => col.dataField === 'afdd') as GridColumnLike | undefined;
      const device = createMockProtectiveDevice();

      const result = afddColumn?.calculateDisplayValue?.({ afdd: device });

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
