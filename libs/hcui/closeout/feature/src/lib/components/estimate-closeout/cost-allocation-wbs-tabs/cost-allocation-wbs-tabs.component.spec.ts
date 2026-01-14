import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostAllocationWbsTabsComponent } from './cost-allocation-wbs-tabs.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('CostAllocationWbsTabsComponent', () => {
  let component: CostAllocationWbsTabsComponent;
  let fixture: ComponentFixture<CostAllocationWbsTabsComponent>;
  let mockEstimatesApi: jest.Mocked<HcuiEstimatesApi>;

  beforeEach(async () => {
    mockEstimatesApi = {
      // Add mock methods as needed
    } as any;

    await TestBed.configureTestingModule({
      imports: [
        CostAllocationWbsTabsComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              'closeout.costAllocation.tabs': {
                area: 'Area',
                phase: 'Phase',
                system: 'System',
                wbs1: 'WBS 1',
                wbs2: 'WBS 2',
                workBreakdown: 'Work Breakdown'
              }
            }
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en'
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

  it('should load tabs on init', () => {
    component.ngOnInit();
    expect(component.tabs().length).toBeGreaterThan(0);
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
    const tabs = component.tabs();
    const labels = tabs.map(t => t.label);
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
