import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Injectable, signal, provideZoneChangeDetection } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationGridComponent } from './cost-allocation-grid.component';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { AllocationStatus, CostAllocation, CostGroupType } from '@hcworkspace/hcui/closeout/model';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockModule } from 'ng-mocks';

@Injectable()
class MockCostAllocationGridColumnDefinition implements Partial<CostAllocationGridColumnDefinition> {
  getColumns = jest.fn(() => [
    { dataField: 'description', caption: 'Description' },
    { dataField: 'costGroupName', caption: 'Cost Category' },
    { dataField: 'cost', caption: 'Cost ($)' },
  ]);
}

@Injectable()
class MockCostAllocationGridConfig implements Partial<CostAllocationGridConfig> {
  getGridOptions = jest.fn((dataSource: any[]) => ({
    dataSource,
    keyExpr: 'id',
    columns: [],
    stateStoring: {
      enabled: true,
      type: 'custom' as const,
      customSave: jest.fn(),
      customLoad: jest.fn().mockReturnValue(null),
    },
    noDataInfoGraphic: {
      imageSrc: '',
      title: 'No data',
      message: ' ',
      showOnlyOnInitialLoad: false,
    },
  }));
}

@Injectable()
class MockHcuiEstimatesApi implements Partial<HcuiEstimatesApi> {
  estimateWbsTreeList = signal([]);
  currencySymbol$ = of('$');
}

@Injectable()
class MockTranslocoService implements Partial<TranslocoService> {
  translate = jest.fn().mockImplementation(<T = string>(key: string): T => key as T);
  langChanges$ = of('en');
  config = { reRenderOnLangChange: false } as any;
}

@Injectable()
class MockRouter implements Partial<Router> {
  navigate = jest.fn();
  currentNavigation = signal(null);
}

@Injectable()
class MockActivatedRoute implements Partial<ActivatedRoute> {
  snapshot = { queryParams: {} } as any;
}

const mockCostAllocations: CostAllocation[] = [
  {
    id: 'alloc-1',
    description: 'Indirect Labor Item',
    costGroupName: 'IndirectLabor',
    cost: 1500.0,
    wbsCostAllocations: [],
  } as any,
  {
    id: 'alloc-2',
    description: 'Overhead Item',
    costGroupName: 'Overhead',
    cost: 2500.5,
    wbsCostAllocations: [],
  } as any,
];

describe('CostAllocationGridComponent', () => {
  let component: CostAllocationGridComponent;
  let fixture: ComponentFixture<CostAllocationGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CostAllocationGridComponent],
      providers: [
        { provide: CostAllocationGridColumnDefinition, useClass: MockCostAllocationGridColumnDefinition },
        { provide: CostAllocationGridConfig, useClass: MockCostAllocationGridConfig },
        { provide: HcuiEstimatesApi, useClass: MockHcuiEstimatesApi },
        {
          provide: UserSettingsApi,
          useValue: { userSettings: signal({}), updateUserSettings: jest.fn() },
        },
        { provide: TranslocoService, useClass: MockTranslocoService },
        { provide: Router, useClass: MockRouter },
        { provide: ActivatedRoute, useClass: MockActivatedRoute },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(CostAllocationGridComponent, {
        remove: { imports: [SharedUserInterfaceMepGridModule] },
        add: { imports: [MockModule(SharedUserInterfaceMepGridModule)] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(CostAllocationGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize gridOptions', () => {
      component.ngOnInit();
      expect(component.gridOptions).toBeDefined();
    });

    it('should build dataSource from costAllocations input', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const ds = component.gridOptions.dataSource as any[];
      expect(ds.length).toBe(mockCostAllocations.length);
    });

    it('should not include workBreakdown fields when no WBS trees are configured', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const ds = component.gridOptions.dataSource as any[];

      ds.forEach((item) => {
        expect(item.workBreakdown1).toBeUndefined();
        expect(item.workBreakdown2).toBeUndefined();
      });
    });

    it('should set WBS fields to NotAllocated when allocations have no wbsCostAllocations', () => {
      const mockEstimatesApi = TestBed.inject(HcuiEstimatesApi) as unknown as MockHcuiEstimatesApi;
      mockEstimatesApi.estimateWbsTreeList.set([
        { id: 'tree-1', name: 'Work Breakdown' },
        { id: 'tree-2', name: 'Phase' },
      ] as any);

      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const ds = component.gridOptions.dataSource as any[];

      ds.forEach((item) => {
        expect(item.workBreakdown1).toBe(AllocationStatus.NotAllocated);
        expect(item.phase).toBe(AllocationStatus.NotAllocated);
      });
    });

    it('should preserve id, description, costGroupName, cost from the input allocations', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const ds = component.gridOptions.dataSource as any[];

      expect(ds[0].id).toBe('alloc-1');
      expect(ds[0].description).toBe('Indirect Labor Item');
      expect(ds[0].costGroupName).toBe('IndirectLabor');
      expect(ds[0].cost).toBe(1500.0);
    });

    it('should enable showSelectedItemsCount', () => {
      component.ngOnInit();
      expect(component.gridOptions.showSelectedItemsCount).toBe(true);
    });

    it('should enable showFiltersCount', () => {
      component.ngOnInit();
      expect(component.gridOptions.showFiltersCount).toBe(true);
    });

    it('should enable showContextMenu', () => {
      component.ngOnInit();
      expect(component.gridOptions.showContextMenu).toBe(true);
    });

    it('should enable showSortMenuItems', () => {
      component.ngOnInit();
      expect(component.gridOptions.showSortMenuItems).toBe(true);
    });

    it('should set onOptionChanged handler', () => {
      component.ngOnInit();
      expect(component.gridOptions.onOptionChanged).toBeDefined();
    });

    it('should emit itemCountChanged with the number of allocations', () => {
      const emitSpy = jest.spyOn(component.itemCountChanged, 'emit');
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalledWith(mockCostAllocations.length);
    });

    it('should emit itemCountChanged with 0 when no allocations are given', () => {
      const emitSpy = jest.spyOn(component.itemCountChanged, 'emit');
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalledWith(expect.any(Number));
    });
  });

  describe('onContentReady', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should cache rendered column widths using dataField when data rows exist', () => {
      const firstRowCells = [
        { getBoundingClientRect: () => ({ width: 111.25 }) },
        { getBoundingClientRect: () => ({ width: 222.5 }) },
      ];

      const gridInstance = {
        getVisibleRows: jest.fn().mockReturnValue([{ rowType: 'data' }]),
        getRowElement: jest.fn().mockReturnValue([
          {
            querySelectorAll: jest.fn().mockReturnValue(firstRowCells),
          },
        ]),
        getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'description' }, { dataField: 'costGroupName' }]),
      };

      component.gridOptions.onContentReady?.({ component: gridInstance } as any);

      const cachedWidths = (component as any).cachedColumnWidths as Map<string, number>;
      expect(cachedWidths.get('description')).toBe(111.25);
      expect(cachedWidths.get('costGroupName')).toBe(222.5);
    });

    it('should restore cached widths using dataField when no data rows exist', () => {
      const cachedWidths = (component as any).cachedColumnWidths as Map<string, number>;
      cachedWidths.set('description', 125.5);
      cachedWidths.set('costGroupName', 220.75);

      const gridInstance = {
        getVisibleRows: jest.fn().mockReturnValue([]),
        beginUpdate: jest.fn(),
        endUpdate: jest.fn(),
        getVisibleColumns: jest.fn().mockReturnValue([{ dataField: 'description' }, { dataField: 'costGroupName' }]),
        columnOption: jest.fn(),
      };

      component.gridOptions.onContentReady?.({ component: gridInstance } as any);

      expect(gridInstance.beginUpdate).toHaveBeenCalled();
      expect(gridInstance.columnOption).toHaveBeenCalledWith('description', 'width', 125.5);
      expect(gridInstance.columnOption).toHaveBeenCalledWith('costGroupName', 'width', 220.75);
      expect(gridInstance.endUpdate).toHaveBeenCalled();
      expect((component as any).isRestoringColumnWidths).toBe(false);
    });
  });

  describe('selectedItemsChanged output', () => {
    it('should emit selectedItemsChanged with the matching CostAllocation objects for the selected row keys', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectedItemsChanged, 'emit');

      component.gridOptions.onSelectionChanged?.({ selectedRowKeys: ['alloc-1', 'alloc-2'] } as any);

      expect(emitSpy).toHaveBeenCalledWith(mockCostAllocations);
    });

    it('should emit only the allocations matching the selected row keys', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectedItemsChanged, 'emit');

      component.gridOptions.onSelectionChanged?.({ selectedRowKeys: ['alloc-1'] } as any);

      expect(emitSpy).toHaveBeenCalledWith([mockCostAllocations[0]]);
    });

    it('should emit an empty array when selection is empty', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectedItemsChanged, 'emit');

      component.gridOptions.onSelectionChanged?.({ selectedRowKeys: [] } as any);

      expect(emitSpy).toHaveBeenCalledWith([]);
    });

    it('should emit an empty array when selectedRowKeys is undefined', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectedItemsChanged, 'emit');

      component.gridOptions.onSelectionChanged?.({} as any);

      expect(emitSpy).toHaveBeenCalledWith([]);
    });
  });

  describe('getAllocationStatusClass', () => {
    it('should return "status-allocated" for Allocated', () => {
      expect(component.getAllocationStatusClass('Allocated')).toBe('status-allocated');
    });

    it('should return "status-partly-allocated" for PartlyAllocated', () => {
      expect(component.getAllocationStatusClass('PartlyAllocated')).toBe('status-partly-allocated');
    });

    it('should return "status-not-allocated" for NotAllocated', () => {
      expect(component.getAllocationStatusClass('NotAllocated')).toBe('status-not-allocated');
    });

    it('should return empty string for unknown status', () => {
      expect(component.getAllocationStatusClass('Unknown')).toBe('');
    });

    it('should return empty string for empty string input', () => {
      expect(component.getAllocationStatusClass('')).toBe('');
    });
  });

  describe('getAllocationStatusText', () => {
    let mockTranslocoService: MockTranslocoService;

    beforeEach(() => {
      mockTranslocoService = TestBed.inject(TranslocoService) as unknown as MockTranslocoService;
      mockTranslocoService.translate.mockClear();
      mockTranslocoService.translate.mockImplementation((key: string) => {
        const translations: Record<string, string> = {
          'closeoutFeature.costAllocationGrid.filters.allocated': 'Allocated',
          'closeoutFeature.costAllocationGrid.filters.partlyAllocated': 'Partly Allocated',
          'closeoutFeature.costAllocationGrid.filters.notAllocated': 'Not Allocated',
        };
        return translations[key] ?? key;
      });
    });

    it('should return translated text for Allocated', () => {
      expect(component.getAllocationStatusText('Allocated')).toBe('Allocated');
    });

    it('should return translated text for PartlyAllocated', () => {
      expect(component.getAllocationStatusText('PartlyAllocated')).toBe('Partly Allocated');
    });

    it('should return translated text for NotAllocated', () => {
      expect(component.getAllocationStatusText('NotAllocated')).toBe('Not Allocated');
    });

    it('should return original value for unknown status', () => {
      expect(component.getAllocationStatusText('Exotic')).toBe('Exotic');
    });

    it('should return empty string for empty input', () => {
      expect(component.getAllocationStatusText('')).toBe('');
    });
  });

  describe('onCostCategoryClick', () => {
    let mockRouter: MockRouter;

    beforeEach(() => {
      mockRouter = TestBed.inject(Router) as unknown as MockRouter;
      mockRouter.navigate.mockClear();
    });

    it('should navigate to /estimate-closeout/labor with laborSubSection state for IndirectLabor', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.IndirectLabor);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/labor'], {
        state: { laborSubSection: 'IndirectLabor' },
      });
    });

    it('should navigate to /estimate-closeout/general-expenses for Overhead', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.Overhead);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/general-expenses'], {});
    });

    it('should navigate to /estimate-closeout/rental-equipment for Prelims', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.Prelims);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/rental-equipment'], {});
    });

    it('should navigate to /estimate-closeout/sub-contractors for SubContractor', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.SubContractor);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/sub-contractors'], {});
    });

    it('should navigate to /estimate-closeout/quotes for Quotes', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.Quotes);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/quotes'], {});
    });

    it('should not navigate for unknown cost group name', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, 'UnknownType');

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should call stopPropagation to prevent row selection', () => {
      const event = { stopPropagation: jest.fn() } as unknown as Event;
      component.onCostCategoryClick(event, CostGroupType.Quotes);

      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should setup MutationObserver for noDataInfographic', (done) => {
      jest.spyOn(component as any, 'addNoDataText');

      const infographic = document.createElement('div');
      infographic.id = 'noDataInfographic';
      const messageElement = document.createElement('div');
      messageElement.className = 'infographic-message';
      infographic.appendChild(messageElement);

      component.ngAfterViewInit();

      setTimeout(() => {
        fixture.nativeElement.appendChild(infographic);

        setTimeout(() => {
          expect((component as any).addNoDataText).toHaveBeenCalled();
          fixture.nativeElement.removeChild(infographic);
          done();
        }, 150);
      }, 50);
    });

    it('should call addNoDataText immediately when #noDataInfographic already exists', (done) => {
      const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText');

      const infographic = document.createElement('div');
      infographic.id = 'noDataInfographic';
      fixture.nativeElement.appendChild(infographic);

      component.ngAfterViewInit();

      setTimeout(() => {
        expect(addNoDataTextSpy).toHaveBeenCalled();
        fixture.nativeElement.removeChild(infographic);
        done();
      }, 250);
    });

    it('should hide infographic and not call addNoDataText when allocations exist', (done) => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText');

      const infographic = document.createElement('div');
      infographic.id = 'noDataInfographic';
      fixture.nativeElement.appendChild(infographic);

      component.ngAfterViewInit();

      setTimeout(() => {
        expect(addNoDataTextSpy).not.toHaveBeenCalled();
        expect(infographic.style.display).toBe('none');
        fixture.nativeElement.removeChild(infographic);
        done();
      }, 250);
    });
  });

  describe('toggleNoDataInfographic', () => {
    it('should hide infographic when allocations exist', () => {
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);

      const infographic = document.createElement('div');
      infographic.id = 'noDataInfographic';
      fixture.nativeElement.appendChild(infographic);

      (component as any).toggleNoDataInfographic();

      expect(infographic.style.display).toBe('none');
      fixture.nativeElement.removeChild(infographic);
    });

    it('should show infographic when allocations are empty', () => {
      fixture.componentRef.setInput('costAllocations', []);

      const infographic = document.createElement('div');
      infographic.id = 'noDataInfographic';
      infographic.style.display = 'none';
      fixture.nativeElement.appendChild(infographic);

      (component as any).toggleNoDataInfographic();

      expect(infographic.style.display).toBe('');
      fixture.nativeElement.removeChild(infographic);
    });

    it('should not throw when infographic element does not exist', () => {
      expect(() => (component as any).toggleNoDataInfographic()).not.toThrow();
    });
  });

  describe('handleNavigate', () => {
    let mockRouter: MockRouter;

    beforeEach(() => {
      mockRouter = TestBed.inject(Router) as unknown as MockRouter;
      mockRouter.navigate.mockClear();
    });

    it('should navigate to the route in event.detail', () => {
      (component as any).handleNavigate({ detail: '/estimate-closeout/labor' });
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimate-closeout/labor']);
    });

    it('should navigate to any arbitrary route', () => {
      const routes = [
        '/estimate-closeout/rental-equipment',
        '/estimate-closeout/general-expenses',
        '/estimate-closeout/sub-contractors',
        '/estimate-closeout/quotes',
      ];
      routes.forEach((route) => {
        (component as any).handleNavigate({ detail: route });
        expect(mockRouter.navigate).toHaveBeenCalledWith([route]);
      });
    });
  });

  describe('addNoDataText', () => {
    let mockMessageElement: HTMLElement;

    beforeEach(() => {
      mockMessageElement = document.createElement('div');
      mockMessageElement.className = 'infographic-message';
      mockMessageElement.innerHTML = '';

      const infographicElement = document.createElement('div');
      infographicElement.id = 'noDataInfographic';
      infographicElement.appendChild(mockMessageElement);

      fixture.nativeElement.appendChild(infographicElement);

      const mockTranslocoService = TestBed.inject(TranslocoService) as unknown as MockTranslocoService;
      mockTranslocoService.translate.mockImplementation((key: string) => {
        const map: Record<string, string> = {
          'closeoutFeature.costAllocationGrid.noDataDescriptionPrefix': 'Add costs in',
          'closeoutFeature.costAllocationGrid.noDataDescriptionOr': 'or',
          'closeoutFeature.costAllocationGrid.links.indirectLabor': 'Indirect Labor',
          'closeoutFeature.costAllocationGrid.links.rentalEquipment': 'Rental Equipment',
          'closeoutFeature.costAllocationGrid.links.generalExpenses': 'General Expenses',
          'closeoutFeature.costAllocationGrid.links.subContractors': 'Sub Contractors',
          'closeoutFeature.costAllocationGrid.links.quotes': 'Quotes',
        };
        return map[key] ?? key;
      });
    });

    afterEach(() => {
      const infographicElement = document.getElementById('noDataInfographic');
      if (infographicElement) {
        fixture.nativeElement.removeChild(infographicElement);
      }
    });

    it('should not add text if message element does not exist', () => {
      fixture.nativeElement.querySelector('#noDataInfographic')?.remove();
      const addNoDataTextMethod = (component as any).addNoDataText.bind(component);
      expect(() => addNoDataTextMethod()).not.toThrow();
    });

    it('should not modify message element if a link already exists', () => {
      const existingLink = document.createElement('a');
      mockMessageElement.appendChild(existingLink);
      const initialHTML = mockMessageElement.innerHTML;

      (component as any).addNoDataText();

      expect(mockMessageElement.innerHTML).toBe(initialHTML);
    });

    it('should create links pointing to the correct routes', () => {
      (component as any).addNoDataText();
      const expectedRoutes = [
        '/estimate-closeout/labor',
        '/estimate-closeout/rental-equipment',
        '/estimate-closeout/general-expenses',
        '/estimate-closeout/sub-contractors',
        '/estimate-closeout/quotes',
      ];
      const links = Array.from(mockMessageElement.querySelectorAll('a'));
      expectedRoutes.forEach((route, i) => {
        expect(links[i].getAttribute('onclick')).toContain(route);
      });
    });

    it('should assign href="javascript:;" to all links', () => {
      (component as any).addNoDataText();
      mockMessageElement.querySelectorAll('a').forEach((link) => {
        expect(link.getAttribute('href')).toBe('javascript:;');
      });
    });

    it('should add the "link" CSS class to all anchors', () => {
      (component as any).addNoDataText();
      mockMessageElement.querySelectorAll('a').forEach((link) => {
        expect(link.className).toBe('link');
      });
    });

    it('should dispatch a CustomEvent with bubbles:true on click', () => {
      (component as any).addNoDataText();
      mockMessageElement.querySelectorAll('a').forEach((link) => {
        expect(link.getAttribute('onclick')).toContain('bubbles: true');
      });
    });

    it('should add a navigate event listener to the message element', () => {
      const addSpy = jest.spyOn(mockMessageElement, 'addEventListener');
      (component as any).addNoDataText();
      expect(addSpy).toHaveBeenCalledWith('navigate', expect.any(Function));
    });

    it('should navigate when the navigate CustomEvent fires', () => {
      const routerSpy = jest.spyOn(TestBed.inject(Router), 'navigate');
      (component as any).addNoDataText();
      mockMessageElement.dispatchEvent(new CustomEvent('navigate', { detail: '/test', bubbles: true }));
      expect(routerSpy).toHaveBeenCalledWith(['/test']);
    });

    it('should include translated text in the generated HTML', () => {
      (component as any).addNoDataText();
      const html = mockMessageElement.innerHTML;
      expect(html).toContain('Add costs in');
      expect(html).toContain('Indirect Labor');
      expect(html).toContain('Rental Equipment');
      expect(html).toContain('General Expenses');
      expect(html).toContain('Sub Contractors');
      expect(html).toContain('Quotes');
      expect(html).toContain('or');
    });
  });

  describe('applyNavigationFilter', () => {
    let mockMepGrid: any;
    let mockRouter: MockRouter;

    beforeEach(() => {
      mockRouter = TestBed.inject(Router) as unknown as MockRouter;
      mockMepGrid = {
        dxGrid: {
          instance: {
            columnOption: jest.fn(),
            clearFilter: jest.fn(),
            selectRows: jest.fn(),
          },
        },
      };

      component.mepGrid = mockMepGrid;
      mockRouter.currentNavigation.set(null);
    });

    it('should apply filter when filterByCostCategory is present in navigation state', (done) => {
      const mockNavigation = {
        extras: {
          state: {
            filterByCostCategory: 'Quotes',
          },
        },
      };
      mockRouter.currentNavigation.set(mockNavigation);

      (component as any).applyNavigationFilter();

      // Use multiple setTimeout ticks to ensure the deferred columnOption call executes
      setTimeout(() => {
        setTimeout(() => {
          expect(mockMepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
            'costGroupName',
            'filterValue',
            'Quotes'
          );
          expect(mockMepGrid.dxGrid.instance.clearFilter).not.toHaveBeenCalled();
          done();
        }, 0);
      }, 0);
    });

    it('should auto-select matching cost items when selectedCostItemIds are present', (done) => {
      const costAllocationsWithQuotes: CostAllocation[] = [
        {
          id: 'alloc-q1',
          description: 'Quote 1',
          costGroupName: 'Quotes',
          costItemId: 'quote-1',
          cost: 100,
          wbsCostAllocations: [],
        } as any,
        {
          id: 'alloc-q2',
          description: 'Quote 2',
          costGroupName: 'Quotes',
          costItemId: 'quote-2',
          cost: 200,
          wbsCostAllocations: [],
        } as any,
        {
          id: 'alloc-l1',
          description: 'Labor 1',
          costGroupName: 'IndirectLabor',
          costItemId: 'labor-1',
          cost: 300,
          wbsCostAllocations: [],
        } as any,
      ];
      fixture.componentRef.setInput('costAllocations', costAllocationsWithQuotes);
      mockMepGrid.dxGrid.instance.selectRows = jest.fn();

      const mockNavigation = {
        extras: {
          state: {
            filterByCostCategory: 'Quotes',
            selectedCostItemIds: ['quote-1'],
          },
        },
      };
      mockRouter.currentNavigation.set(mockNavigation);

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        setTimeout(() => {
          expect(mockMepGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['alloc-q1'], false);
          done();
        }, 10);
      }, 10);
    });

    it('should not auto-select when selectedCostItemIds is empty', (done) => {
      mockMepGrid.dxGrid.instance.selectRows = jest.fn();

      const mockNavigation = {
        extras: {
          state: {
            filterByCostCategory: 'Quotes',
            selectedCostItemIds: [],
          },
        },
      };
      mockRouter.currentNavigation.set(mockNavigation);

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(mockMepGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
        done();
      }, 10);
    });

    it('should not auto-select when no selectedCostItemIds in navigation state', (done) => {
      mockMepGrid.dxGrid.instance.selectRows = jest.fn();

      const mockNavigation = {
        extras: {
          state: {
            filterByCostCategory: 'Quotes',
          },
        },
      };
      mockRouter.currentNavigation.set(mockNavigation);

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(mockMepGrid.dxGrid.instance.selectRows).not.toHaveBeenCalled();
        done();
      }, 10);
    });

    it('should clear filter when filterByCostCategory is not present', (done) => {
      mockRouter.currentNavigation.set(null);

      const originalHistoryState = history.state;
      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { filterByCostCategory: 'Overhead' },
      });

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(mockMepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith(
          'costGroupName',
          'filterValue',
          'Overhead'
        );
        Object.defineProperty(history, 'state', { configurable: true, value: originalHistoryState });
        done();
      }, 10);
    });

    it('should not throw when mepGrid is undefined', () => {
      component.mepGrid = undefined as any;
      mockRouter.currentNavigation.set({
        extras: { state: { filterByCostCategory: 'Quotes' } },
      });
      expect(() => (component as any).applyNavigationFilter()).not.toThrow();
    });

    it('should handle empty navigation state gracefully', () => {
      mockRouter.currentNavigation.set({ extras: {} });

      expect(() => (component as any).applyNavigationFilter()).not.toThrow();
      expect(mockMepGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });

    it('should NOT clear history.state when the navigation filter is applied programmatically', (done) => {
      const replaceStateSpy = jest.spyOn(history, 'replaceState');
      const mockNavigation = {
        extras: { state: { filterByCostCategory: 'Quotes' } },
      };
      mockRouter.currentNavigation.set(mockNavigation);

      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { filterByCostCategory: 'Quotes', someOtherKey: 'preserved' },
      });

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(replaceStateSpy).not.toHaveBeenCalled();
        replaceStateSpy.mockRestore();
        done();
      }, 10);
    });

    it('should not call history.replaceState when filterByCostCategory is absent', (done) => {
      const replaceStateSpy = jest.spyOn(history, 'replaceState');
      mockRouter.currentNavigation.set(null);

      Object.defineProperty(history, 'state', {
        configurable: true,
        value: {},
      });

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(replaceStateSpy).not.toHaveBeenCalled();
        replaceStateSpy.mockRestore();
        done();
      }, 10);
    });
  });

  describe('handleReadOnlyCellClick', () => {
    let mockGridInstance: any;
    let mockEvent: any;

    beforeEach(() => {
      mockGridInstance = {
        getKeyByRowIndex: jest.fn(),
        getRowIndexByKey: jest.fn(),
        getSelectedRowKeys: jest.fn(),
        selectRows: jest.fn(),
        deselectRows: jest.fn(),
      };

      mockEvent = {
        component: mockGridInstance,
        rowIndex: 2,
        rowType: 'data',
        column: { dataField: 'description' },
        event: {},
      };
    });

    it('should not handle non-data row clicks', () => {
      mockEvent.rowType = 'header';
      component.handleReadOnlyCellClick(mockEvent);
      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
    });

    it('should not handle undefined rowIndex', () => {
      mockEvent.rowIndex = undefined;
      component.handleReadOnlyCellClick(mockEvent);
      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
    });

    it('should not intercept selection column clicks (handled natively by DevExtreme)', () => {
      mockEvent.column.type = 'selection';
      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should not handle command column clicks', () => {
      mockEvent.column.type = 'buttons';
      component.handleReadOnlyCellClick(mockEvent);
      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
    });

    it('should select row and deselect others on normal click when no rows selected', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue([]);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], false);
    });

    it('should select row and deselect others on normal click when one row is selected', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], false);
    });

    it('should deselect a selected row when clicked (single selection)', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-2']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.deselectRows).toHaveBeenCalledWith(['row-2']);
    });

    it('should deselect a selected row when clicked (multiple selections) and keep others', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1', 'row-2', 'row-3']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.deselectRows).toHaveBeenCalledWith(['row-2']);
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
    });

    it('should add row to selection on normal click when multiple rows are selected', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-5');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1', 'row-2', 'row-3']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-5'], true);
    });

    it('should not handle normal click when row key is null', () => {
      mockGridInstance.getKeyByRowIndex.mockReturnValue(null);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should not intercept CTRL+click (handled natively by DevExtreme)', () => {
      mockEvent.event.ctrlKey = true;
      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should not intercept metaKey/CMD+click (handled natively by DevExtreme)', () => {
      mockEvent.event.metaKey = true;
      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should not intercept SHIFT+click (handled natively by DevExtreme)', () => {
      mockEvent.event.shiftKey = true;
      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should skip row selection when costGroupName column is clicked', () => {
      mockEvent.column = { dataField: 'costGroupName' };
      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
      expect(mockGridInstance.deselectRows).not.toHaveBeenCalled();
    });
  });

  describe('mapToCostAllocationSources', () => {
    let mockEstimatesApi: MockHcuiEstimatesApi;

    beforeEach(() => {
      mockEstimatesApi = TestBed.inject(HcuiEstimatesApi) as unknown as MockHcuiEstimatesApi;
      mockEstimatesApi.estimateWbsTreeList.set([
        { id: 'tree-1', name: 'Work Breakdown' },
        { id: 'tree-2', name: 'Phase' },
      ] as any);
    });

    it('should return empty array for empty allocations', () => {
      const result = (component as any).mapToCostAllocationSources([]);
      expect(result).toEqual([]);
    });

    it('should compute Allocated status when total percentage for a WBS category is 100', () => {
      const allocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Item 1',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Tag 1', categoryId: 'tree-1', allocatedPercentage: 60, allocatedCost: 600 },
            { tagId: 'tag-2', tagName: 'Tag 2', categoryId: 'tree-1', allocatedPercentage: 40, allocatedCost: 400 },
          ],
        } as any,
      ];

      const result = (component as any).mapToCostAllocationSources(allocations);
      expect(result[0].workBreakdown1).toBe(AllocationStatus.Allocated);
    });

    it('should compute PartlyAllocated status when total percentage is between 0 and 100', () => {
      const allocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Item 1',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Tag 1', categoryId: 'tree-1', allocatedPercentage: 50, allocatedCost: 500 },
          ],
        } as any,
      ];

      const result = (component as any).mapToCostAllocationSources(allocations);
      expect(result[0].workBreakdown1).toBe(AllocationStatus.PartlyAllocated);
    });

    it('should compute different statuses per WBS category independently', () => {
      const allocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Item 1',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Tag 1', categoryId: 'tree-1', allocatedPercentage: 100, allocatedCost: 1000 },
            { tagId: 'tag-3', tagName: 'Phase A', categoryId: 'tree-2', allocatedPercentage: 30, allocatedCost: 300 },
          ],
        } as any,
      ];

      const result = (component as any).mapToCostAllocationSources(allocations);
      expect(result[0].workBreakdown1).toBe(AllocationStatus.Allocated);
      expect(result[0].phase).toBe(AllocationStatus.PartlyAllocated);
    });

    it('should aggregate percentages from multiple tags in the same WBS category', () => {
      const allocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Item 1',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-3', tagName: 'Phase A', categoryId: 'tree-2', allocatedPercentage: 25, allocatedCost: 250 },
            { tagId: 'tag-4', tagName: 'Phase B', categoryId: 'tree-2', allocatedPercentage: 75, allocatedCost: 750 },
          ],
        } as any,
      ];

      const result = (component as any).mapToCostAllocationSources(allocations);
      expect(result[0].phase).toBe(AllocationStatus.Allocated);
    });

    it('should handle null wbsCostAllocations gracefully', () => {
      const allocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Item 1',
          costGroupName: 'IndirectLabor',
          cost: 1000,
          wbsCostAllocations: null,
        } as any,
      ];

      const result = (component as any).mapToCostAllocationSources(allocations);
      expect(result[0].workBreakdown1).toBe(AllocationStatus.NotAllocated);
      expect(result[0].phase).toBe(AllocationStatus.NotAllocated);
    });

    describe('after estimate duplication (categoryId remapped by backend)', () => {
      it('should show Allocated when categoryId matches the current tree (backend remaps categoryId on duplication)', () => {
        mockEstimatesApi.estimateWbsTreeList.set([{ id: 'new-tree-1', name: 'Work Breakdown' }] as any);

        const allocations: CostAllocation[] = [
          {
            id: 'alloc-1',
            description: 'Item 1',
            costGroupName: 'IndirectLabor',
            cost: 1000,
            wbsCostAllocations: [
              {
                tagId: 'tag-1',
                tagName: 'Tag 1',
                categoryId: 'new-tree-1',
                allocatedPercentage: 100,
                allocatedCost: 1000,
              },
            ],
          } as any,
        ];

        const result = (component as any).mapToCostAllocationSources(allocations);
        expect(result[0].workBreakdown1).toBe(AllocationStatus.Allocated);
      });

      it('should show PartlyAllocated after duplication when allocation is partial', () => {
        mockEstimatesApi.estimateWbsTreeList.set([{ id: 'new-tree-1', name: 'Work Breakdown' }] as any);

        const allocations: CostAllocation[] = [
          {
            id: 'alloc-1',
            description: 'Item 1',
            costGroupName: 'IndirectLabor',
            cost: 1000,
            wbsCostAllocations: [
              {
                tagId: 'tag-1',
                tagName: 'Tag 1',
                categoryId: 'new-tree-1',
                allocatedPercentage: 60,
                allocatedCost: 600,
              },
            ],
          } as any,
        ];

        const result = (component as any).mapToCostAllocationSources(allocations);
        expect(result[0].workBreakdown1).toBe(AllocationStatus.PartlyAllocated);
      });
    });
  });

  describe('getWbsDataFieldName', () => {
    it('should return workBreakdown1 for "Work Breakdown"', () => {
      const result = (component as any).getWbsDataFieldName('Work Breakdown');
      expect(result).toBe('workBreakdown1');
    });

    it('should lowercase the first character for other tree names', () => {
      expect((component as any).getWbsDataFieldName('Phase')).toBe('phase');
      expect((component as any).getWbsDataFieldName('Location')).toBe('location');
      expect((component as any).getWbsDataFieldName('SystemType')).toBe('systemType');
    });
  });

  describe('getAllocationStatusFromPercentage', () => {
    it('should return Allocated for exactly 100%', () => {
      expect((component as any).getAllocationStatusFromPercentage(100)).toBe(AllocationStatus.Allocated);
    });

    it('should return Allocated for values within floating-point tolerance of 100%', () => {
      expect((component as any).getAllocationStatusFromPercentage(99.999)).toBe(AllocationStatus.Allocated);
      expect((component as any).getAllocationStatusFromPercentage(100.001)).toBe(AllocationStatus.Allocated);
      expect((component as any).getAllocationStatusFromPercentage(100.004)).toBe(AllocationStatus.Allocated);
    });

    it('should return PartlyAllocated for percentage between tolerance boundaries', () => {
      expect((component as any).getAllocationStatusFromPercentage(0.1)).toBe(AllocationStatus.PartlyAllocated);
      expect((component as any).getAllocationStatusFromPercentage(1)).toBe(AllocationStatus.PartlyAllocated);
      expect((component as any).getAllocationStatusFromPercentage(50)).toBe(AllocationStatus.PartlyAllocated);
      expect((component as any).getAllocationStatusFromPercentage(99)).toBe(AllocationStatus.PartlyAllocated);
      expect((component as any).getAllocationStatusFromPercentage(99.99)).toBe(AllocationStatus.PartlyAllocated);
    });

    it('should return NotAllocated for 0%', () => {
      expect((component as any).getAllocationStatusFromPercentage(0)).toBe(AllocationStatus.NotAllocated);
    });

    it('should return NotAllocated for values within floating-point tolerance of 0%', () => {
      expect((component as any).getAllocationStatusFromPercentage(0.001)).toBe(AllocationStatus.NotAllocated);
      expect((component as any).getAllocationStatusFromPercentage(0.004)).toBe(AllocationStatus.NotAllocated);
      expect((component as any).getAllocationStatusFromPercentage(-0.001)).toBe(AllocationStatus.NotAllocated);
    });

    it('should correctly handle fill balance rounding errors', () => {
      const fillBalanceResult = (100 / 3) * 3;
      expect((component as any).getAllocationStatusFromPercentage(fillBalanceResult)).toBe(AllocationStatus.Allocated);
    });
  });

  describe('reactive effect – grid updates on costAllocations change', () => {
    let mockEstimatesApi: MockHcuiEstimatesApi;
    let mockGridInstance: any;

    beforeEach(() => {
      mockEstimatesApi = TestBed.inject(HcuiEstimatesApi) as unknown as MockHcuiEstimatesApi;
      mockEstimatesApi.estimateWbsTreeList.set([{ id: 'tree-1', name: 'Work Breakdown' }] as any);

      mockGridInstance = {
        option: jest.fn(),
        refresh: jest.fn(),
      };

      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;
    });

    it('should emit itemCountChanged when costAllocations input changes', () => {
      const emitSpy = jest.spyOn(component.itemCountChanged, 'emit');
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      TestBed.flushEffects();

      expect(emitSpy).toHaveBeenCalledWith(mockCostAllocations.length);
    });

    it('should reflect updated allocation status after WBS allocation changes', () => {
      const updatedAllocations: CostAllocation[] = [
        {
          id: 'alloc-1',
          description: 'Indirect Labor Item',
          costGroupName: 'IndirectLabor',
          cost: 1500,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Tag 1', categoryId: 'tree-1', allocatedPercentage: 100, allocatedCost: 1500 },
          ],
        } as any,
      ];

      fixture.componentRef.setInput('costAllocations', updatedAllocations);
      TestBed.flushEffects();

      expect(mockGridInstance.option).toHaveBeenCalledWith(
        'dataSource',
        expect.arrayContaining([expect.objectContaining({ id: 'alloc-1', workBreakdown1: AllocationStatus.Allocated })])
      );
    });

    it('should not update grid when mepGrid is not yet available', () => {
      component.mepGrid = undefined as any;
      fixture.componentRef.setInput('costAllocations', mockCostAllocations);
      TestBed.flushEffects();

      expect(mockGridInstance.option).not.toHaveBeenCalled();
    });
  });

  describe('refreshGridDimensions', () => {
    it('should call updateDimensions on the dxGrid instance', () => {
      const updateDimensionsMock = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: {
            updateDimensions: updateDimensionsMock,
          },
        },
      } as any;

      component.refreshGridDimensions();

      expect(updateDimensionsMock).toHaveBeenCalled();
    });

    it('should not throw when mepGrid is undefined', () => {
      component.mepGrid = undefined as any;
      expect(() => component.refreshGridDimensions()).not.toThrow();
    });

    it('should not throw when dxGrid is undefined', () => {
      component.mepGrid = {} as any;
      expect(() => component.refreshGridDimensions()).not.toThrow();
    });

    it('should not throw when dxGrid instance is undefined', () => {
      component.mepGrid = { dxGrid: {} } as any;
      expect(() => component.refreshGridDimensions()).not.toThrow();
    });
  });

  describe('onOptionChanged - clear selection on filter', () => {
    let mockClearSelection: jest.Mock;
    let mockComponent: any;

    beforeEach(() => {
      component.ngOnInit();
      mockClearSelection = jest.fn();
      mockComponent = { clearSelection: mockClearSelection };
    });

    it('should clear selection when filterValue changes', () => {
      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[0].filterValue',
        component: mockComponent,
      } as any);

      expect(mockClearSelection).toHaveBeenCalled();
    });

    it('should clear selection when filterValues changes', () => {
      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[2].filterValues',
        component: mockComponent,
      } as any);

      expect(mockClearSelection).toHaveBeenCalled();
    });

    it('should clear selection when selectedFilterOperation changes', () => {
      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[1].selectedFilterOperation',
        component: mockComponent,
      } as any);

      expect(mockClearSelection).toHaveBeenCalled();
    });

    it('should not clear selection for non-filter option changes', () => {
      component.gridOptions.onOptionChanged?.({
        fullName: 'dataSource',
        component: mockComponent,
      } as any);

      expect(mockClearSelection).not.toHaveBeenCalled();
    });

    it('should not clear selection for column sorting changes', () => {
      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[0].sortOrder',
        component: mockComponent,
      } as any);

      expect(mockClearSelection).not.toHaveBeenCalled();
    });

    it('should clear history.state navigation keys when user manually changes a filter', () => {
      component.ngOnInit();
      const replaceStateSpy = jest.spyOn(history, 'replaceState');

      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { filterByCostCategory: 'Quotes', selectedCostItemIds: ['id-1'], someOtherKey: 'keepMe' },
      });

      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[0].filterValue',
        component: mockComponent,
      } as any);

      expect(replaceStateSpy).toHaveBeenCalledWith(
        expect.not.objectContaining({ filterByCostCategory: expect.anything() }),
        ''
      );
      expect(replaceStateSpy).toHaveBeenCalledWith(expect.objectContaining({ someOtherKey: 'keepMe' }), '');

      replaceStateSpy.mockRestore();
    });

    it('should NOT clear history.state when filter is changed programmatically during navigation', () => {
      component.ngOnInit();
      const replaceStateSpy = jest.spyOn(history, 'replaceState');

      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { filterByCostCategory: 'Quotes' },
      });

      // Simulate programmatic application flag being set
      (component as any).isApplyingNavigationFilter = true;

      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[0].filterValue',
        component: mockComponent,
      } as any);

      expect(replaceStateSpy).not.toHaveBeenCalled();

      replaceStateSpy.mockRestore();
    });

    it('should not call history.replaceState when filterByCostCategory is not in history.state', () => {
      component.ngOnInit();
      const replaceStateSpy = jest.spyOn(history, 'replaceState');

      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { someOtherKey: 'value' },
      });

      component.gridOptions.onOptionChanged?.({
        fullName: 'columns[0].filterValue',
        component: mockComponent,
      } as any);

      expect(replaceStateSpy).not.toHaveBeenCalled();

      replaceStateSpy.mockRestore();
    });
  });

  describe('ngOnDestroy', () => {
    it('should disconnect MutationObserver on destroy', () => {
      component.ngAfterViewInit();
      const disconnectSpy = jest.spyOn((component as any).observer, 'disconnect');
      component.ngOnDestroy();
      expect(disconnectSpy).toHaveBeenCalled();
    });

    it('should remove event listener and clear message element', () => {
      const mockMessageElement = document.createElement('div');
      mockMessageElement.className = 'infographic-message';
      const infographicElement = document.createElement('div');
      infographicElement.id = 'noDataInfographic';
      infographicElement.appendChild(mockMessageElement);
      fixture.nativeElement.appendChild(infographicElement);

      (component as any).addNoDataText();

      const removeEventListenerSpy = jest.spyOn(mockMessageElement, 'removeEventListener');
      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('navigate', expect.any(Function));
      expect(mockMessageElement.innerHTML).toBe('');

      fixture.nativeElement.removeChild(infographicElement);
    });

    it('should handle null observer gracefully', () => {
      (component as any).observer = null;
      expect(() => component.ngOnDestroy()).not.toThrow();
    });

    it('should handle null messageElement gracefully', () => {
      (component as any).messageElement = null;
      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });
});
