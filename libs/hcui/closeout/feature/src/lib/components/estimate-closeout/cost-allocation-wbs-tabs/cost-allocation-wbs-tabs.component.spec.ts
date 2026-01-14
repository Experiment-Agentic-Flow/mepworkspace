import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockEstimatesApi: jest.Mocked<HcuiEstimatesApi>;

  const mockWbsTrees = [
    { name: 'Area', id: 1 },
    { name: 'Phase', id: 2 },
    { name: 'System', id: 3 }
  ];

  beforeEach(async () => {
    mockEstimatesApi = {
      estimateWbsTreeList: jest.fn().mockReturnValue(mockWbsTrees)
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
        { provide: HcuiEstimatesApi, useValue: mockEstimatesApi }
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

  it('should switch active tab on tab change', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    const event = new CustomEvent('tabChange', { detail: secondTabId });
    component.onTabChange(event);

    const updatedTabs = component.tabs();
    expect(updatedTabs.find(t => t.id === secondTabId)?.active).toBe(true);
    expect(updatedTabs.filter(t => t.active).length).toBe(1);
  });

  it('should sort tabs alphabetically', () => {
    component.ngOnInit();
    const translatedTabs = component.translatedTabs();
    const labels = translatedTabs.map(t => t.label);
    const sortedLabels = [...labels].sort((a, b) => a.localeCompare(b));
    expect(labels).toEqual(sortedLabels);
  });

  it('should update activeTabId signal when tab changes', () => {
    component.ngOnInit();
    const tabs = component.tabs();
    const secondTabId = tabs[1].id;

    const event = new CustomEvent('tabChange', { detail: secondTabId });
    component.onTabChange(event);

    expect(component.activeTabId()).toBe(secondTabId);
  });
});
