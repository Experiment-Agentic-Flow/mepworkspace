import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { signal } from '@angular/core';
import { SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BulkEditProtectiveDeviceComponent } from './bulkedit-protectivedevice.component';
import { BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { RowUpdatingEvent, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { DeviceCombinationOptions, ProtectiveDevice } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

describe('BulkEditProtectiveDeviceComponent', () => {
  let component: BulkEditProtectiveDeviceComponent;
  let fixture: ComponentFixture<BulkEditProtectiveDeviceComponent>;
  let bulkEditFacadeMock: any;
  let activatedRouteMock: any;

  const mockProjectId = 'test-project-123';

  const createMockProtectiveDevice = (overrides = {}): ProtectiveDevice => ({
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

  const createMockDeviceCombinationOptions = (overrides = {}): DeviceCombinationOptions => ({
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

  beforeEach(async () => {
    bulkEditFacadeMock = {
      bulkProtectiveDevicesSignal: signal([]),
      bulkProtectiveDevicesLoadedSignal: signal(false),
      protectiveDeviceRowOptionsSignal: signal({}),
      getBulkProtectiveDevices: jest.fn(),
      updateBulkProtectiveDeviceRow: jest.fn(),
    } as any;

    activatedRouteMock = {
      parent: {
        snapshot: {
          paramMap: {
            get: jest.fn().mockReturnValue(mockProjectId),
          },
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditProtectiveDeviceComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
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
      expect(component.gridOptions.keyExpr).toBe('ownerId');
      expect(component.gridOptions.columns).toHaveLength(10);
      expect(component.gridOptions.paging.enabled).toBe(false);
      expect(component.gridOptions.editing.mode).toBe('cell');
      expect(component.gridOptions.selection.mode).toBe('multiple');
      expect(component.gridOptions.width).toBe('100%');
    });

    it('should have all expected column definitions', () => {
      const dataFields = component.gridOptions.columns.map((col: any) => col.dataField);
      expect(dataFields).toContain('ocpd');
      expect(dataFields).toContain('rcd');
      expect(dataFields).toContain('afdd');
      expect(dataFields).toContain('ownerId');
      expect(dataFields).toContain('displayableOwnerName');
      expect(dataFields).toContain('locationId');
      expect(dataFields).toContain('protectedComponentId');
      expect(dataFields).toContain('protectedComponentName');
      expect(dataFields).toContain('hasRcd');
      expect(dataFields).toContain('hasAfdd');
    });
  });

  describe('ngOnInit', () => {
    it('should load bulk protective devices when projectId is available', () => {
      component.ngOnInit();
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).toHaveBeenCalledWith(mockProjectId);
    });

    it('should not call getBulkProtectiveDevices when projectId is empty', () => {
      activatedRouteMock.parent.snapshot.paramMap.get.mockReturnValue('');
      component.ngOnInit();
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });

    it('should not call getBulkProtectiveDevices when projectId is null', () => {
      activatedRouteMock.parent.snapshot.paramMap.get.mockReturnValue(null);
      component.ngOnInit();
      expect(bulkEditFacadeMock.getBulkProtectiveDevices).not.toHaveBeenCalled();
    });
  });

  describe('onRowUpdating', () => {
    it('should update single row when multi-editable column is changed', () => {
      const ownerId = 'owner-123';
      const event = {
        key: ownerId,
        newData: { locationId: 'new-location' },
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith(ownerId, { locationId: 'new-location' });
    });

    it('should update multiple rows when multi-edit conditions are met', () => {
      const mockDevices = signal([
        { ownerId: 'owner-1', displayableOwnerName: 'Device 1' } as any,
        { ownerId: 'owner-2', displayableOwnerName: 'Device 2' } as any,
      ]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices;
      component.bulkProtectiveDevicesSignal = mockDevices;

      component.selectedRowKeys.set(['owner-1', 'owner-2']);

      const event = {
        key: 'owner-1',
        newData: { locationId: 'new-location' },
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith('owner-1', { locationId: 'new-location' });
      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith('owner-2', { locationId: 'new-location' });
    });

    it('should not apply multi-edit when only one row is selected', () => {
      const mockDevices = signal([{ ownerId: 'owner-1' } as any]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices;
      component.bulkProtectiveDevicesSignal = mockDevices;

      component.selectedRowKeys.set(['owner-1']);

      const event = {
        key: 'owner-1',
        newData: { locationId: 'new-location' },
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
    });

    it('should not update when key is missing', () => {
      const event = {
        key: undefined,
        newData: { locationId: 'new-location' },
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should not update when newData is empty', () => {
      const event = {
        key: 'owner-123',
        newData: {},
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should not apply multi-edit when changed column is not in multi-editable list', () => {
      const mockDevices = signal([
        { ownerId: 'owner-1' } as any,
        { ownerId: 'owner-2' } as any,
      ]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices;
      component.bulkProtectiveDevicesSignal = mockDevices;

      component.selectedRowKeys.set(['owner-1', 'owner-2']);

      const event = {
        key: 'owner-1',
        newData: { ocpd: 'some-value' }, // not in multi-edit columns
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).not.toHaveBeenCalled();
    });

    it('should skip other selected rows that do not exist in the signal', () => {
      const mockDevices = signal([{ ownerId: 'owner-1' } as any]);
      bulkEditFacadeMock.bulkProtectiveDevicesSignal = mockDevices;
      component.bulkProtectiveDevicesSignal = mockDevices;

      component.selectedRowKeys.set(['owner-1', 'owner-2-nonexistent']);

      const event = {
        key: 'owner-1',
        newData: { locationId: 'new-location' },
      } as any as RowUpdatingEvent;

      component['onRowUpdating'](event);

      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledWith('owner-1', { locationId: 'new-location' });
      expect(bulkEditFacadeMock.updateBulkProtectiveDeviceRow).toHaveBeenCalledTimes(1);
    });
  });

  describe('onEditorPreparing', () => {
    it('should disable hasRcd editor when ocpd does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({
        'owner-123': {
          options: createMockDeviceCombinationOptions({
            ocpd: { hasRcd: undefined, hasAfdd: true },
          }),
        },
      });

      const event = {
        dataField: 'hasRcd',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should enable hasRcd editor when ocpd supports it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({
        'owner-123': {
          options: createMockDeviceCombinationOptions({ ocpd: { hasRcd: true } }),
        },
      });

      const event = {
        dataField: 'hasRcd',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(false);
    });

    it('should disable hasAfdd editor when ocpd does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({
        'owner-123': {
          options: createMockDeviceCombinationOptions({
            ocpd: { hasRcd: true, hasAfdd: undefined },
          }),
        },
      });

      const event = {
        dataField: 'hasAfdd',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should disable locationId editor when conductor does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({
        'owner-123': {
          options: createMockDeviceCombinationOptions({
            conductor: { locationId: undefined, ownerId: 'owner-123' },
          }),
        },
      });

      const event = {
        dataField: 'locationId',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should disable ownerId editor when conductor does not support it', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({
        'owner-123': {
          options: createMockDeviceCombinationOptions({
            conductor: { locationId: 'loc-123', ownerId: undefined },
          }),
        },
      });

      const event = {
        dataField: 'ownerId',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBe(true);
    });

    it('should not customize editor for non-dataRow parent type', () => {
      const event = {
        dataField: 'hasRcd',
        parentType: 'header',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
    });

    it('should not customize editor when ownerId is missing', () => {
      const event = {
        dataField: 'hasRcd',
        parentType: 'dataRow',
        row: { data: {} },
        editorOptions: {},
      } as any as EditorPreparingEvent;

      component['onEditorPreparing'](event);

      expect(event.editorOptions.disabled).toBeUndefined();
    });

    it('should not customize editor when protective device options are not found', () => {
      bulkEditFacadeMock.protectiveDeviceRowOptionsSignal = signal({});

      const event = {
        dataField: 'hasRcd',
        parentType: 'dataRow',
        row: { data: { ownerId: 'owner-123' } },
        editorOptions: {},
      } as any as EditorPreparingEvent;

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
      const device = createMockProtectiveDevice();
      const result = component['getProtectiveDeviceDisplayValue'](device);

      expect(result).toBe('Test Mfg / Test Family / Test Type / Test Protection');
    });

    it('should skip empty properties', () => {
      const device = createMockProtectiveDevice({
        manufacturer: 'Test Mfg',
        family: '',
        type: 'Test Type',
        protection: undefined,
      });
      const result = component['getProtectiveDeviceDisplayValue'](device);

      expect(result).toBe('Test Mfg / Test Type');
    });

    it('should skip whitespace-only properties', () => {
      const device = createMockProtectiveDevice({
        manufacturer: 'Test Mfg',
        family: '   ',
        type: 'Test Type',
        protection: 'Test Protection',
      });
      const result = component['getProtectiveDeviceDisplayValue'](device);

      expect(result).toBe('Test Mfg / Test Type / Test Protection');
    });

    it('should return device id when no valid properties exist', () => {
      const device = createMockProtectiveDevice({
        manufacturer: '',
        family: '',
        type: '',
        protection: '',
        id: 'device-id-123',
      });
      const result = component['getProtectiveDeviceDisplayValue'](device);

      expect(result).toBe('device-id-123');
    });

    it('should return empty string when device is null', () => {
      const result = component['getProtectiveDeviceDisplayValue'](null);

      expect(result).toBe('');
    });

    it('should return empty string when device is undefined', () => {
      const result = component['getProtectiveDeviceDisplayValue'](undefined);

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
      const result = component['getProtectiveDeviceDisplayValue'](device);

      expect(result).toBe('');
    });
  });

  describe('Column Configuration', () => {
    it('should configure ocpd column to display formatted device value', () => {
      const ocpdColumn = component.gridOptions.columns.find((col: any) => col.dataField === 'ocpd');
      const device = createMockProtectiveDevice();

      const result = ocpdColumn?.calculateDisplayValue?.({ ocpd: device });

      expect(result).toBe('Test Mfg / Test Family / Test Type / Test Protection');
    });

    it('should configure rcd column to display formatted device value', () => {
      const rcdColumn = component.gridOptions.columns.find((col: any) => col.dataField === 'rcd');
      const device = createMockProtectiveDevice();

      const result = rcdColumn?.calculateDisplayValue?.({ rcd: device });

      expect(result).toBe('Test Mfg / Test Family / Test Type / Test Protection');
    });

    it('should configure afdd column to display formatted device value', () => {
      const afddColumn = component.gridOptions.columns.find((col: any) => col.dataField === 'afdd');
      const device = createMockProtectiveDevice();

      const result = afddColumn?.calculateDisplayValue?.({ afdd: device });

      expect(result).toBe('Test Mfg / Test Family / Test Type / Test Protection');
    });

    it('should have correct editing configuration for columns', () => {
      const editableColumns = component.gridOptions.columns.filter((col: any) => col.allowEditing);
      const editableDataFields = editableColumns.map((col: any) => col.dataField);

      expect(editableDataFields).toContain('locationId');
      expect(editableDataFields).toContain('hasRcd');
      expect(editableDataFields).toContain('hasAfdd');
      expect(editableDataFields).not.toContain('ocpd');
      expect(editableDataFields).not.toContain('ownerId');
    });

    it('should have correct filtering configuration for columns', () => {
      const filterableColumns = component.gridOptions.columns.filter((col: any) => col.allowFiltering);
      const filterableDataFields = filterableColumns.map((col: any) => col.dataField);

      expect(filterableDataFields).toContain('ocpd');
      expect(filterableDataFields).toContain('rcd');
      expect(filterableDataFields).toContain('afdd');
    });
  });

  describe('Grid Event Handlers', () => {
    it('should call onRowUpdating when row updating event is triggered', () => {
      const spyOnRowUpdating = jest.spyOn(component as any, 'onRowUpdating');
      const event = { key: 'owner-123', newData: { hasRcd: true } } as any;

      component.gridOptions.onRowUpdating?.(event);

      expect(spyOnRowUpdating).toHaveBeenCalledWith(event);
    });

    it('should call onEditorPreparing when editor preparing event is triggered', () => {
      const spyOnEditorPreparing = jest.spyOn(component as any, 'onEditorPreparing');
      const event = {
        dataField: 'hasRcd',
        parentType: 'dataRow',
      } as any;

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
});
