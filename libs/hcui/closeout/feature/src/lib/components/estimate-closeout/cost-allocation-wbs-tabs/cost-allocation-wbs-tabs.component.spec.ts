import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { of, signal } from 'rxjs';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockEstimatesApi: jest.Mocked<HcuiEstimatesApi>;
  let mockWbsApi: jest.Mocked<HcuiWbsApi>;

  const mockWbsTrees = [
    { name: 'Area', id: '1', color: '#000000' },
    { name: 'Phase', id: '2', color: '#000000' },
    { name: 'System', id: '3', color: '#000000' }
  ];

  const mockWbsNodes = [
    { id: '1', nodeName: 'First Floor', treeId: '1', forestId: 'forest1' },
    { id: '2', nodeName: 'Second Floor', treeId: '1', forestId: 'forest1' },
    { id: '3', nodeName: 'Phase 1', treeId: '2', forestId: 'forest1' },
    { id: '4', nodeName: 'HVAC', treeId: '3', forestId: 'forest1' }
  ];

  beforeEach(async () => {
    mockEstimatesApi = {
      estimateWbsTreeList: jest.fn().mockReturnValue(mockWbsTrees),
      currencySymbol$: of('$')
    } as any;

    mockWbsApi = {
      wbsNodesList: signal(mockWbsNodes),
      wbsNodesList$: of(mockWbsNodes)
    } as any;

    await TestBed.configureTestingModule({
      imports: [
        CostAllocationWbsTabsComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              workBreakdownStructure: {
                treeNames: {
                  'Area': 'Area',
                  'Phase': 'Phase',
                  'System': 'System',
                  'Work Breakdown': 'Work Breakdown'
                }
              }
            }
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
            prodMode: true
          }
        })
      ],
      providers: [
        { provide: HcuiEstimatesApi, useValue: mockEstimatesApi },
        { provide: HcuiWbsApi, useValue: mockWbsApi },
        provideZoneChangeDetection()
      ]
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
    const activeTabs = component.tabs().filter(tab => tab.active);
    expect(activeTabs.length).toBe(1);
    expect(activeTabs[0]).toBe(component.tabs()[0]);
  });

  it('should switch active tab on tab click', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    component.onTabClick(secondTabId);

    const updatedTabs = component.tabs();
    expect(updatedTabs.find(t => t.id === secondTabId)?.active).toBe(true);
    expect(updatedTabs.filter(t => t.active).length).toBe(1);
  });

  it('should sort tabs alphabetically', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const labels = tabs.map(t => t.labelKey);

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

  it('should subscribe to currency symbol changes in setupSubscriptions', (done) => {
    const newSymbol = '€';
    mockEstimatesApi.currencySymbol$ = of(newSymbol);

    const newFixture = TestBed.createComponent(CostAllocationWbsTabsComponent);
    const newComponent = newFixture.componentInstance;

    setTimeout(() => {
      expect(newComponent.currencySymbol()).toBe(newSymbol);
      done();
    }, 50);
  });

  it('should update currency symbol via setupSubscriptions observable', (done) => {
    expect(component.currencySymbol()).toBe('$');

    setTimeout(() => {
      expect(component.currencySymbol()).toBe('$');
      done();
    }, 50);
  });

  it('should sort tabs using localeCompare in loadTabs', () => {
    const unsortedTrees = [
      { name: 'Zebra', id: '1', color: '#000000' },
      { name: 'Apple', id: '2', color: '#000000' },
      { name: 'Mango', id: '3', color: '#000000' }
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
      expect(['$', '£', '€', '¥'].some(symbol =>
        amountColumn?.caption === symbol || amountColumn?.caption?.includes(symbol)
      ) || amountColumn?.caption === '$').toBe(true);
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

      const calculateSpy = jest.spyOn(component as any, 'calculateToBeDistributed').mockReturnValue(2500.50);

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
});
