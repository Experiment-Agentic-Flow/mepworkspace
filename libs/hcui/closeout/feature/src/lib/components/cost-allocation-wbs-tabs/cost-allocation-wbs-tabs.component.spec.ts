import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { of } from 'rxjs';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { DxToolbarModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { CostAllocationWbsGridColumnDefinition } from './configuration/cost-allocation-wbs-grid-column-definition';
import { CostAllocationWbsGridConfig } from './configuration/cost-allocation-wbs-grid-config';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import {
  CostAllocation,
  DeleteWbsCostAllocationRequest,
  UpdateWbsCostAllocation,
  WbsCostAllocation,
} from '@hcworkspace/hcui/closeout/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockHcuiEstimatesApi: jest.Mocked<HcuiEstimatesApi>;
  let mockWbsApi: jest.Mocked<HcuiWbsApi>;
  let mockLocalStorageService: jest.Mocked<LocalStorageService>;
  let mockCloseoutFacade: {
    costAllocations: jest.Mock;
    updateCostAllocation: jest.Mock;
    deleteWbsCostAllocation: jest.Mock;
  };
  let mockEstimatesApi: { selectedEstimateId: jest.Mock };

  const mockWbsTrees = [
    { name: 'Area', id: '1', color: '#000000' },
    { name: 'Phase', id: '2', color: '#000000' },
    { name: 'System', id: '3', color: '#000000' },
  ];

  const mockWbsNodes = [
    { id: 'node-1', nodeName: 'First Floor', treeId: '1', forestId: 'forest1' },
    { id: 'node-2', nodeName: 'Second Floor', treeId: '1', forestId: 'forest1' },
    { id: 'node-3', nodeName: 'Phase 1', treeId: '2', forestId: 'forest1' },
    { id: 'node-4', nodeName: 'HVAC', treeId: '3', forestId: 'forest1' },
  ];

  const mockGridConfig = {
    getGridOptions: jest
      .fn()
      .mockImplementation(
        (
          _dataSource: any,
          onCreateNewTag: () => void,
          onClearClick: () => void,
          onFillBalanceClick: () => void,
          onRowUpdating: () => void
        ) => ({
          dataSource: _dataSource,
          keyExpr: 'tagId',
          columns: [],
          noDataInfoGraphic: {
            imageSrc: '',
            title: 'No breakdowns',
            message: 'No breakdowns message',
            showOnlyOnInitialLoad: false,
            buttonText: 'New Breakdown Tag',
            buttonAction: onCreateNewTag,
          },
        })
      ),
  };

  const mockColumnDef = {
    getColumns: jest.fn().mockReturnValue([]),
  };

  beforeEach(async () => {
    mockHcuiEstimatesApi = {
      estimateWbsTreeList: jest.fn().mockReturnValue(mockWbsTrees),
      currencySymbol$: of('$'),
    } as any;

    mockWbsApi = {
      wbsNodesList: signal(mockWbsNodes) as any,
      customerForestId: jest.fn().mockReturnValue('forest1'),
      loadNodes: jest.fn(),
      nodesLoaded$: of(true),
      createNodeSuccess$: of(undefined),
      categoryWbsTagId: signal(''),
    } as any;

    mockLocalStorageService = {
      get: jest.fn().mockReturnValue(null),
      set: jest.fn(),
    } as any;

    mockCloseoutFacade = {
      costAllocations: jest.fn().mockReturnValue([]),
      updateCostAllocation: jest.fn(),
      deleteWbsCostAllocation: jest.fn(),
    };

    mockEstimatesApi = {
      selectedEstimateId: jest.fn().mockReturnValue('estimate-123'),
    };

    await TestBed.configureTestingModule({
      imports: [
        CostAllocationWbsTabsComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              workBreakdownStructure: {
                treeNames: {
                  Area: 'Area',
                  Phase: 'Phase',
                  System: 'System',
                  'Work Breakdown': 'Work Breakdown',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
            prodMode: true,
          },
        }),
      ],
      providers: [
        { provide: HcuiEstimatesApi, useValue: mockHcuiEstimatesApi },
        { provide: HcuiWbsApi, useValue: mockWbsApi },
        { provide: LocalStorageService, useValue: mockLocalStorageService },
        {
          provide: UserSettingsApi,
          useValue: { userSettings: signal({}), updateUserSettings: jest.fn() },
        },
        { provide: CloseoutFacade, useValue: mockCloseoutFacade },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(CostAllocationWbsTabsComponent, {
        set: {
          providers: [
            { provide: CostAllocationWbsGridConfig, useValue: mockGridConfig },
            { provide: CostAllocationWbsGridColumnDefinition, useValue: mockColumnDef },
          ],
        },
      })
      .overrideComponent(CostAllocationWbsTabsComponent, {
        remove: { imports: [SharedUserInterfaceMepGridModule, DxToolbarModule] },
        add: { imports: [MockModule(SharedUserInterfaceMepGridModule), MockModule(DxToolbarModule)] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Tab initialization', () => {
    it('should load tabs from estimate WBS trees on creation', () => {
      expect(component.tabs().length).toBe(mockWbsTrees.length);
    });

    it('should have exactly one active tab by default', () => {
      expect(component.tabs().filter((tab) => tab.active).length).toBe(1);
    });

    it('should sort tabs alphabetically by labelKey', () => {
      const tabs = component.tabs();
      for (let i = 0; i < tabs.length - 1; i++) {
        expect(tabs[i].labelKey.localeCompare(tabs[i + 1].labelKey)).toBeLessThanOrEqual(0);
      }
    });

    it('should restore active tab from localStorage when it matches a valid tab', () => {
      const savedTabId = 'phase';
      mockLocalStorageService.get = jest.fn().mockReturnValue(savedTabId);

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.activeTabId()).toBe(savedTabId);
      expect(newComponent.tabs().find((t) => t.active)?.id).toBe(savedTabId);
    });

    it('should fall back to first tab when localStorage value does not match any tab', () => {
      mockLocalStorageService.get = jest.fn().mockReturnValue('non-existent-tab-id');

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.activeTabId()).toBe(newComponent.tabs()[0].id);
    });

    it('should generate label keys using workBreakdownStructure.treeNames prefix', () => {
      component.tabs().forEach((tab) => {
        expect(tab.labelKey).toContain('workBreakdownStructure.treeNames.');
      });
    });

    it('should set activeTabId to first sorted tab by default', () => {
      expect(component.activeTabId()).toBe(component.tabs()[0].id);
    });

    it('should produce empty tabs and undefined activeTabId when estimateWbsTreeList returns null', () => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal(null) as any;

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.tabs()).toEqual([]);
      expect(newComponent.activeTabId()).toBeUndefined();
    });
  });

  describe('WBS data field name mapping', () => {
    it('should map "Work Breakdown" tree name to "workBreakdown1"', () => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal([
        { name: 'Work Breakdown', id: 'wb1', color: '#000000' },
      ]) as any;

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.tabs()[0].id).toBe('workBreakdown1');
    });

    it('should lowercase the first character for non-mapped tree names', () => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal([{ name: 'Phase', id: 'ph1', color: '#000000' }]) as any;

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.tabs()[0].id).toBe('phase');
    });

    it('should produce a non-empty id for each tab', () => {
      component.tabs().forEach((tab) => expect(tab.id).toBeTruthy());
    });
  });

  describe('onTabClick', () => {
    it('should mark the clicked tab as active', () => {
      const secondTabId = component.tabs()[1].id;
      component.onTabClick(secondTabId);
      expect(component.tabs().find((t) => t.id === secondTabId)?.active).toBe(true);
    });

    it('should keep only one tab active after a click', () => {
      component.onTabClick(component.tabs()[1].id);
      expect(component.tabs().filter((t) => t.active).length).toBe(1);
    });

    it('should update activeTabId signal', () => {
      const secondTabId = component.tabs()[1].id;
      component.onTabClick(secondTabId);
      expect(component.activeTabId()).toBe(secondTabId);
    });

    it('should save the active tab id to localStorage', () => {
      jest.spyOn(component as any, 'refreshGrid').mockImplementation(() => {});
      const secondTabId = component.tabs()[1].id;
      component.onTabClick(secondTabId);
      fixture.detectChanges();
      expect(mockLocalStorageService.set).toHaveBeenCalledWith(expect.any(String), secondTabId);
    });

    it('should deactivate all other tabs', () => {
      const thirdTabId = component.tabs()[2].id;
      component.onTabClick(thirdTabId);
      component
        .tabs()
        .filter((t) => t.id !== thirdTabId)
        .forEach((tab) => expect(tab.active).toBe(false));
    });

    it('should not throw when mepGrid is not initialized', () => {
      component.mepGrid = undefined as any;
      expect(() => component.onTabClick(component.tabs()[0].id)).not.toThrow();
    });
  });

  describe('onSelectionChanged', () => {
    it('should update selectedItemKeys with provided keys', () => {
      const keys = ['node-1', 'node-2'];
      component.onSelectionChanged({ selectedRowKeys: keys });
      expect(component.selectedItemKeys()).toEqual(keys);
    });

    it('should initialize selection as empty array', () => {
      expect(component.selectedItemKeys()).toEqual([]);
    });

    it('should handle empty selectedRowKeys', () => {
      component.onSelectionChanged({ selectedRowKeys: [] });
      expect(component.selectedItemKeys()).toEqual([]);
    });

    it('should handle undefined selectedRowKeys', () => {
      component.onSelectionChanged({ selectedRowKeys: undefined });
      expect(component.selectedItemKeys()).toEqual([]);
    });

    it('should handle null selectedRowKeys', () => {
      component.onSelectionChanged({ selectedRowKeys: null });
      expect(component.selectedItemKeys()).toEqual([]);
    });

    it('should handle numeric keys', () => {
      component.onSelectionChanged({ selectedRowKeys: [1, 2, 3] });
      expect(component.selectedItemKeys()).toEqual([1, 2, 3]);
    });

    it('should cache the last selected row keys for read-only cell clicks', () => {
      const keys = ['node-1', 'node-2'];

      component.onSelectionChanged({ selectedRowKeys: keys });

      expect((component as any).lastSelectedRowKeys).toEqual(keys);
    });
  });

  describe('handleReadOnlyCellClick', () => {
    const createGridInstance = () => ({
      getKeyByRowIndex: jest.fn((rowIndex: number) => `node-${rowIndex}`),
      getSelectedRowKeys: jest.fn().mockReturnValue([]),
      getRowIndexByKey: jest.fn().mockImplementation((key: string) => Number(key.split('-')[1])),
      selectRows: jest.fn(),
      deselectRows: jest.fn(),
    });

    const createMouseEvent = (overrides: Partial<Record<string, any>> = {}) => ({
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
      stopImmediatePropagation: jest.fn(),
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      ...overrides,
    });

    const createCellClickEvent = (
      gridInstance: ReturnType<typeof createGridInstance>,
      overrides: Partial<Record<string, any>> = {}
    ) => ({
      rowIndex: 1,
      rowType: 'data',
      column: { allowEditing: false },
      component: gridInstance,
      event: createMouseEvent(),
      ...overrides,
    });

    it('should do nothing when the click is not on a data row', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, { rowType: 'group' });

      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).not.toHaveBeenCalled();
      expect(gridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should stop propagation and skip custom handling when the selection column is clicked', () => {
      const gridInstance = createGridInstance();
      const mouseEvent = createMouseEvent();
      const event = createCellClickEvent(gridInstance, {
        column: { type: 'selection', allowEditing: false },
        event: mouseEvent,
      });

      component.handleReadOnlyCellClick(event as any);

      expect(mouseEvent.stopPropagation).toHaveBeenCalled();
      expect(mouseEvent.stopImmediatePropagation).toHaveBeenCalled();
      expect(gridInstance.selectRows).not.toHaveBeenCalled();
      expect(gridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should do nothing when the clicked cell is editable', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, { column: { allowEditing: true } });

      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).not.toHaveBeenCalled();
      expect(gridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should replace the selection on a normal click when zero or one rows are selected', () => {
      const gridInstance = createGridInstance();
      const mouseEvent = createMouseEvent();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 2,
        event: mouseEvent,
      });

      component.handleReadOnlyCellClick(event as any);

      expect(mouseEvent.preventDefault).toHaveBeenCalled();
      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-2'], false);
      expect((component as any).lastClickedRowIndex).toBe(2);
    });

    it('should add the row on a normal click when multiple rows are already selected', () => {
      const gridInstance = createGridInstance();
      (component as any).lastSelectedRowKeys = ['node-1', 'node-3'];
      const event = createCellClickEvent(gridInstance, { rowIndex: 2 });

      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-2'], true);
    });

    it('should deselect the row on a normal click when it is already selected', () => {
      const gridInstance = createGridInstance();
      (component as any).lastSelectedRowKeys = ['node-1'];
      const event = createCellClickEvent(gridInstance, { rowIndex: 1 });

      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.deselectRows).toHaveBeenCalledWith(['node-1']);
    });

    it('should toggle the clicked row on ctrl click using cached selection state', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 4,
        event: createMouseEvent({ ctrlKey: true }),
      });

      (component as any).lastSelectedRowKeys = ['node-1', 'node-4'];
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.deselectRows).toHaveBeenCalledWith(['node-4']);

      (component as any).lastSelectedRowKeys = [];
      gridInstance.getSelectedRowKeys.mockReturnValue(['node-1']);
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-4'], true);
    });

    it('should support meta-click with the same toggle behavior as ctrl-click', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 5,
        event: createMouseEvent({ metaKey: true }),
      });

      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-5'], true);
    });

    it('should select a range on shift click using the last clicked row as the anchor', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 3,
        event: createMouseEvent({ shiftKey: true }),
      });

      (component as any).lastClickedRowIndex = 1;
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-1', 'node-2', 'node-3'], true);
      expect((component as any).lastClickedRowIndex).toBe(3);
    });

    it('should use the single selected row as the shift-click anchor when available', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 4,
        event: createMouseEvent({ shiftKey: true }),
      });

      (component as any).lastSelectedRowKeys = ['node-2'];
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.getRowIndexByKey).toHaveBeenCalledWith('node-2');
      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-2', 'node-3', 'node-4'], true);
    });

    it('should deselect a shift-click range when the clicked row is already selected', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 3,
        event: createMouseEvent({ shiftKey: true }),
      });

      (component as any).lastSelectedRowKeys = ['node-1', 'node-2', 'node-3'];
      (component as any).lastClickedRowIndex = 1;
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.deselectRows).toHaveBeenCalledWith(['node-1', 'node-2', 'node-3']);
    });

    it('should select only the clicked row on shift click when there is no valid anchor', () => {
      const gridInstance = createGridInstance();
      const event = createCellClickEvent(gridInstance, {
        rowIndex: 6,
        event: createMouseEvent({ shiftKey: true }),
      });

      (component as any).lastClickedRowIndex = null;
      component.handleReadOnlyCellClick(event as any);

      expect(gridInstance.selectRows).toHaveBeenCalledWith(['node-6'], true);
      expect((component as any).lastClickedRowIndex).toBe(6);
    });

    it('should skip selection work when the grid cannot resolve a row key', () => {
      const gridInstance = createGridInstance();
      gridInstance.getKeyByRowIndex.mockImplementation(() => undefined as any);

      component.handleReadOnlyCellClick(createCellClickEvent(gridInstance) as any);
      component.handleReadOnlyCellClick(
        createCellClickEvent(gridInstance, { event: createMouseEvent({ ctrlKey: true }) }) as any
      );
      component.handleReadOnlyCellClick(
        createCellClickEvent(gridInstance, { event: createMouseEvent({ shiftKey: true }) }) as any
      );

      expect(gridInstance.selectRows).not.toHaveBeenCalled();
      expect(gridInstance.deselectRows).not.toHaveBeenCalled();
    });
  });

  describe('wbsCostItems computed signal', () => {
    it('should return empty array when activeTabId is null', () => {
      component.activeTabId.set(null);
      expect(component.wbsCostItems()).toEqual([]);
    });

    it('should return empty array for an unknown active tab', () => {
      component.activeTabId.set('unknown-tab');
      expect(component.wbsCostItems()).toEqual([]);
    });

    it('should always return an array', () => {
      expect(Array.isArray(component.wbsCostItems())).toBe(true);
    });

    it('should return a different reference after switching tabs', () => {
      const tabs = component.tabs();
      component.onTabClick(tabs[0].id);
      const firstItems = component.wbsCostItems();

      component.onTabClick(tabs[1].id);
      const secondItems = component.wbsCostItems();

      expect(firstItems).not.toBe(secondItems);
    });
  });

  describe('WBS cost allocation mapping from nodes', () => {
    beforeEach(() => {
      fixture.detectChanges();
      component.activeTabId.set('area');
    });

    it('should set allocatedPercentage to 0 on all items', () => {
      component.wbsCostItems().forEach((item) => expect(item.allocatedPercentage).toBe(0));
    });

    it('should set allocatedCost to 0 on all items', () => {
      component.wbsCostItems().forEach((item) => expect(item.allocatedCost).toBe(0));
    });

    it('should set containsTakeoffs to false on all items when takeoffTagIds is empty', () => {
      fixture.componentRef.setInput('takeoffTagIds', []);
      fixture.detectChanges();
      component.wbsCostItems().forEach((item) => expect(item.containsTakeoffs).toBe(false));
    });

    it('should set containsTakeoffs to false on all items when takeoffTagIds input is not provided', () => {
      component.wbsCostItems().forEach((item) => expect(item.containsTakeoffs).toBe(false));
    });

    it('should assign node ids as tagId', () => {
      const items = component.wbsCostItems();
      const expectedNodeIds = mockWbsNodes.filter((n) => n.treeId === '1').map((n) => n.id);
      const tagIds = items.map((i) => i.tagId);
      expectedNodeIds.forEach((id) => expect(tagIds).toContain(id));
    });

    it('should assign node names as tagName', () => {
      const items = component.wbsCostItems();
      const expectedNames = mockWbsNodes.filter((n) => n.treeId === '1').map((n) => n.nodeName);
      const tagNames = items.map((i) => i.tagName);
      expectedNames.forEach((name) => expect(tagNames).toContain(name));
    });

    it('should return empty items when wbsNodesList is empty', () => {
      mockWbsApi.wbsNodesList = signal([]) as any;

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;

      newComponent.activeTabId.set('area');

      expect(newComponent.wbsCostItems()).toEqual([]);
    });

    it('should not populate allWbsTagsByTree when estimateWbsTreeList is empty', () => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal([]) as any;

      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();
      newComponent.activeTabId.set('area');

      expect(newComponent.wbsCostItems()).toEqual([]);
    });
  });

  describe('takeoffTagIds input', () => {
    beforeEach(() => {
      fixture.detectChanges();
      component.activeTabId.set('area');
    });

    it('should set containsTakeoffs to true for tags present in takeoffTagIds', () => {
      const tagIdsWithTakeoffs = ['node-1', 'node-2'];
      fixture.componentRef.setInput('takeoffTagIds', tagIdsWithTakeoffs);
      fixture.detectChanges();

      const items = component.wbsCostItems();
      const node1Item = items.find((item) => item.tagId === 'node-1');
      const node2Item = items.find((item) => item.tagId === 'node-2');

      expect(node1Item?.containsTakeoffs).toBe(true);
      expect(node2Item?.containsTakeoffs).toBe(true);
    });

    it('should set containsTakeoffs to false for tags not in takeoffTagIds', () => {
      const tagIdsWithTakeoffs = ['node-1'];
      fixture.componentRef.setInput('takeoffTagIds', tagIdsWithTakeoffs);
      fixture.detectChanges();

      const items = component.wbsCostItems();
      const node2Item = items.find((item) => item.tagId === 'node-2');

      expect(node2Item?.containsTakeoffs).toBe(false);
    });

    it('should handle mixed tags where some have takeoffs and others do not', () => {
      const tagIdsWithTakeoffs = ['node-1'];
      fixture.componentRef.setInput('takeoffTagIds', tagIdsWithTakeoffs);
      fixture.detectChanges();

      const items = component.wbsCostItems();
      const node1Item = items.find((item) => item.tagId === 'node-1');
      const node2Item = items.find((item) => item.tagId === 'node-2');

      expect(node1Item?.containsTakeoffs).toBe(true);
      expect(node2Item?.containsTakeoffs).toBe(false);
    });

    it('should reactively update containsTakeoffs when takeoffTagIds input changes', () => {
      fixture.componentRef.setInput('takeoffTagIds', ['node-1']);
      fixture.detectChanges();

      let items = component.wbsCostItems();
      expect(items.find((i) => i.tagId === 'node-1')?.containsTakeoffs).toBe(true);
      expect(items.find((i) => i.tagId === 'node-2')?.containsTakeoffs).toBe(false);

      fixture.componentRef.setInput('takeoffTagIds', ['node-2']);
      fixture.detectChanges();

      items = component.wbsCostItems();
      expect(items.find((i) => i.tagId === 'node-1')?.containsTakeoffs).toBe(false);
      expect(items.find((i) => i.tagId === 'node-2')?.containsTakeoffs).toBe(true);
    });

    it('should correctly apply containsTakeoffs for all categories (tabs)', () => {
      const tagIdsWithTakeoffs = ['node-3', 'node-4'];
      fixture.componentRef.setInput('takeoffTagIds', tagIdsWithTakeoffs);
      fixture.detectChanges();

      // Check Phase tab (treeId '2')
      component.activeTabId.set('phase');
      fixture.detectChanges();
      let items = component.wbsCostItems();
      expect(items.find((i) => i.tagId === 'node-3')?.containsTakeoffs).toBe(true);

      // Check System tab (treeId '3')
      component.activeTabId.set('system');
      fixture.detectChanges();
      items = component.wbsCostItems();
      expect(items.find((i) => i.tagId === 'node-4')?.containsTakeoffs).toBe(true);
    });
  });

  describe('currencySymbol', () => {
    it('should be initialized from the estimates currencySymbol$ observable', () => {
      expect(component.currencySymbol()).toBe('$');
    });

    it('should reflect a different currency symbol when the source emits one', () => {
      mockHcuiEstimatesApi.currencySymbol$ = of('£') as any;
      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      expect(newFixture.componentInstance.currencySymbol()).toBe('£');
    });
  });

  describe('selectedCostAllocations effect (allocatedCost column visibility)', () => {
    let mockColumnOption: jest.Mock;
    let mockInstance: any;

    beforeEach(() => {
      mockColumnOption = jest.fn();
      mockInstance = {
        columnOption: mockColumnOption,
        option: jest.fn(),
        refresh: jest.fn(),
      };
      component.mepGrid = { dxGrid: { instance: mockInstance } } as any;
    });

    it('should call columnOption with visible=true when selectedCostAllocations length is 0 (<=1)', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);
      fixture.detectChanges();

      expect(mockColumnOption).toHaveBeenCalledWith('allocatedCost', 'visible', true);
    });

    it('should call columnOption with visible=true when selectedCostAllocations length is 1 (<=1)', () => {
      fixture.componentRef.setInput('selectedCostAllocations', [{}]);
      fixture.detectChanges();

      expect(mockColumnOption).toHaveBeenCalledWith('allocatedCost', 'visible', true);
    });

    it('should call columnOption with visible=false when selectedCostAllocations length is greater than 1', () => {
      fixture.componentRef.setInput('selectedCostAllocations', [{}, {}]);
      fixture.detectChanges();

      expect(mockColumnOption).toHaveBeenCalledWith('allocatedCost', 'visible', false);
    });

    it('should not call columnOption when mepGrid is not available', () => {
      component.mepGrid = undefined as any;
      fixture.componentRef.setInput('selectedCostAllocations', [{}, {}]);
      fixture.detectChanges();

      expect(mockColumnOption).not.toHaveBeenCalled();
    });
  });

  describe('selection reset helpers & effects', () => {
    it('should clear WBS selection state and grid selection when clearWbsSelection is called', () => {
      const clearSelection = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: { clearSelection, option: jest.fn(), refresh: jest.fn() },
        },
      } as any;

      component.selectedItemKeys.set(['node-1']);
      (component as any).lastSelectedRowKeys = ['node-1'];
      (component as any).lastClickedRowIndex = 5;

      (component as any).clearWbsSelection();

      expect(component.selectedItemKeys()).toEqual([]);
      expect((component as any).lastSelectedRowKeys).toEqual([]);
      expect((component as any).lastClickedRowIndex).toBeNull();
      expect(clearSelection).toHaveBeenCalled();
    });

    it('should clear selection when selected cost IDs change', () => {
      const clearWbsSelectionSpy = jest.spyOn<any, any>(component as any, 'clearWbsSelection');
      component.selectedItemKeys.set(['node-1']);
      (component as any).lastSelectedRowKeys = ['node-1'];
      (component as any).lastClickedRowIndex = 5;

      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);
      fixture.detectChanges();
      clearWbsSelectionSpy.mockClear();

      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-2' } as CostAllocation]);
      fixture.detectChanges();

      expect(clearWbsSelectionSpy).toHaveBeenCalled();
      expect(component.selectedItemKeys()).toEqual([]);
      expect((component as any).lastSelectedRowKeys).toEqual([]);
      expect((component as any).lastClickedRowIndex).toBeNull();
    });
  });

  describe('ngAfterViewInit / refreshGrid', () => {
    it('should not throw when mepGrid is undefined', () => {
      component.mepGrid = undefined as any;
      expect(() => component.ngAfterViewInit()).not.toThrow();
    });

    it('should call applyColumnVisibility on init, hiding $ column when multiple cost allocations are selected', () => {
      const mockColumnOption = jest.fn();
      component.mepGrid = {
        dxGrid: { instance: { columnOption: mockColumnOption, option: jest.fn(), refresh: jest.fn() } },
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [{}, {}]);

      component.ngAfterViewInit();

      expect(mockColumnOption).toHaveBeenCalledWith('allocatedCost', 'visible', false);
    });

    it('should call applyColumnVisibility on init, showing $ column when one cost allocation is selected', () => {
      const mockColumnOption = jest.fn();
      component.mepGrid = {
        dxGrid: { instance: { columnOption: mockColumnOption, option: jest.fn(), refresh: jest.fn() } },
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [{}]);

      component.ngAfterViewInit();

      expect(mockColumnOption).toHaveBeenCalledWith('allocatedCost', 'visible', true);
    });

    it('should invoke grid option and refresh after wbsCostItems signal changes', () => {
      const mockRefresh = jest.fn();
      const mockOption = jest.fn();
      component.mepGrid = {
        dxGrid: { instance: { option: mockOption, refresh: mockRefresh } },
      } as any;

      component.onTabClick(component.tabs()[1].id);
      component.ngAfterViewInit();

      expect(mockOption).toHaveBeenCalledWith('dataSource', expect.any(Array));
      expect(mockRefresh).toHaveBeenCalled();
    });

    it('should call getGridOptions with items and update gridOptions when mepGrid is absent', () => {
      component.mepGrid = undefined as any;
      mockGridConfig.getGridOptions.mockClear();

      component.ngAfterViewInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        expect.any(Array),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        component.selectedItemKeys,
        component.selectedCostAllocations,
        component.isFillBalanceDisabled,
        component.costAllocationHeaderText,
        expect.objectContaining({
          percentageText: expect.any(Function),
          costText: expect.any(Function),
        }),
        expect.any(Function)
      );
      expect(component.gridOptions).toBeDefined();
    });

    it('should pass the current wbsCostItems to getGridOptions in the else branch', () => {
      component.mepGrid = undefined as any;
      component.activeTabId.set('area');
      fixture.detectChanges();
      mockGridConfig.getGridOptions.mockClear();

      component.ngAfterViewInit();

      const [passedItems] = mockGridConfig.getGridOptions.mock.calls[0];
      expect(passedItems).toEqual(component.wbsCostItems());
    });

    it('should pass a callback to getGridOptions that invokes onCreateNewTagClick', () => {
      component.mepGrid = undefined as any;
      mockGridConfig.getGridOptions.mockClear();
      const onCreateSpy = jest.spyOn(component, 'onCreateNewTagClick');

      component.ngAfterViewInit();

      const callback = mockGridConfig.getGridOptions.mock.calls[0][1];
      callback();

      expect(onCreateSpy).toHaveBeenCalled();
    });
  });

  describe('gridOptions', () => {
    it('should be defined after ngOnInit', () => {
      component.ngOnInit();
      expect(component.gridOptions).toBeDefined();
    });

    it('should have invoked gridConfig.getGridOptions during creation', () => {
      expect(mockGridConfig.getGridOptions).toHaveBeenCalled();
    });

    it('should pass selectedCostAllocations signal to gridConfig during creation', () => {
      const call = mockGridConfig.getGridOptions.mock.calls[0];

      expect(typeof call[6]).toBe('function');
      expect(call[6]()).toEqual(component.selectedCostAllocations());
      expect(call[7]).toBeTruthy();
      expect(call[9]).toEqual(
        expect.objectContaining({
          percentageText: expect.any(Function),
          costText: expect.any(Function),
        })
      );
      expect(typeof call[10]).toBe('function');
    });

    it('should wire callbacks when invoked from ngOnInit gridOptions call', () => {
      mockGridConfig.getGridOptions.mockClear();
      const constructorFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const constructorComponent = constructorFixture.componentInstance;

      const onClearSpy = jest.spyOn(constructorComponent, 'onClearClick');
      const onFillSpy = jest.spyOn(constructorComponent, 'onFillBalanceClick');
      const onSelectionSpy = jest.spyOn(constructorComponent, 'onSelectionChanged');
      const onRowUpdateSpy = jest.spyOn<any, any>(constructorComponent, 'onRowUpdating');

      constructorComponent.ngOnInit();
      const ngOnInitCall = mockGridConfig.getGridOptions.mock.calls[0];
      const [, , onClear, onFill, onSelection, , , , , displayTextCallbacks, onRowUpdate] = ngOnInitCall;

      onClear();
      onFill();

      const event = { selectedRowKeys: ['node-1'] };
      onSelection(event);

      const rowUpdateEvent = { oldData: { tagId: 'tag-1' }, newData: { allocatedPercentage: 10 } };
      onRowUpdate(rowUpdateEvent);

      expect(onClearSpy).toHaveBeenCalled();
      expect(onFillSpy).toHaveBeenCalled();
      expect(onSelectionSpy).toHaveBeenCalledWith(event);
      expect(displayTextCallbacks.percentageText()).toContain('%');
      expect(displayTextCallbacks.costText()).toBe('');
      expect(onRowUpdateSpy).toHaveBeenCalledWith(rowUpdateEvent);
    });
  });

  describe('isCreateWbsPopupVisible', () => {
    it('should default to false', () => {
      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should be set to true by onCreateNewTagClick when activeTab and tree exist', () => {
      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });

    it('should be set to false by closeCreateNewTagPopUp', () => {
      component.onCreateNewTagClick();
      expect(component.isCreateWbsPopupVisible()).toBe(true);

      component.closeCreateNewTagPopUp();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });
  });

  describe('onCreateNewTagClick', () => {
    it('should not open popup when no active tab', () => {
      component.activeTabId.set(null);

      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should set categoryWbsTagId on wbsApi and open popup when active tree found', () => {
      component.onCreateNewTagClick();

      expect(mockWbsApi.categoryWbsTagId()).toBeTruthy();
      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });

    it('should not open popup when active tab has no matching tree', () => {
      component['activeTabId'].set('nonExistentTab');

      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should set categoryWbsTagId to the id of the active WBS tree', () => {
      const areaTree = { name: 'Area', id: 'area-tree-id', color: '#000000' };
      mockHcuiEstimatesApi.estimateWbsTreeList.mockReturnValue([areaTree]);

      component.onCreateNewTagClick();

      expect(mockWbsApi.categoryWbsTagId()).toBe('area-tree-id');
    });
  });

  describe('closeCreateNewTagPopUp', () => {
    it('should set isCreateWbsPopupVisible to false', () => {
      component['isCreateWbsPopupVisible'].set(true);

      component.closeCreateNewTagPopUp();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });
  });

  describe('noDataInfoGraphic button configuration', () => {
    it('should configure noDataInfoGraphic with buttonText and buttonAction after ngOnInit', () => {
      component.ngOnInit();
      const noDataConfig = component.gridOptions?.noDataInfoGraphic;

      expect(noDataConfig).toBeDefined();
      expect(noDataConfig?.buttonText).toBeDefined();
      expect(typeof noDataConfig?.buttonAction).toBe('function');
    });

    it('should open create popup when buttonAction is called', () => {
      component.ngOnInit();
      const noDataConfig = component.gridOptions?.noDataInfoGraphic;
      noDataConfig?.buttonAction?.();

      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });
  });

  describe('onRowUpdating', () => {
    const mockEvent = {
      oldData: { tagId: 'node-1', tagName: 'First Floor', allocatedPercentage: 10, allocatedCost: 100 },
      newData: { allocatedPercentage: 20 },
    };

    const mockSelectedAllocations: CostAllocation[] = [
      { id: 'ca-1', wbsCostAllocations: [] } as any,
      { id: 'ca-2', wbsCostAllocations: [] } as any,
    ];

    it('should not call updateCostAllocation when selectedAllocations is empty', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);

      component['onRowUpdating'](mockEvent);

      expect(mockCloseoutFacade.updateCostAllocation).not.toHaveBeenCalled();
    });

    it('should call updateCostAllocation with merged WbsCostAllocation for each selected allocation', () => {
      fixture.componentRef.setInput('selectedCostAllocations', mockSelectedAllocations);

      component['onRowUpdating'](mockEvent);

      const expectedUpdates: UpdateWbsCostAllocation[] = [
        {
          costAllocationId: 'ca-1',
          wbsCostAllocations: [{ ...mockEvent.oldData, ...mockEvent.newData }] as WbsCostAllocation[],
        },
        {
          costAllocationId: 'ca-2',
          wbsCostAllocations: [{ ...mockEvent.oldData, ...mockEvent.newData }] as WbsCostAllocation[],
        },
      ];
      expect(mockCloseoutFacade.updateCostAllocation).toHaveBeenCalledWith(expectedUpdates);
    });

    it('should spread newData over oldData so newData fields win', () => {
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);

      const event = {
        oldData: { tagId: 'tag-1', allocatedPercentage: 5, allocatedCost: 50 },
        newData: { allocatedPercentage: 99 },
      };

      component['onRowUpdating'](event);

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(99);
      expect(updates[0].wbsCostAllocations[0].allocatedCost).toBe(50);
    });

    describe('$ column: auto-calculate allocatedPercentage from allocatedCost', () => {
      it('should calculate allocatedPercentage when allocatedCost is in newData', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([selectedAllocation]);

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 0, allocatedCost: 0 },
          newData: { allocatedCost: 250 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(25);
      });

      it('should calculate 100% when allocatedCost equals the full cost amount', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 500, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([selectedAllocation]);

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 0, allocatedCost: 0 },
          newData: { allocatedCost: 500 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(100);
      });

      it('should set allocatedPercentage to 0 when allocatedCost is 0', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([selectedAllocation]);

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 50, allocatedCost: 500 },
          newData: { allocatedCost: 0 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(0);
      });

      it('should set allocatedPercentage to 0 when cost amount is 0 (to avoid division by zero)', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 0, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([selectedAllocation]);

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 0, allocatedCost: 0 },
          newData: { allocatedCost: 100 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(0);
      });

      it('should fall back to selectedAllocation.cost when not found in store', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 800, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([]); // not in store

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 0, allocatedCost: 0 },
          newData: { allocatedCost: 400 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(50);
      });

      it('should not recalculate allocatedPercentage when allocatedCost is not in newData', () => {
        const selectedAllocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([selectedAllocation]);

        const event = {
          oldData: { tagId: 'tag-1', allocatedPercentage: 30, allocatedCost: 300 },
          newData: { allocatedPercentage: 50 },
        };

        component['onRowUpdating'](event);

        const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
        expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(50);
      });
    });
  });

  describe('mapNodeToCostAllocation', () => {
    const mockNode = { id: 'node-1', nodeName: 'First Floor', treeId: '1', forestId: 'forest1' };
    const mapNode = () => {
      const selectedAllocations = component.selectedCostAllocations();
      const storeAllocations = mockCloseoutFacade.costAllocations();
      const resolvedAllocations = selectedAllocations.map(
        (sa: CostAllocation) => storeAllocations.find((a: CostAllocation) => a.id === sa.id) ?? sa
      );

      return component['mapNodeToCostAllocation'](mockNode, resolvedAllocations);
    };

    it('should map node id to tagId, nodeName to tagName, and treeId to categoryId', () => {
      const result = mapNode();

      expect(result.tagId).toBe('node-1');
      expect(result.tagName).toBe('First Floor');
      expect(result.categoryId).toBe('1');
    });

    it('should always set containsTakeoffs to false', () => {
      const result = mapNode();

      expect(result.containsTakeoffs).toBe(false);
    });

    it('should return 0 for allocatedPercentage and allocatedCost when no allocations are selected', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);

      const result = mapNode();

      expect(result.allocatedPercentage).toBe(0);
      expect(result.allocatedCost).toBe(0);
    });

    it('should return 0 for allocatedPercentage and allocatedCost when more than one allocation is selected', () => {
      fixture.componentRef.setInput('selectedCostAllocations', [
        { id: 'ca-1' } as CostAllocation,
        { id: 'ca-2' } as CostAllocation,
      ]);

      const result = mapNode();

      expect(result.allocatedPercentage).toBe(0);
      expect(result.allocatedCost).toBe(0);
    });

    it('should use allocatedPercentage and allocatedCost from matching wbsCostAllocation when one allocation is selected', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 42,
            allocatedCost: 1500,
            tagName: '',
            categoryId: '',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

      const result = mapNode();

      expect(result.allocatedPercentage).toBe(42);
      expect(result.allocatedCost).toBe(1500);
    });

    it('should default to 0 when no wbs tag matches the node id in the selected allocation', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'other-tag',
            allocatedPercentage: 99,
            allocatedCost: 9000,
            tagName: '',
            categoryId: '',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

      const result = mapNode();

      expect(result.allocatedPercentage).toBe(0);
      expect(result.allocatedCost).toBe(0);
    });

    it('should fall back to selected allocation values when the store does not contain the allocation', () => {
      const selectedAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 33,
            allocatedCost: 330,
            tagName: '',
            categoryId: '',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([]);

      const result = mapNode();

      expect(result.allocatedPercentage).toBe(33);
      expect(result.allocatedCost).toBe(330);
    });

    describe('multi-selection percentage', () => {
      it('should return the shared percentage when all selected allocations have the same value for this tag', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 25,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 25,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const result = mapNode();

        expect(result.allocatedPercentage).toBe(25);
      });

      it('should return null when selected allocations have different percentages for this tag', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 10,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 50,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const result = mapNode();

        expect(result.allocatedPercentage).toBeNull();
      });

      it('should return shared percentage when difference is within floating-point tolerance', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 25,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 25.004,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const result = mapNode();

        expect(result.allocatedPercentage).toBe(25);
      });

      it('should default missing percentage to 0 when an allocation has no matching wbs entry', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 0,
              allocatedCost: 0,
              tagName: '',
              categoryId: '',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          wbsCostAllocations: [], // no wbs entry for node-1
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const result = mapNode();

        // Both resolve to 0 → allSame → returns 0
        expect(result.allocatedPercentage).toBe(0);
      });
    });
  });

  describe('onClearClick', () => {
    it('should not call deleteWbsCostAllocation when selectedItemKeys is empty', () => {
      component.selectedItemKeys.set([]);

      component.onClearClick();

      expect(mockCloseoutFacade.deleteWbsCostAllocation).not.toHaveBeenCalled();
    });

    it('should not call deleteWbsCostAllocation when selectedItemKeys is undefined/null equivalent', () => {
      component.selectedItemKeys.set(null as any);

      component.onClearClick();

      expect(mockCloseoutFacade.deleteWbsCostAllocation).not.toHaveBeenCalled();
    });

    it('should call deleteWbsCostAllocation with correct request when items are selected', () => {
      const selectedAllocations: CostAllocation[] = [
        { id: 'ca-1', wbsCostAllocations: [] } as any,
        { id: 'ca-2', wbsCostAllocations: [] } as any,
      ];
      fixture.componentRef.setInput('selectedCostAllocations', selectedAllocations);
      component.selectedItemKeys.set(['tag-1', 'tag-2']);

      component.onClearClick();

      const expectedRequest: DeleteWbsCostAllocationRequest = {
        estimateId: 'estimate-123',
        costAllocationIds: ['ca-1', 'ca-2'],
        tagIds: ['tag-1', 'tag-2'],
      };
      expect(mockCloseoutFacade.deleteWbsCostAllocation).toHaveBeenCalledWith(expectedRequest);
    });

    it('should use selectedEstimateId from EstimatesApi', () => {
      mockEstimatesApi.selectedEstimateId.mockReturnValue('different-estimate-456');
      const selectedAllocations: CostAllocation[] = [{ id: 'ca-1', wbsCostAllocations: [] } as any];
      fixture.componentRef.setInput('selectedCostAllocations', selectedAllocations);
      component.selectedItemKeys.set(['tag-1']);

      component.onClearClick();

      expect(mockCloseoutFacade.deleteWbsCostAllocation).toHaveBeenCalledWith(
        expect.objectContaining({ estimateId: 'different-estimate-456' })
      );
    });

    it('should include all selected cost allocation IDs in the request', () => {
      const selectedAllocations: CostAllocation[] = [
        { id: 'ca-1', wbsCostAllocations: [] } as any,
        { id: 'ca-2', wbsCostAllocations: [] } as any,
        { id: 'ca-3', wbsCostAllocations: [] } as any,
      ];
      fixture.componentRef.setInput('selectedCostAllocations', selectedAllocations);
      component.selectedItemKeys.set(['tag-1']);

      component.onClearClick();

      expect(mockCloseoutFacade.deleteWbsCostAllocation).toHaveBeenCalledWith(
        expect.objectContaining({ costAllocationIds: ['ca-1', 'ca-2', 'ca-3'] })
      );
    });

    it('should include all selected tag IDs in the request', () => {
      const selectedAllocations: CostAllocation[] = [{ id: 'ca-1', wbsCostAllocations: [] } as any];
      fixture.componentRef.setInput('selectedCostAllocations', selectedAllocations);
      component.selectedItemKeys.set(['tag-1', 'tag-2', 'tag-3']);

      component.onClearClick();

      expect(mockCloseoutFacade.deleteWbsCostAllocation).toHaveBeenCalledWith(
        expect.objectContaining({ tagIds: ['tag-1', 'tag-2', 'tag-3'] })
      );
    });
  });

  describe('onFillBalanceClick', () => {
    it('should not call updateCostAllocation when selectedItemKeys is empty', () => {
      component.selectedItemKeys.set([]);
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);

      component.onFillBalanceClick();

      expect(mockCloseoutFacade.updateCostAllocation).not.toHaveBeenCalled();
    });

    it('should not call updateCostAllocation when selectedCostAllocations is empty', () => {
      component.selectedItemKeys.set(['node-1']);
      fixture.componentRef.setInput('selectedCostAllocations', []);

      component.onFillBalanceClick();

      expect(mockCloseoutFacade.updateCostAllocation).not.toHaveBeenCalled();
    });

    it('should dispatch updateCostAllocation with equal remainder split across selected rows', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1', 'node-2']);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates[0].costAllocationId).toBe('ca-1');
      expect(updates[0].wbsCostAllocations.length).toBe(2);
      // 100% / 2 rows = 50% each
      updates[0].wbsCostAllocations.forEach((wbs: WbsCostAllocation) => {
        expect(wbs.allocatedPercentage).toBe(50);
        expect(wbs.allocatedCost).toBe(500);
      });
    });

    it('should compute remainder correctly when some percentage is already allocated', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 900,
        wbsCostAllocations: [
          {
            tagId: 'node-3',
            categoryId: '1',
            allocatedPercentage: 40,
            allocatedCost: 360,
            tagName: 'Phase 1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1', 'node-2']);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      updates[0].wbsCostAllocations.forEach((wbs: WbsCostAllocation) => {
        expect(wbs.allocatedPercentage).toBe(30);
        expect(wbs.allocatedCost).toBe(270);
      });
    });

    it('should dispatch one UpdateWbsCostAllocation per selected cost allocation', () => {
      const alloc1: CostAllocation = { id: 'ca-1', cost: 400, wbsCostAllocations: [] } as any;
      const alloc2: CostAllocation = { id: 'ca-2', cost: 800, wbsCostAllocations: [] } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
      mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates.length).toBe(2);
      expect(updates[0].costAllocationId).toBe('ca-1');
      expect(updates[1].costAllocationId).toBe('ca-2');
    });

    it('should not call updateCostAllocation when selected keys do not match any wbs items in the current tab', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['non-existent-tag-id']);

      component.onFillBalanceClick();

      expect(mockCloseoutFacade.updateCostAllocation).not.toHaveBeenCalled();
    });

    it('should fall back to selectedCostAllocation cost when allocation is not found in store', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 400, wbsCostAllocations: [] } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates[0].costAllocationId).toBe('ca-1');
      expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(100);
      expect(updates[0].wbsCostAllocations[0].allocatedCost).toBe(400);
    });

    it('should default to [] and 0 values when resolved allocation has nullish fields', () => {
      const selectedAllocation: CostAllocation = { id: 'ca-1' } as any;
      const storeAllocation: CostAllocation = {
        id: 'ca-1',
        cost: undefined,
        wbsCostAllocations: null,
      } as any;

      fixture.componentRef.setInput('selectedCostAllocations', [selectedAllocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([storeAllocation]);
      component.activeTabId.set('area');
      component.selectedItemKeys.set(['node-1']);
      (component as any).wbsCostItems = jest.fn().mockReturnValue([
        {
          tagId: 'node-1',
          tagName: 'First Floor',
          categoryId: '1',
          allocatedPercentage: 0,
          allocatedCost: 0,
          containsTakeoffs: undefined,
        },
      ]);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(100);
      expect(updates[0].wbsCostAllocations[0].allocatedCost).toBe(0);
      expect(updates[0].wbsCostAllocations[0].containsTakeoffs).toBe(false);
    });

    it('should treat undefined allocatedPercentage as 0 when computing remainder', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 500, wbsCostAllocations: [] } as any;
      const storeAllocation: CostAllocation = {
        id: 'ca-1',
        cost: 500,
        wbsCostAllocations: [
          {
            tagId: 'other-tag',
            categoryId: '1',
            allocatedPercentage: undefined,
            allocatedCost: 100,
            tagName: 'Other',
            containsTakeoffs: false,
          } as any,
        ],
      } as any;

      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([storeAllocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      component.onFillBalanceClick();

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates[0].wbsCostAllocations[0].allocatedPercentage).toBe(100);
      expect(updates[0].wbsCostAllocations[0].allocatedCost).toBe(500);
    });
  });

  describe('isFillBalanceDisabled', () => {
    it('should return true when selectedItemKeys is empty', () => {
      component.selectedItemKeys.set([]);
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);

      expect(component.isFillBalanceDisabled()).toBe(true);
    });

    it('should return true when selectedCostAllocations is empty', () => {
      component.selectedItemKeys.set(['node-1']);
      fixture.componentRef.setInput('selectedCostAllocations', []);

      expect(component.isFillBalanceDisabled()).toBe(true);
    });

    it('should return true when a selected WBS row already has a non-zero allocatedPercentage', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 50,
            allocatedCost: 500,
            tagName: 'First Floor',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(true);
    });

    it('should return false when selected row allocation is within floating-point tolerance of zero', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 0.004,
            allocatedCost: 0.04,
            tagName: 'First Floor',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(false);
    });

    it('should return false when there is remainder and no selected row has non-zero allocation', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(false);
    });

    it('should return true when total allocated percentage is already at 100% for the active category', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-2',
            allocatedPercentage: 100,
            allocatedCost: 1000,
            tagName: 'Second Floor',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(true);
    });

    it('should return true when total allocated percentage is within floating-point tolerance of 100%', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-2',
            allocatedPercentage: 99.996,
            allocatedCost: 999.96,
            tagName: 'Second Floor',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(true);
    });

    it('should return false when allocation is not found in store (falls back to sa)', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(false);
    });

    it('should return false when activeTabId does not match any tree (activeCategoryId is undefined)', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('non-existent-tab');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(false);
    });

    it('should return false when wbsCostAllocations is null on the resolved allocation', () => {
      const allocation: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: null } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [allocation]);
      mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);
      component.activeTabId.set('area');
      fixture.detectChanges();
      component.selectedItemKeys.set(['node-1']);

      expect(component.isFillBalanceDisabled()).toBe(false);
    });

    describe('multi-selection', () => {
      it('should return true when a selected row has non-zero allocation in one of multiple cost allocations', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 30,
              allocatedCost: 300,
              tagName: 'First Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          cost: 800,
          wbsCostAllocations: [],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
        component.activeTabId.set('area');
        fixture.detectChanges();
        component.selectedItemKeys.set(['node-1']);

        expect(component.isFillBalanceDisabled()).toBe(true);
      });

      it('should return true when a selected row has differing non-zero allocations across multiple costs', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 30,
              allocatedCost: 300,
              tagName: 'First Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          cost: 800,
          wbsCostAllocations: [
            {
              tagId: 'node-1',
              allocatedPercentage: 50,
              allocatedCost: 400,
              tagName: 'First Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
        component.activeTabId.set('area');
        fixture.detectChanges();
        component.selectedItemKeys.set(['node-1']);

        expect(component.isFillBalanceDisabled()).toBe(true);
      });

      it('should return false when multiple costs are selected and no selected row has non-zero allocation', () => {
        const alloc1: CostAllocation = { id: 'ca-1', cost: 1000, wbsCostAllocations: [] } as any;
        const alloc2: CostAllocation = { id: 'ca-2', cost: 800, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
        component.activeTabId.set('area');
        fixture.detectChanges();
        component.selectedItemKeys.set(['node-1']);

        expect(component.isFillBalanceDisabled()).toBe(false);
      });

      it('should return false when only one of multiple costs has a remainder', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            {
              tagId: 'node-2',
              allocatedPercentage: 100,
              allocatedCost: 1000,
              tagName: 'Second Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = { id: 'ca-2', cost: 800, wbsCostAllocations: [] } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
        component.activeTabId.set('area');
        fixture.detectChanges();
        component.selectedItemKeys.set(['node-1']);

        expect(component.isFillBalanceDisabled()).toBe(false);
      });

      it('should return true when all multiple costs are fully allocated', () => {
        const alloc1: CostAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            {
              tagId: 'node-2',
              allocatedPercentage: 100,
              allocatedCost: 1000,
              tagName: 'Second Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        const alloc2: CostAllocation = {
          id: 'ca-2',
          cost: 800,
          wbsCostAllocations: [
            {
              tagId: 'node-2',
              allocatedPercentage: 100,
              allocatedCost: 800,
              tagName: 'Second Floor',
              categoryId: '1',
              containsTakeoffs: false,
            },
          ],
        } as any;
        fixture.componentRef.setInput('selectedCostAllocations', [alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);
        component.activeTabId.set('area');
        fixture.detectChanges();
        component.selectedItemKeys.set(['node-1']);

        expect(component.isFillBalanceDisabled()).toBe(true);
      });
    });
  });

  describe('getSoftDeleteWbsAllocation', () => {
    it('should return empty array when resolvedAllocations is empty', () => {
      const treeId = '1';
      const activeTagIds = new Set(['node-1']);

      const result = component['getSoftDeleteWbsAllocation']([], treeId, activeTagIds);
      expect(result).toEqual([]);
    });

    it('should return empty array when all tags are present in activeTagIds', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            categoryId: '1',
            allocatedPercentage: 50,
            allocatedCost: 500,
            tagName: 'Floor 1',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      const treeId = '1';
      const activeTagIds = new Set(['node-1']);

      const result = component['getSoftDeleteWbsAllocation']([allocation], treeId, activeTagIds);
      expect(result).toEqual([]);
    });

    it('should include deleted tag with correct values when single cost has non-zero allocation', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'deleted-tag',
            categoryId: '1',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Deleted Tag',
            containsTakeoffs: true,
          },
        ],
      } as CostAllocation;
      const treeId = '1';
      const activeTagIds = new Set<string>();

      const result = component['getSoftDeleteWbsAllocation']([allocation], treeId, activeTagIds);
      expect(result.length).toBe(1);
      expect(result[0].tagId).toBe('deleted-tag');
      expect(result[0].tagName).toBe('Deleted Tag');
      expect(result[0].allocatedPercentage).toBe(30);
      expect(result[0].allocatedCost).toBe(300);
      expect(result[0].containsTakeoffs).toBe(false);
    });

    it('should exclude deleted tag when single cost has zero percentage and zero cost', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'deleted-tag',
            categoryId: '1',
            allocatedPercentage: 0,
            allocatedCost: 0,
            tagName: 'Deleted Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      const treeId = '1';
      const activeTagIds = new Set<string>();

      const result = component['getSoftDeleteWbsAllocation']([allocation], treeId, activeTagIds);
      expect(result).toEqual([]);
    });

    it('should include deleted tag with null percentage when multiple costs have differing percentages', () => {
      const costAllocations: CostAllocation[] = [
        {
          id: 'ca-1',
          wbsCostAllocations: [
            {
              tagId: 'deleted-tag',
              categoryId: '1',
              allocatedPercentage: 25,
              allocatedCost: 10,
              tagName: 'Deleted Tag',
              containsTakeoffs: false,
            },
          ],
        } as CostAllocation,
        {
          id: 'ca-2',
          wbsCostAllocations: [
            {
              tagId: 'deleted-tag',
              categoryId: '1',
              allocatedPercentage: 50,
              allocatedCost: 20,
              tagName: 'Deleted Tag',
              containsTakeoffs: false,
            },
          ],
        } as CostAllocation,
      ];
      const treeId = '1';
      const activeTagIds = new Set<string>();

      const result = component['getSoftDeleteWbsAllocation'](costAllocations, treeId, activeTagIds);
      expect(result.length).toBe(1);
      expect(result[0].allocatedPercentage).toBeNull();
    });

    it('should only return soft-deleted tags belonging to the specified treeId', () => {
      const allocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'deleted-tag-tree-1',
            categoryId: '1',
            allocatedPercentage: 20,
            allocatedCost: 10,
            tagName: 'Deleted Tag Tree 1',
            containsTakeoffs: false,
          },
          {
            tagId: 'deleted-tag-tree-2',
            categoryId: '2',
            allocatedPercentage: 40,
            allocatedCost: 20,
            tagName: 'Deleted Tag Tree 2',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      const treeId = '1';
      const activeTagIds = new Set<string>();

      const result = component['getSoftDeleteWbsAllocation']([allocation], treeId, activeTagIds);
      expect(result.length).toBe(1);
      expect(result[0].tagId).toBe('deleted-tag-tree-1');
    });
  });

  describe('allWbsTagsByTree effect with soft-deleted allocations', () => {
    it('should merge soft-deleted allocations into grid data for the matching tree', () => {
      const softDeleteAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag',
            categoryId: '1',
            allocatedPercentage: 40,
            allocatedCost: 400,
            tagName: 'Soft Delete Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      mockCloseoutFacade.costAllocations.mockReturnValue([softDeleteAllocation]);
      fixture.componentRef.setInput('selectedCostAllocations', [softDeleteAllocation]);
      fixture.detectChanges();
      component.activeTabId.set('area');

      const items = component.wbsCostItems();
      const activeNodeIds = mockWbsNodes.filter((n) => n.treeId === '1').map((n) => n.id);
      const softDeleteItems = items.filter((i) => !activeNodeIds.includes(i.tagId));

      expect(softDeleteItems.length).toBe(1);
      expect(softDeleteItems[0].tagId).toBe('soft-delete-tag');
      expect(softDeleteItems[0].allocatedPercentage).toBe(40);
    });

    it('should exclude soft-deleted tag from grid after its allocation is set to zero', () => {
      const softDeleteAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag',
            categoryId: '1',
            allocatedPercentage: 40,
            allocatedCost: 400,
            tagName: 'Soft Delete Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      mockCloseoutFacade.costAllocations.mockReturnValue([softDeleteAllocation]);
      fixture.componentRef.setInput('selectedCostAllocations', [softDeleteAllocation]);
      fixture.detectChanges();

      const zeroed: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag',
            categoryId: '1',
            allocatedPercentage: 0,
            allocatedCost: 0,
            tagName: 'Soft Delete Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;
      mockCloseoutFacade.costAllocations.mockReturnValue([zeroed]);
      fixture.componentRef.setInput('selectedCostAllocations', [zeroed]);
      fixture.detectChanges();

      component.activeTabId.set('area');

      const items = component.wbsCostItems();
      const activeNodeIds = mockWbsNodes.filter((n) => n.treeId === '1').map((n) => n.id);
      const softDeleteItems = items.filter((i) => !activeNodeIds.includes(i.tagId));

      expect(softDeleteItems).toEqual([]);
    });
  });

  describe('takeoffTagIds with soft-deleted tags', () => {
    it('should set containsTakeoffs to true for soft-deleted tags present in takeoffTagIds', () => {
      const softDeleteAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag-1',
            categoryId: '1',
            allocatedPercentage: 40,
            allocatedCost: 400,
            tagName: 'Soft Delete Tag 1',
            containsTakeoffs: false,
          },
          {
            tagId: 'soft-delete-tag-2',
            categoryId: '1',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Soft Delete Tag 2',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;

      const tagIdsWithTakeoffs = ['soft-delete-tag-1', 'node-1'];
      fixture.componentRef.setInput('takeoffTagIds', tagIdsWithTakeoffs);
      fixture.componentRef.setInput('selectedCostAllocations', [softDeleteAllocation]);
      fixture.detectChanges();
      component.activeTabId.set('area');

      const items = component.wbsCostItems();
      const softDeleteTag1 = items.find((i) => i.tagId === 'soft-delete-tag-1');
      const softDeleteTag2 = items.find((i) => i.tagId === 'soft-delete-tag-2');
      const activeTag1 = items.find((i) => i.tagId === 'node-1');

      expect(softDeleteTag1?.containsTakeoffs).toBe(true);
      expect(softDeleteTag2?.containsTakeoffs).toBe(false);
      expect(activeTag1?.containsTakeoffs).toBe(true);
    });

    it('should set containsTakeoffs to false for soft-deleted tags not in takeoffTagIds', () => {
      const softDeleteAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag',
            categoryId: '1',
            allocatedPercentage: 50,
            allocatedCost: 500,
            tagName: 'Soft Delete Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;

      fixture.componentRef.setInput('takeoffTagIds', ['node-1', 'node-2']);
      fixture.componentRef.setInput('selectedCostAllocations', [softDeleteAllocation]);
      fixture.detectChanges();
      component.activeTabId.set('area');

      const items = component.wbsCostItems();
      const softDeleteTag = items.find((i) => i.tagId === 'soft-delete-tag');

      expect(softDeleteTag?.containsTakeoffs).toBe(false);
    });

    it('should handle empty takeoffTagIds for soft-deleted tags', () => {
      const softDeleteAllocation: CostAllocation = {
        id: 'ca-1',
        wbsCostAllocations: [
          {
            tagId: 'soft-delete-tag',
            categoryId: '1',
            allocatedPercentage: 25,
            allocatedCost: 250,
            tagName: 'Soft Delete Tag',
            containsTakeoffs: false,
          },
        ],
      } as CostAllocation;

      fixture.componentRef.setInput('takeoffTagIds', []);
      fixture.componentRef.setInput('selectedCostAllocations', [softDeleteAllocation]);
      fixture.detectChanges();
      component.activeTabId.set('area');

      const items = component.wbsCostItems();
      const softDeleteTag = items.find((i) => i.tagId === 'soft-delete-tag');

      expect(softDeleteTag?.containsTakeoffs).toBe(false);
    });
  });

  describe('refreshGrid with mepGrid instance', () => {
    it('should update dataSource and refresh when mepGrid.dxGrid.instance exists', () => {
      const mockOption = jest.fn();
      const mockRefresh = jest.fn();
      const testItems: WbsCostAllocation[] = [
        {
          tagId: 'tag-1',
          tagName: 'Test 1',
          categoryId: 'cat-1',
          allocatedPercentage: 50,
          allocatedCost: 100,
          containsTakeoffs: false,
        },
      ];

      component.mepGrid = {
        dxGrid: { instance: { option: mockOption, refresh: mockRefresh } },
      } as any;

      component['refreshGrid'](testItems);

      expect(mockOption).toHaveBeenCalledWith('dataSource', testItems);
      expect(mockRefresh).toHaveBeenCalled();
    });

    it('should call getGridOptions when mepGrid.dxGrid.instance is unavailable', () => {
      component.mepGrid = undefined as any;
      mockGridConfig.getGridOptions.mockClear();

      const testItems: WbsCostAllocation[] = [
        {
          tagId: 'tag-1',
          tagName: 'Test 1',
          categoryId: 'cat-1',
          allocatedPercentage: 50,
          allocatedCost: 100,
          containsTakeoffs: false,
        },
      ];

      component['refreshGrid'](testItems);

      expect(mockGridConfig.getGridOptions).toHaveBeenCalledWith(
        testItems,
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        component.selectedItemKeys,
        component.selectedCostAllocations,
        component.isFillBalanceDisabled,
        component.costAllocationHeaderText,
        expect.objectContaining({
          percentageText: expect.any(Function),
          costText: expect.any(Function),
        }),
        expect.any(Function)
      );
    });

    it('should invoke callback wrappers passed to getGridOptions in refreshGrid else branch', () => {
      component.mepGrid = undefined as any;
      const onClearSpy = jest.spyOn(component, 'onClearClick');
      const onFillSpy = jest.spyOn(component, 'onFillBalanceClick');
      const onSelectionSpy = jest.spyOn(component, 'onSelectionChanged');
      const onRowUpdateSpy = jest.spyOn<any, any>(component, 'onRowUpdating');
      mockGridConfig.getGridOptions.mockClear();

      const testItems: WbsCostAllocation[] = [
        {
          tagId: 'tag-1',
          tagName: 'Test 1',
          categoryId: 'cat-1',
          allocatedPercentage: 50,
          allocatedCost: 100,
          containsTakeoffs: false,
        },
      ];

      component['refreshGrid'](testItems);

      const call = mockGridConfig.getGridOptions.mock.calls[0];
      const [, , onClear, onFill, onSelection, , , , , displayTextCallbacks, onRowUpdate] = call;
      onClear();
      onFill();
      onSelection({ selectedRowKeys: ['node-2'] });
      onRowUpdate({ oldData: { tagId: 'tag-1' }, newData: { allocatedPercentage: 44 } });

      expect(onClearSpy).toHaveBeenCalled();
      expect(onFillSpy).toHaveBeenCalled();
      expect(onSelectionSpy).toHaveBeenCalledWith({ selectedRowKeys: ['node-2'] });
      expect(displayTextCallbacks.percentageText()).toContain('%');
      expect(displayTextCallbacks.costText()).toBe('');
      expect(onRowUpdateSpy).toHaveBeenCalledWith({
        oldData: { tagId: 'tag-1' },
        newData: { allocatedPercentage: 44 },
      });
    });
  });

  describe('ngOnInit gridOptions initialization', () => {
    it('should initialize gridOptions with current wbsCostItems in ngOnInit', () => {
      mockGridConfig.getGridOptions.mockClear();
      component.ngOnInit();

      expect(mockGridConfig.getGridOptions).toHaveBeenCalled();
      const call = mockGridConfig.getGridOptions.mock.calls[0];
      expect(Array.isArray(call[0])).toBe(true);
    });

    it('should pass callbacks that trigger component methods in ngOnInit', () => {
      const onCreateSpy = jest.spyOn(component, 'onCreateNewTagClick');
      const onClearSpy = jest.spyOn(component, 'onClearClick');

      mockGridConfig.getGridOptions.mockClear();
      component.ngOnInit();

      const [, onCreate, onClear] = mockGridConfig.getGridOptions.mock.calls[0];
      onCreate();
      onClear();

      expect(onCreateSpy).toHaveBeenCalled();
      expect(onClearSpy).toHaveBeenCalled();
    });

    it('should invoke onSelectionChanged callback with event data', () => {
      const onSelectionSpy = jest.spyOn(component, 'onSelectionChanged');

      mockGridConfig.getGridOptions.mockClear();
      component.ngOnInit();

      const [, , , , onSelection] = mockGridConfig.getGridOptions.mock.calls[0];
      const mockEvent = { selectedRowKeys: ['key1', 'key2'] };
      onSelection(mockEvent);

      expect(onSelectionSpy).toHaveBeenCalledWith(mockEvent);
    });

    it('should invoke row updating callback with event data', () => {
      const onRowUpdateSpy = jest.spyOn<any, any>(component, 'onRowUpdating');

      mockGridConfig.getGridOptions.mockClear();
      component.ngOnInit();

      const [, , , , , , , , , , onRowUpdate] = mockGridConfig.getGridOptions.mock.calls[0];
      const mockEvent = { oldData: {}, newData: { allocatedPercentage: 50 } };
      onRowUpdate(mockEvent);

      expect(onRowUpdateSpy).toHaveBeenCalledWith(mockEvent);
    });

    it('should wire fill-balance and display text callbacks in ngOnInit', () => {
      const onFillSpy = jest.spyOn(component, 'onFillBalanceClick');
      mockGridConfig.getGridOptions.mockClear();

      component.ngOnInit();

      const [, , , onFill, , , , , , displayTextCallbacks] = mockGridConfig.getGridOptions.mock.calls[0];
      onFill();

      expect(onFillSpy).toHaveBeenCalled();
      expect(displayTextCallbacks.percentageText()).toContain('%');
      expect(displayTextCallbacks.costText()).toBe('');
    });
  });

  describe('getActiveCategoryId', () => {
    it('should return null when activeTabId is not set', () => {
      component.activeTabId.set(null);
      const result = component['getActiveCategoryId']();

      expect(result).toBeNull();
    });

    it('should return null when active tab has no matching tree', () => {
      component.activeTabId.set('nonexistentTab');
      const result = component['getActiveCategoryId']();

      expect(result).toBeNull();
    });

    it('should return tree id when active tab matches a tree', () => {
      component.activeTabId.set('area');
      const result = component['getActiveCategoryId']();

      expect(result).toBe(mockWbsTrees[0].id);
    });

    it('should use getWbsDataFieldName to match active tab to tree', () => {
      const workBreakdownTree = { name: 'Work Breakdown', id: 'wb-1', color: '#000000' };

      component.activeTabId.set('workBreakdown1');
      // Mock the estimateWbsTreeList to return the work breakdown tree
      jest.spyOn(mockHcuiEstimatesApi, 'estimateWbsTreeList').mockReturnValue([workBreakdownTree]);

      const result = component['getActiveCategoryId']();

      expect(result).toBe('wb-1');
    });
  });

  describe('headerText computed property', () => {
    it('should return label when no selections exist', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);
      fixture.detectChanges();

      const text = component.headerText();
      expect(text).toContain('costAllocationHeader');
    });

    it('should include cost amount for single selection with resolved allocation', () => {
      const costAllocation: CostAllocation = { id: 'ca-1', cost: 500, wbsCostAllocations: [] } as any;
      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const text = component.headerText();
      expect(text).toContain('$500.00');
    });

    it('should use default symbol when currencySymbol not set', () => {
      const costAllocation: CostAllocation = { id: 'ca-1', cost: 250, wbsCostAllocations: [] } as any;
      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);
      component.currencySymbol.set('$');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const text = component.headerText();
      expect(text).toContain('$250.00');
    });

    it('should handle fallback when cost allocation is not resolved', () => {
      const costAllocation: CostAllocation = { id: 'ca-99', cost: 300, wbsCostAllocations: [] } as any;
      mockCloseoutFacade.costAllocations.mockReturnValue([]);

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const text = component.headerText();
      expect(text).toContain('$300.00');
    });
  });

  describe('percentageTotalDisplay computed property', () => {
    it('should return 0% when no selections exist', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);
      fixture.detectChanges();

      const display = component.percentageTotalDisplay();
      expect(display.value).toBe(0);
      expect(display.text).toBe('0.000%');
    });

    it('should return 0% when activeTabId is not set', () => {
      component.activeTabId.set(null);
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);
      fixture.detectChanges();

      const display = component.percentageTotalDisplay();
      expect(display.value).toBe(0);
      expect(display.text).toBe('0.000%');
    });

    it('should calculate single allocation percentage', () => {
      const wbsAllocation: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test',
        categoryId: '1',
        allocatedPercentage: 75,
        allocatedCost: 0,
        containsTakeoffs: false,
      };
      const costAllocation: CostAllocation = {
        id: 'ca-1',
        cost: 0,
        wbsCostAllocations: [wbsAllocation],
      } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const display = component.percentageTotalDisplay();
      expect(display.value).toBe(75);
      expect(display.text).toBe('75.000%');
    });

    it('should return "multipleValues" when multiple selections have different percentages', () => {
      const wbsAllocation1: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 50,
        allocatedCost: 0,
        containsTakeoffs: false,
      };
      const wbsAllocation2: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 75,
        allocatedCost: 0,
        containsTakeoffs: false,
      };
      const ca1: CostAllocation = { id: 'ca-1', cost: 0, wbsCostAllocations: [wbsAllocation1] } as any;
      const ca2: CostAllocation = { id: 'ca-2', cost: 0, wbsCostAllocations: [wbsAllocation2] } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([ca1, ca2]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [ca1, ca2]);
      fixture.detectChanges();

      const display = component.percentageTotalDisplay();
      expect(display.value).toBeNull();
      expect(display.text).toContain('multipleValues');
    });

    it('should return same percentage when all selections have same percentage', () => {
      const wbsAllocation1: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 50,
        allocatedCost: 0,
        containsTakeoffs: false,
      };
      const wbsAllocation2: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 50,
        allocatedCost: 0,
        containsTakeoffs: false,
      };
      const ca1: CostAllocation = { id: 'ca-1', cost: 0, wbsCostAllocations: [wbsAllocation1] } as any;
      const ca2: CostAllocation = { id: 'ca-2', cost: 0, wbsCostAllocations: [wbsAllocation2] } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([ca1, ca2]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [ca1, ca2]);
      fixture.detectChanges();

      const display = component.percentageTotalDisplay();
      expect(display.value).toBe(50);
      expect(display.text).toBe('50.000%');
    });
  });

  describe('costTotalDisplay computed property', () => {
    it('should return empty string when selection count is not exactly one', () => {
      fixture.componentRef.setInput('selectedCostAllocations', []);
      fixture.detectChanges();

      expect(component.costTotalDisplay()).toBe('');
    });

    it('should return empty string when activeTabId is not set', () => {
      component.activeTabId.set(null);
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-1' } as CostAllocation]);
      fixture.detectChanges();

      expect(component.costTotalDisplay()).toBe('');
    });

    it('should calculate total allocated cost for single selection', () => {
      const wbsAllocation1: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 0,
        allocatedCost: 200,
        containsTakeoffs: false,
      };
      const wbsAllocation2: WbsCostAllocation = {
        tagId: 'tag-2',
        tagName: 'Test 2',
        categoryId: '1',
        allocatedPercentage: 0,
        allocatedCost: 300,
        containsTakeoffs: false,
      };
      const costAllocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [wbsAllocation1, wbsAllocation2],
      } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const display = component.costTotalDisplay();
      expect(display).toBe('$500.00');
    });

    it('should filter allocations by active category ID', () => {
      const wbsAllocation1: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 0,
        allocatedCost: 200,
        containsTakeoffs: false,
      };
      const wbsAllocation2: WbsCostAllocation = {
        tagId: 'tag-2',
        tagName: 'Test 2',
        categoryId: '2',
        allocatedPercentage: 0,
        allocatedCost: 300,
        containsTakeoffs: false,
      };
      const costAllocation: CostAllocation = {
        id: 'ca-1',
        cost: 1000,
        wbsCostAllocations: [wbsAllocation1, wbsAllocation2],
      } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const display = component.costTotalDisplay();
      expect(display).toBe('$200.00');
    });

    it('should use fallback when allocation is not resolved from store', () => {
      const wbsAllocation: WbsCostAllocation = {
        tagId: 'tag-1',
        tagName: 'Test 1',
        categoryId: '1',
        allocatedPercentage: 0,
        allocatedCost: 150,
        containsTakeoffs: false,
      };
      const costAllocation: CostAllocation = {
        id: 'ca-99',
        cost: 1000,
        wbsCostAllocations: [wbsAllocation],
      } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const display = component.costTotalDisplay();
      expect(display).toBe('$150.00');
    });

    it('should calculate total allocated cost for single selection from store allocation', () => {
      const wbsAllocation = {
        tagId: 'tag-1',
        allocatedCost: 250.5,
        categoryId: '1',
      };
      const costAllocation: CostAllocation = {
        id: 'ca-4',
        cost: 2000,
        wbsCostAllocations: [wbsAllocation as any],
      } as any;

      mockCloseoutFacade.costAllocations.mockReturnValue([costAllocation]);
      component.activeTabId.set('area');

      fixture.componentRef.setInput('selectedCostAllocations', [costAllocation]);
      fixture.detectChanges();

      const display = component.costTotalDisplay();
      expect(display).toContain('250.50');
    });
  });

  describe('Uncovered code path testing', () => {
    it('should test getSharedAllocatedPercentage return value formatting', () => {
      const multiAllocs: CostAllocation[] = [
        { id: 'ca-1', wbsCostAllocations: [{ tagId: 'tag-x', allocatedPercentage: 33.33 } as any] } as any,
        { id: 'ca-2', wbsCostAllocations: [{ tagId: 'tag-x', allocatedPercentage: 33.33 } as any] } as any,
      ];
      component.activeTabId.set('area');
      const result = (component as any).getSharedAllocatedPercentage(multiAllocs, 'tag-x');
      expect(result).toBe(33.33);
    });

    it('should test getTabsFromEstimateWbs with single tree', () => {
      mockHcuiEstimatesApi.estimateWbsTreeList = signal([mockWbsTrees[0]]) as any;
      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const tabs = (newFixture.componentInstance as any).getTabsFromEstimateWbs();
      expect(tabs.length).toBe(1);
      expect(tabs[0].labelKey).toContain('treeNames');
    });

    it('should test getTranslationKey with special characters', () => {
      const key1 = (component as any).getTranslationKey('Work Breakdown');
      expect(key1).toBe('workBreakdownStructure.treeNames.Work Breakdown');

      const key2 = (component as any).getTranslationKey('Custom Name');
      expect(key2).toContain('Custom Name');
    });

    it('should ensure resolveSelectedAllocations handles empty store', () => {
      mockCloseoutFacade.costAllocations.mockReturnValue([]);
      const input: CostAllocation[] = [{ id: 'ca-999', cost: 1500, wbsCostAllocations: [] } as any];
      const result = (component as any).resolveSelectedAllocations(input);
      expect(result[0].id).toBe('ca-999');
      expect(result[0].cost).toBe(1500);
    });

    it('should trigger applyColumnVisibility when selectedCostAllocations changes', () => {
      const spy = jest.spyOn(component as any, 'applyColumnVisibility');
      fixture.componentRef.setInput('selectedCostAllocations', [{ id: 'ca-new' } as any]);
      fixture.detectChanges();
      // Effect should trigger the method
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  // 'deletedTagId' is intentionally absent from mockWbsNodes, so wbsApi.wbsNodesList() treats it as soft-deleted.
  // 'node-1' is in mockWbsNodes with treeId '1' (area tab), so it is always treated as active.
  describe('onRowUpdating — soft-deleted WBS', () => {
    it('should update ALL costs when all selected costs have pre-existing allocation to deleted tag', () => {
      const cost1: CostAllocation = {
        id: 'cost-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'deletedTagId',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Deleted',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      const cost2: CostAllocation = {
        id: 'cost-2',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'deletedTagId',
            allocatedPercentage: 20,
            allocatedCost: 200,
            tagName: 'Deleted',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [cost1, cost2]);
      mockCloseoutFacade.costAllocations.mockReturnValue([cost1, cost2]);

      component['onRowUpdating']({
        oldData: { tagId: 'deletedTagId', allocatedPercentage: 25 },
        newData: { allocatedPercentage: 50 },
      });

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates.length).toBe(2);
      expect(updates.some((u: any) => u.costAllocationId === 'cost-1')).toBe(true);
      expect(updates.some((u: any) => u.costAllocationId === 'cost-2')).toBe(true);
    });

    it('should update ONLY costs with pre-existing allocation when partial assignment to deleted tag', () => {
      const cost1: CostAllocation = {
        id: 'cost-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'deletedTagId',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Deleted',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      const cost2: CostAllocation = {
        id: 'cost-2',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 50,
            allocatedCost: 500,
            tagName: 'Floor 1',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [cost1, cost2]);
      mockCloseoutFacade.costAllocations.mockReturnValue([cost1, cost2]);

      component['onRowUpdating']({
        oldData: { tagId: 'deletedTagId', allocatedPercentage: 30 },
        newData: { allocatedPercentage: 50 },
      });

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates.length).toBe(1);
      expect(updates[0].costAllocationId).toBe('cost-1');
    });

    it('should NOT apply partial filter for active (non-deleted) tags', () => {
      const cost1: CostAllocation = {
        id: 'cost-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'node-1',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Floor 1',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      const cost2: CostAllocation = {
        id: 'cost-2',
        cost: 1000,
        wbsCostAllocations: [],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [cost1, cost2]);
      mockCloseoutFacade.costAllocations.mockReturnValue([cost1, cost2]);

      component['onRowUpdating']({
        oldData: { tagId: 'node-1', allocatedPercentage: 30 },
        newData: { allocatedPercentage: 50 },
      });

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates.length).toBe(2);
    });

    it('should update single-select cost with deleted WBS tag', () => {
      const cost1: CostAllocation = {
        id: 'cost-1',
        cost: 1000,
        wbsCostAllocations: [
          {
            tagId: 'deletedTagId',
            allocatedPercentage: 30,
            allocatedCost: 300,
            tagName: 'Deleted',
            categoryId: '1',
            containsTakeoffs: false,
          },
        ],
      } as any;
      fixture.componentRef.setInput('selectedCostAllocations', [cost1]);
      mockCloseoutFacade.costAllocations.mockReturnValue([cost1]);

      component['onRowUpdating']({
        oldData: { tagId: 'deletedTagId', allocatedPercentage: 30 },
        newData: { allocatedPercentage: 50 },
      });

      const [[updates]] = mockCloseoutFacade.updateCostAllocation.mock.calls;
      expect(updates.length).toBe(1);
      expect(updates[0].costAllocationId).toBe('cost-1');
    });
  });

  describe('hasWbsTags', () => {
    it('should return false when activeTabId is null', () => {
      component.activeTabId.set(null);
      expect(component.hasWbsTags()).toBe(false);
    });

    it('should return false when activeTabId does not match any tree', () => {
      component.activeTabId.set('nonExistentTab');
      expect(component.hasWbsTags()).toBe(false);
    });

    it('should return true when the active tree has at least one node', () => {
      component.activeTabId.set('area');
      // mockWbsNodes contains nodes with treeId '1' which maps to 'area'
      expect(component.hasWbsTags()).toBe(true);
    });

    it('should return false when the active tree has no nodes', () => {
      mockWbsApi.wbsNodesList = signal([]) as any;
      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.activeTabId.set('area');
      expect(newComponent.hasWbsTags()).toBe(false);
    });

    it('should return false when nodes exist only for a different tree', () => {
      component.activeTabId.set('phase');
      // Remove all phase nodes (treeId '2'), keep only area nodes (treeId '1')
      mockWbsApi.wbsNodesList = signal(mockWbsNodes.filter((n) => n.treeId === '1')) as any;
      const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.activeTabId.set('phase');
      expect(newComponent.hasWbsTags()).toBe(false);
    });

    it('should return true when switching tabs to a tree that has nodes', () => {
      component.activeTabId.set('phase');
      // mockWbsNodes has node-3 with treeId '2' (phase)
      expect(component.hasWbsTags()).toBe(true);
    });
  });
});
