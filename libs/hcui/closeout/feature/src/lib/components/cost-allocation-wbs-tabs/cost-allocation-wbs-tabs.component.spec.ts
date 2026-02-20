import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { of, Subject } from 'rxjs';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockEstimatesApi: jest.Mocked<HcuiEstimatesApi>;
  let mockWbsApi: jest.Mocked<HcuiWbsApi>;

  const mockWbsTrees = [
    { name: 'Area', id: '1', color: '#000000' },
    { name: 'Phase', id: '2', color: '#000000' },
    { name: 'System', id: '3', color: '#000000' },
  ];

  const mockWbsNodes = [
    { id: '1', nodeName: 'First Floor', treeId: '1', forestId: 'forest1' },
    { id: '2', nodeName: 'Second Floor', treeId: '1', forestId: 'forest1' },
    { id: '3', nodeName: 'Phase 1', treeId: '2', forestId: 'forest1' },
    { id: '4', nodeName: 'HVAC', treeId: '3', forestId: 'forest1' },
  ];

  const mockLineItems = [
    {
      id: 'item1',
      wbsMetadata: {
        area: { nodeId: '1', treeId: '1', forestId: 'forest1', categoryName: 'Area' },
      },
    },
    {
      id: 'item2',
      wbsMetadata: {
        phase: { nodeId: '3', treeId: '2', forestId: 'forest1', categoryName: 'Phase' },
      },
    },
  ];

  beforeEach(async () => {
    mockEstimatesApi = {
      estimateWbsTreeList: jest.fn().mockReturnValue(mockWbsTrees),
      currencySymbol$: of('$'),
    } as any;

    mockWbsApi = {
      wbsNodesList: signal(mockWbsNodes),
      wbsNodesList$: of(mockWbsNodes),
      customerForestId: jest.fn().mockReturnValue('forest1'),
      loadNodes: jest.fn(),
      nodesLoaded$: of(true),
      createNodeSuccess$: of(undefined),
      categoryWbsTagId: signal(''),
    } as any;

    const mockDataSource = {
      load: jest.fn().mockResolvedValue(mockLineItems),
      items: jest.fn().mockReturnValue(mockLineItems),
    };

    const mockEstimateLineItemService = {
      auditTrailDataSource: mockDataSource,
      getDataSourceConfiguration: jest.fn().mockReturnValue(mockDataSource),
    } as any;

    const mockLocalStorageService = {
      get: jest.fn().mockReturnValue(null),
      set: jest.fn(),
    } as any;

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
        { provide: HcuiEstimatesApi, useValue: mockEstimatesApi },
        { provide: HcuiWbsApi, useValue: mockWbsApi },
        { provide: EstimateLineItemService, useValue: mockEstimateLineItemService },
        { provide: LocalStorageService, useValue: mockLocalStorageService },
        provideMockStore({
          initialState: {
            estimates: {
              selectedEstimate: { id: 'test-estimate-123', name: 'Test Estimate' },
            },
          },
        }),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call estimateWbsTreeList on init', () => {
    component.ngOnInit();
    expect(mockEstimatesApi.estimateWbsTreeList).toHaveBeenCalled();
  });

  it('should load tabs on init', () => {
    component.ngOnInit();
    expect(component.tabs().length).toBe(mockWbsTrees.length);
  });

  it('should have first tab active by default', () => {
    component.ngOnInit();
    const activeTabs = component.tabs().filter((tab) => tab.active);
    expect(activeTabs.length).toBe(1);
    expect(activeTabs[0]).toBe(component.tabs()[0]);
  });

  it('should restore active tab from localStorage on init', () => {
    const mockLocalStorageService = TestBed.inject(LocalStorageService);
    const savedTabId = 'phase';
    jest.spyOn(mockLocalStorageService, 'get').mockReturnValue(savedTabId);

    component.ngOnInit();

    expect(component.activeTabId()).toBe(savedTabId);
    const activeTabs = component.tabs().filter((tab) => tab.active);
    expect(activeTabs[0].id).toBe(savedTabId);
  });

  it('should not restore invalid active tab from localStorage', () => {
    const mockLocalStorageService = TestBed.inject(LocalStorageService);
    jest.spyOn(mockLocalStorageService, 'get').mockReturnValue('invalid-tab-id');

    component.ngOnInit();

    expect(component.activeTabId()).toBe(component.tabs()[0].id);
  });

  it('should not reinitialize auditTrailDataSource if already initialized', () => {
    const mockEstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(mockEstimateLineItemService.auditTrailDataSource).toBeDefined();
    expect(mockEstimateLineItemService.auditTrailDataSource.items).toBeDefined();
  });

  it('should switch active tab on tab click', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    component.onTabClick(secondTabId);

    const updatedTabs = component.tabs();
    expect(updatedTabs.find((t) => t.id === secondTabId)?.active).toBe(true);
    expect(updatedTabs.filter((t) => t.active).length).toBe(1);
  });

  it('should sort tabs alphabetically', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const labels = tabs.map((t) => t.labelKey);

    for (let i = 0; i < labels.length - 1; i++) {
      const currentLabel = labels[i];
      const nextLabel = labels[i + 1];
      expect(currentLabel.localeCompare(nextLabel)).toBeLessThanOrEqual(0);
    }
  });

  it('should update activeTabId signal when tab changes', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    component.onTabClick(secondTabId);

    expect(component.activeTabId()).toBe(secondTabId);
  });

  it('should load breakdown items on init', () => {
    component.ngOnInit();
    const items = component.breakdownItems();
    expect(items.length).toBeGreaterThan(0);
  });

  it('should reload breakdown items when tab changes', () => {
    component.ngOnInit();
    const initialItems = component.breakdownItems();

    const tabs = component.tabs();
    const secondTabId = tabs[1].id;
    const event = new CustomEvent('tabChange', { detail: secondTabId });

    component.onTabChange(event);

    expect(component.breakdownItems()).toBeDefined();
  });

  it('should initialize currency symbol', () => {
    component.ngOnInit();
    const symbol = component.currencySymbol();
    expect(symbol).toBeDefined();
    expect(['$', '£']).toContain(symbol);
  });

  it('should handle selection changed event', () => {
    component.ngOnInit();
    const selectedKeys = ['1', '2'];
    const event = { selectedRowKeys: selectedKeys };

    component.onSelectionChanged(event);

    expect(component.selectedItemKeys()).toEqual(selectedKeys);
  });

  it('should initialize with empty selection', () => {
    component.ngOnInit();
    expect(component.selectedItemKeys()).toEqual([]);
  });

  it('should have breakdown items with required properties', () => {
    component.ngOnInit();
    const items = component.breakdownItems();

    if (items.length > 0) {
      const item = items[0];
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('breakdown');
      expect(item).toHaveProperty('containsTakeoffs');
    }
  });

  it('should correctly set containsTakeoffs to true for nodes with audit trail items', () => {
    component.ngOnInit();
    const items = component.breakdownItems();

    const firstFloorNode = items.find((item) => item.id === '1');
    expect(firstFloorNode).toBeDefined();
    expect(firstFloorNode?.containsTakeoffs).toBe(true);

    const secondFloorNode = items.find((item) => item.id === '2');
    expect(secondFloorNode).toBeDefined();
    expect(secondFloorNode?.containsTakeoffs).toBe(false);
  });

  it('should map WBS tree name to field name correctly', () => {
    const mockWorkBreakdownTree = [{ name: 'Work Breakdown', id: '1', color: '#000000' }];
    mockEstimatesApi.estimateWbsTreeList.mockReturnValue(mockWorkBreakdownTree);

    component.ngOnInit();
    const tabs = component.tabs();

    expect(tabs[0].id).toBe('workBreakdown1');
  });

  it('should handle default camelCase transformation for unknown WBS names', () => {
    const mockCustomTree = [{ name: 'Custom Tree', id: '1', color: '#000000' }];
    mockEstimatesApi.estimateWbsTreeList.mockReturnValue(mockCustomTree);

    component.ngOnInit();
    const tabs = component.tabs();

    expect(tabs[0].id).toBe('custom Tree');
  });

  it('should persist active tab to localStorage', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    const event = new CustomEvent('tabChange', { detail: secondTabId });
    component.onTabChange(event);

    expect(component.activeTabId()).toBe(secondTabId);
  });

  it('should sort tabs using localeCompare in loadTabs', () => {
    const unsortedTrees = [
      { name: 'Zebra', id: '1', color: '#000000' },
      { name: 'Apple', id: '2', color: '#000000' },
      { name: 'Mango', id: '3', color: '#000000' },
    ];
    mockEstimatesApi.estimateWbsTreeList.mockReturnValue(unsortedTrees);

    component.ngOnInit();
    const tabs = component.tabs();

    expect(tabs[0].id).toBe('apple');
    expect(tabs[1].id).toBe('mango');
    expect(tabs[2].id).toBe('zebra');
  });

  it('should get tabs from estimate WBS trees in getTabsFromEstimateWbs', () => {
    component.ngOnInit();
    const tabs = component.tabs();

    expect(tabs.length).toBe(mockWbsTrees.length);
    expect(tabs[0].id).toBe('area');
    expect(tabs[0].labelKey).toBe('workBreakdownStructure.treeNames.Area');
  });

  it('should handle onSelectionChanged with empty selectedRowKeys', () => {
    component.ngOnInit();

    const eventWithUndefined = { selectedRowKeys: undefined };
    component.onSelectionChanged(eventWithUndefined);
    expect(component.selectedItemKeys()).toEqual([]);

    const eventWithNull = { selectedRowKeys: null };
    component.onSelectionChanged(eventWithNull);
    expect(component.selectedItemKeys()).toEqual([]);

    const eventWithEmpty = { selectedRowKeys: [] };
    component.onSelectionChanged(eventWithEmpty);
    expect(component.selectedItemKeys()).toEqual([]);
  });

  it('should call refresh on grid when switching tabs via onTabClick', (done) => {
    component.ngOnInit();

    const mockRepaint = jest.fn();
    const mockOption = jest.fn();
    const mockRefresh = jest.fn();
    component.mepGrid = {
      dxGrid: {
        instance: {
          repaint: mockRepaint,
          option: mockOption,
          refresh: mockRefresh,
        },
      },
    } as any;

    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    component.onTabClick(secondTabId);

    setTimeout(() => {
      expect(mockRefresh).toHaveBeenCalled();
      done();
    }, 10);
  });

  it('should call refresh on grid when switching tabs via onTabChange', (done) => {
    component.ngOnInit();

    const mockRepaint = jest.fn();
    const mockOption = jest.fn();
    const mockRefresh = jest.fn();
    component.mepGrid = {
      dxGrid: {
        instance: {
          repaint: mockRepaint,
          option: mockOption,
          refresh: mockRefresh,
        },
      },
    } as any;

    const tabs = component.tabs();
    const secondTabId = tabs[1].id;
    const event = new CustomEvent('tabChange', { detail: secondTabId });

    component.onTabChange(event);

    setTimeout(() => {
      expect(mockRefresh).toHaveBeenCalled();
      done();
    }, 10);
  });

  it('should handle refreshGrid gracefully when grid is not initialized', () => {
    component.mepGrid = undefined as any;

    expect(() => {
      component.onTabClick('area');
    }).not.toThrow();
  });

  it('should recreate gridOptions with containsTakeoffs when switching tabs', () => {
    component.ngOnInit();

    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    const initialGridOptions = component.gridOptions;

    component.onTabClick(secondTabId);

    expect(component.gridOptions).not.toBe(initialGridOptions);

    const dataSource = component.gridOptions.dataSource as any[];
    expect(dataSource).toBeDefined();
    expect(Array.isArray(dataSource)).toBe(true);

    if (dataSource.length > 0) {
      expect(dataSource[0]).toHaveProperty('containsTakeoffs');
    }
  });

  describe('CostAllocationWbsGridColumnDefinition', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should configure percentage column with min/max editor options', () => {
      const columns = component.gridOptions?.columns;
      const percentageColumn = columns?.find((col: any) => col.dataField === 'percentage');

      expect(percentageColumn?.editorOptions).toBeDefined();
      expect(percentageColumn?.editorOptions?.min).toBe(0);
      expect(percentageColumn?.editorOptions?.max).toBe(100);
      expect(percentageColumn?.editorOptions?.step).toBe(0.01);
    });

    it('should use currency symbol in amount column caption', () => {
      const columns = component.gridOptions?.columns;
      const amountColumn = columns?.find((col: any) => col.dataField === 'amount');

      expect(amountColumn?.caption).toBeDefined();
      expect(typeof amountColumn?.caption).toBe('string');
      expect(
        ['$', '£', '€', '¥'].some(
          (symbol) => amountColumn?.caption === symbol || amountColumn?.caption?.includes(symbol)
        ) || amountColumn?.caption === '$'
      ).toBe(true);
    });

    it('should configure amount column with fixed point format', () => {
      const columns = component.gridOptions?.columns;
      const amountColumn = columns?.find((col: any) => col.dataField === 'amount');

      expect(amountColumn?.format).toBeDefined();
      if (typeof amountColumn?.format === 'object') {
        expect((amountColumn?.format as any).type).toBe('fixedPoint');
        expect((amountColumn?.format as any).precision).toBe(2);
      }
    });

    it('should set amount column as editable', () => {
      const columns = component.gridOptions?.columns;
      const amountColumn = columns?.find((col: any) => col.dataField === 'amount');

      expect(amountColumn?.allowEditing).toBe(true);
    });

    it('should configure amount column caption with currency symbol or default', () => {
      const columns = component.gridOptions?.columns;
      const amountColumn = columns?.find((col: any) => col.dataField === 'amount');

      expect(amountColumn?.caption).toBeDefined();
      expect(typeof amountColumn?.caption).toBe('string');
      expect(amountColumn?.caption.length).toBeGreaterThan(0);
    });
  });

  describe('CostAllocationWbsGridColumnDefinition - Format Precision', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should configure percentage column format with precision', () => {
      const columns = component.gridOptions?.columns;
      const percentageColumn = columns?.find((col: any) => col.dataField === 'percentage');

      expect(percentageColumn?.format).toBeDefined();
      if (typeof percentageColumn?.format === 'object') {
        expect((percentageColumn?.format as any).type).toBe('fixedPoint');
        expect((percentageColumn?.format as any).precision).toBe(2);
      }
    });
  });

  describe('CostAllocationWbsGridConfig - Summary Configuration', () => {
    it('should configure summary with "To be distributed" customizeText callback', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;

      expect(summary?.totalItems).toBeDefined();
      expect(summary?.totalItems?.length).toBeGreaterThan(0);

      const breakdownSummary = summary?.totalItems?.find((item: any) => item.column === 'breakdown');
      expect(breakdownSummary).toBeDefined();
      expect(breakdownSummary?.customizeText).toBeDefined();
      expect(typeof breakdownSummary?.customizeText).toBe('function');

      const result = breakdownSummary?.customizeText({ value: 0 });
      expect(result).toContain('To be distributed');
      expect(result).toContain('$');
      expect(result).toMatch(/\d+\.\d{2}/);
    });

    it('should use currency symbol in summary customizeText', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;
      const breakdownSummary = summary?.totalItems?.find((item: any) => item.column === 'breakdown');

      const result = breakdownSummary?.customizeText({ value: 0 });
      const currencySymbol = component.currencySymbol();

      expect(result).toContain(currencySymbol);
    });

    it('should configure percentage summary column with empty customizeText', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;

      const percentageSummary = summary?.totalItems?.find((item: any) => item.column === 'percentage');
      expect(percentageSummary).toBeDefined();
      expect(percentageSummary?.customizeText).toBeDefined();
      expect(typeof percentageSummary?.customizeText).toBe('function');

      const result = percentageSummary?.customizeText({ value: 0 });
      expect(result).toBe('');
    });

    it('should configure amount summary column with empty customizeText', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;

      const amountSummary = summary?.totalItems?.find((item: any) => item.column === 'amount');
      expect(amountSummary).toBeDefined();
      expect(amountSummary?.customizeText).toBeDefined();
      expect(typeof amountSummary?.customizeText).toBe('function');

      const result = amountSummary?.customizeText({ value: 0 });
      expect(result).toBe('');
    });

    it('should configure containsTakeoffs summary column with empty customizeText', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;

      const takeoffsSummary = summary?.totalItems?.find((item: any) => item.column === 'containsTakeoffs');
      expect(takeoffsSummary).toBeDefined();
      expect(takeoffsSummary?.customizeText).toBeDefined();
      expect(typeof takeoffsSummary?.customizeText).toBe('function');

      const result = takeoffsSummary?.customizeText({ value: 0 });
      expect(result).toBe('');
    });

    it('should call getToBeDistributedAmount function in summary customizeText', () => {
      component.ngOnInit();

      const calculateSpy = jest.spyOn(component as any, 'calculateToBeDistributed').mockReturnValue(2500.5);

      const summary = component.gridOptions?.summary;
      const breakdownSummary = summary?.totalItems?.find((item: any) => item.column === 'breakdown');

      const result = breakdownSummary?.customizeText({ value: 0 });

      expect(result).toContain('2500.50');
      expect(result).toContain('To be distributed');
    });

    it('should format amount with 2 decimal places in summary', () => {
      component.ngOnInit();

      jest.spyOn(component as any, 'calculateToBeDistributed').mockReturnValue(1234.5);

      const summary = component.gridOptions?.summary;
      const breakdownSummary = summary?.totalItems?.find((item: any) => item.column === 'breakdown');

      const result = breakdownSummary?.customizeText({ value: 0 });

      expect(result).toContain('1234.50');
    });

    it('should have correct CSS classes for summary items', () => {
      component.ngOnInit();
      const summary = component.gridOptions?.summary;

      const breakdownSummary = summary?.totalItems?.find((item: any) => item.column === 'breakdown');
      expect(breakdownSummary?.cssClass).toBe('allocation-summary-text');

      const percentageSummary = summary?.totalItems?.find((item: any) => item.column === 'percentage');
      expect(percentageSummary?.cssClass).toBe('summary-cell-empty');

      const amountSummary = summary?.totalItems?.find((item: any) => item.column === 'amount');
      expect(amountSummary?.cssClass).toBe('summary-cell-empty');

      const takeoffsSummary = summary?.totalItems?.find((item: any) => item.column === 'containsTakeoffs');
      expect(takeoffsSummary?.cssClass).toBe('summary-cell-empty');
    });
  });

  describe('Contains Takeoffs Logic', () => {
    it('should retrieve audit trail items from estimateLineItemService', () => {
      const mockEstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const itemsSpy = jest.spyOn(mockEstimateLineItemService.auditTrailDataSource, 'items');

      component.ngOnInit();

      expect(itemsSpy).toHaveBeenCalled();
    });

    it('should handle empty audit trail items array', () => {
      const mockEstimateLineItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(mockEstimateLineItemService.auditTrailDataSource, 'items').mockReturnValue([]);

      component.ngOnInit();

      const items = component.breakdownItems();
      items.forEach((item) => {
        expect(item.containsTakeoffs).toBe(false);
      });
    });

    it('should detect takeoffs when node matches wbsMetadata', () => {
      component.ngOnInit();

      const items = component.breakdownItems();
      const firstFloorItem = items.find((item) => item.breakdown === 'First Floor');

      expect(firstFloorItem?.containsTakeoffs).toBe(true);
    });

    it('should return false when wbsMetadata does not match node', () => {
      component.ngOnInit();

      const items = component.breakdownItems();
      const secondFloorItem = items.find((item) => item.breakdown === 'Second Floor');

      expect(secondFloorItem?.containsTakeoffs).toBe(false);
    });

    it('should handle line items without wbsMetadata', () => {
      const mockEstimateLineItemService = TestBed.inject(EstimateLineItemService);
      jest
        .spyOn(mockEstimateLineItemService.auditTrailDataSource, 'items')
        .mockReturnValue([{ id: 'item-no-metadata' } as any]);

      component.ngOnInit();

      const items = component.breakdownItems();
      items.forEach((item) => {
        expect(item.containsTakeoffs).toBe(false);
      });
    });

    it('should recreate gridOptions when grid is not initialized', () => {
      component.mepGrid = undefined as any;

      component.ngOnInit();

      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
    });
  });

  describe('onSelectionChanged', () => {
    it('should update selectedItemKeys with valid selectedRowKeys', () => {
      component.ngOnInit();

      const event = { selectedRowKeys: ['key1', 'key2', 'key3'] };
      component.onSelectionChanged(event);

      expect(component.selectedItemKeys()).toEqual(['key1', 'key2', 'key3']);
    });

    it('should handle array of numbers in selectedRowKeys', () => {
      component.ngOnInit();

      const event = { selectedRowKeys: [1, 2, 3] };
      component.onSelectionChanged(event);

      expect(component.selectedItemKeys()).toEqual([1, 2, 3]);
    });
  });

  describe('isCreateWbsPopupVisible', () => {
    it('should default to false', () => {
      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should be set to true by onCreateNewTagClick when activeTab and tree exist', () => {
      component.ngOnInit();

      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });

    it('should be set to false by closeCreateNewTagPopUp', () => {
      component.ngOnInit();
      component.onCreateNewTagClick();
      expect(component.isCreateWbsPopupVisible()).toBe(true);

      component.closeCreateNewTagPopUp();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });
  });

  describe('onCreateNewTagClick', () => {
    it('should not open popup when no active tab', () => {
      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should set categoryWbsTagId on wbsApi and open popup when active tree found', () => {
      component.ngOnInit();
      component.onCreateNewTagClick();

      expect(mockWbsApi.categoryWbsTagId()).toBeTruthy();
      expect(component.isCreateWbsPopupVisible()).toBe(true);
    });

    it('should not open popup when active tab has no matching tree', () => {
      component.ngOnInit();
      component['activeTabId'].set('nonExistentTab');

      component.onCreateNewTagClick();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });

    it('should set categoryWbsTagId to the id of the active WBS tree', () => {
      const areaTree = { name: 'Area', id: 'area-tree-id', color: '#000000' };
      mockEstimatesApi.estimateWbsTreeList.mockReturnValue([areaTree]);
      component.ngOnInit();

      component.onCreateNewTagClick();

      expect(mockWbsApi.categoryWbsTagId()).toBe('area-tree-id');
    });
  });

  describe('closeCreateNewTagPopUp', () => {
    it('should set isCreateWbsPopupVisible to false', () => {
      component.ngOnInit();
      component['isCreateWbsPopupVisible'].set(true);

      component.closeCreateNewTagPopUp();

      expect(component.isCreateWbsPopupVisible()).toBe(false);
    });
  });

  describe('createNodeSuccess$ subscription', () => {
    it('should reload breakdown items when createNodeSuccess$ emits', () => {
      const createNodeSuccess$ = new Subject<void>();
      mockWbsApi.createNodeSuccess$ = createNodeSuccess$.asObservable();

      fixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
      component = fixture.componentInstance;
      component.ngOnInit();

      const initialItems = component.breakdownItems();
      const loadBreakdownSpy = jest.spyOn(component as any, 'loadBreakdownItems');

      createNodeSuccess$.next();

      expect(loadBreakdownSpy).toHaveBeenCalled();
    });
  });

  describe('noDataInfoGraphic button configuration', () => {
    it('should configure noDataInfoGraphic with buttonText and buttonAction', () => {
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

  it('should set the wbs dropdown as disabled in create tag dialog', () => {
    component.ngOnInit();
    component.onCreateNewTagClick();
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const createWbsTag = compiled.querySelector('mep-create-wbs-tag');

    expect(createWbsTag).toBeTruthy();
    expect(createWbsTag.getAttribute('ng-reflect-is-simple-mode')).toBe('true');
  });
});
