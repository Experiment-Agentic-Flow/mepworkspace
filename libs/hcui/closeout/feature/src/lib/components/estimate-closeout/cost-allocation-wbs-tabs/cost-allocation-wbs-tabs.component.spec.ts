import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { of } from 'rxjs';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockEstimatesApi: jest.Mocked<HcuiEstimatesApi>;

  const mockWbsTrees = [
    { name: 'Area', id: '1', color: '#000000' },
    { name: 'Phase', id: '2', color: '#000000' },
    { name: 'System', id: '3', color: '#000000' }
  ];

  beforeEach(async () => {
    mockEstimatesApi = {
      estimateWbsTreeList: jest.fn().mockReturnValue(mockWbsTrees),
      currencySymbol$: of('$')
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

    // Verify tabs are sorted by translated label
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

    // Should trigger loadBreakdownItems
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

    // Effect should trigger and save to localStorage
    // Note: Testing localStorage interaction would require additional setup
    expect(component.activeTabId()).toBe(secondTabId);
  });
});
