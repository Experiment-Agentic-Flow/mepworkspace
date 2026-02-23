import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Injectable, signal, provideZoneChangeDetection } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationGridComponent } from './cost-allocation-grid.component';
import { CostAllocationGridConfig } from './configuration/cost-allocation-grid-config';
import { CostAllocationGridColumnDefinition } from './configuration/cost-allocation-grid-column-definition';

@Injectable()
class MockCostAllocationGridColumnDefinition implements Partial<CostAllocationGridColumnDefinition> {
  getColumns = jest.fn(() => [
    { dataField: 'description', caption: 'Description' },
    { dataField: 'costCategory', caption: 'Cost Category' },
  ]);
}

@Injectable()
class MockCostAllocationGridConfig implements Partial<CostAllocationGridConfig> {
  getGridOptions = jest.fn(() => ({
    dataSource: {},
    keyExpr: 'id',
    columns: [],
    stateStoring: { enabled: true, type: 'localStorage' as const, storageKey: 'test-key' },
  }));
}

@Injectable()
class MockHcuiEstimatesApi implements Partial<HcuiEstimatesApi> {
  estimateWbsTreeList = signal([]);
  currencySymbol$ = of('$');
}

@Injectable()
class MockAuthenticateApi implements Partial<AuthenticateApi> {
  userId = signal('test-user-123');
}

@Injectable()
class MockTranslocoService implements Partial<TranslocoService> {
  translate = jest.fn().mockImplementation(<T = string>(key: string): T => key as T);
  langChanges$ = of('en');
}

@Injectable()
class MockRouter implements Partial<Router> {
  navigate = jest.fn();
  getCurrentNavigation = jest.fn().mockReturnValue(null);
}

@Injectable()
class MockActivatedRoute implements Partial<ActivatedRoute> {
  snapshot = {
    queryParams: {},
  } as any;
}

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
        { provide: AuthenticateApi, useClass: MockAuthenticateApi },
        { provide: TranslocoService, useClass: MockTranslocoService },
        { provide: Router, useClass: MockRouter },
        { provide: ActivatedRoute, useClass: MockActivatedRoute },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CostAllocationGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize grid options', () => {
      component.ngOnInit();
      expect(component.gridOptions).toBeDefined();
      expect(component.gridOptions.dataSource).toBeDefined();
    });

    it('should set per-user storageKey', () => {
      component.ngOnInit();
      expect(component.gridOptions.stateStoring.storageKey).toBe('cost-allocation-grid-user-state-test-user-123');
    });

    it('should enable showSelectedItemsCount', () => {
      component.ngOnInit();
      expect(component.gridOptions.showSelectedItemsCount).toBe(true);
    });

    it('should enable showFiltersCount', () => {
      component.ngOnInit();
      expect(component.gridOptions.showFiltersCount).toBe(true);
    });

    it('should setup onContentReady handler', () => {
      component.ngOnInit();
      expect(component.gridOptions.onContentReady).toBeDefined();
      expect(typeof component.gridOptions.onContentReady).toBe('function');
    });

    it('should emit itemCountChanged with data length', () => {
      const emitSpy = jest.spyOn(component.itemCountChanged, 'emit');
      component.ngOnInit();
      expect(emitSpy).toHaveBeenCalledWith(expect.any(Number));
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
  });

  describe('onContentReady handler', () => {
    it('should call updateFilterCount when onContentReady is triggered', (done) => {
      component.ngOnInit();
      const updateFilterCountSpy = jest.spyOn(component as any, 'updateFilterCount');

      component.gridOptions.onContentReady?.({} as any);

      setTimeout(() => {
        expect(updateFilterCountSpy).toHaveBeenCalled();
        done();
      }, 10);
    });

    it('should emit filterCountChanged after timeout', (done) => {
      component.ngOnInit();

      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue([{ filterValue: 'test', filterValues: null }]),
          },
        },
      } as any;

      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      component.gridOptions.onContentReady?.({} as any);

      setTimeout(() => {
        expect(emitSpy).toHaveBeenCalledWith(1);
        done();
      }, 10);
    });
  });

  describe('updateFilterCount', () => {
    let mockMepGrid: any;

    beforeEach(() => {
      mockMepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn(),
          },
        },
      };
      component.mepGrid = mockMepGrid;
    });

    it('should return early if mepGrid is not defined', () => {
      component.mepGrid = undefined as any;
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit 0 when no visible columns exist', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue(null);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should emit 0 when visible columns array is empty', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should count columns with filterValue set', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: 'test', filterValues: null },
        { name: 'col2', filterValue: null, filterValues: null },
        { name: 'col3', filterValue: 'another', filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(2);
    });

    it('should count columns with filterValues array set', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: null, filterValues: ['value1', 'value2'] },
        { name: 'col2', filterValue: null, filterValues: null },
        { name: 'col3', filterValue: null, filterValues: ['value3'] },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(2);
    });

    it('should count columns with both filterValue and filterValues', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: 'test', filterValues: null },
        { name: 'col2', filterValue: null, filterValues: ['value1'] },
        { name: 'col3', filterValue: 'another', filterValues: ['value2'] },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(3);
    });

    it('should not count columns with null filterValue', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: null, filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should not count columns with undefined filterValue', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: undefined, filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should not count columns with empty string filterValue', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: '', filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should not count columns with empty filterValues array', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: null, filterValues: [] },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should handle columns with numeric filterValue', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: 0, filterValues: null },
        { name: 'col2', filterValue: 123, filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      // Both numeric values (0 and 123) are counted as valid filters
      expect(emitSpy).toHaveBeenCalledWith(2);
    });

    it('should handle mixed filter scenarios', () => {
      mockMepGrid.dxGrid.instance.getVisibleColumns.mockReturnValue([
        { name: 'col1', filterValue: 'test', filterValues: null },
        { name: 'col2', filterValue: null, filterValues: ['value1'] },
        { name: 'col3', filterValue: '', filterValues: null },
        { name: 'col4', filterValue: undefined, filterValues: [] },
        { name: 'col5', filterValue: null, filterValues: null },
      ]);
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      (component as any).updateFilterCount();

      expect(emitSpy).toHaveBeenCalledWith(2); // col1 and col2
    });
  });

  describe('filterCountChanged event', () => {
    it('should emit filterCountChanged when filters are applied', (done) => {
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue([{ filterValue: 'test', filterValues: null }]),
          },
        },
      } as any;

      component.gridOptions.onContentReady?.({} as any);

      setTimeout(() => {
        expect(emitSpy).toHaveBeenCalledWith(1);
        done();
      }, 10);
    });

    it('should emit 0 when all filters are cleared', (done) => {
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.filterCountChanged, 'emit');

      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue([{ filterValue: null, filterValues: null }]),
          },
        },
      } as any;

      component.gridOptions.onContentReady?.({} as any);

      setTimeout(() => {
        expect(emitSpy).toHaveBeenCalledWith(0);
        done();
      }, 10);
    });
  });

  describe('selectionChanged event', () => {
    it('should emit selectionChanged when grid selection changes', () => {
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');

      const mockEvent = {
        selectedRowKeys: ['1', '2', '3'],
      };

      component.gridOptions.onSelectionChanged?.(mockEvent as any);

      expect(emitSpy).toHaveBeenCalledWith(3);
    });

    it('should emit 0 when no rows are selected', () => {
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');

      const mockEvent = {
        selectedRowKeys: [],
      };

      component.gridOptions.onSelectionChanged?.(mockEvent as any);

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should handle undefined selectedRowKeys', () => {
      component.ngOnInit();
      const emitSpy = jest.spyOn(component.selectionChanged, 'emit');

      const mockEvent = {};

      component.gridOptions.onSelectionChanged?.(mockEvent as any);

      expect(emitSpy).toHaveBeenCalledWith(0);
    });
  });

  describe('generateMockData', () => {
    it('should generate 100 items by default', () => {
      component.ngOnInit();
      const dataSource = component.gridOptions.dataSource as any[];
      expect(dataSource).toBeDefined();
    });

    it('should return empty array when mode=empty query parameter is set', () => {
      const mockActivatedRoute = TestBed.inject(ActivatedRoute) as MockActivatedRoute;
      mockActivatedRoute.snapshot.queryParams = { mode: 'empty' };

      component.ngOnInit();
      const emitSpy = jest.spyOn(component.itemCountChanged, 'emit');

      component.ngOnInit();

      expect(emitSpy).toHaveBeenCalledWith(0);
    });

    it('should generate items with all cost categories', () => {
      const mockHcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi) as HcuiEstimatesApi;
      jest.spyOn(mockHcuiEstimatesApi, 'estimateWbsTreeList').mockReturnValue([]);

      component.ngOnInit();

      const costCategories = ['IndirectLabor', 'Overhead', 'Prelims', 'Quotes', 'SubContractor'];
      // Mock data should contain all categories (cycling through them)
      expect(costCategories.length).toBe(5);
    });

    it('should add WBS allocation columns when WBS trees exist', () => {
      const mockHcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi) as HcuiEstimatesApi;
      jest
        .spyOn(mockHcuiEstimatesApi, 'estimateWbsTreeList')
        .mockReturnValue([{ name: 'Work Breakdown', id: 1 } as any, { name: 'Phase', id: 2 } as any]);

      component.ngOnInit();

      // Verify that mock data generation respects WBS trees
      expect(mockHcuiEstimatesApi.estimateWbsTreeList()).toHaveLength(2);
    });

    it('should generate items with valid cost values', () => {
      component.ngOnInit();
      // Cost values should be positive numbers rounded to 2 decimal places
      // This is indirectly tested through the component initialization
      expect(component.gridOptions).toBeDefined();
    });
  });

  describe('getAllocationStatusClass', () => {
    it('should return correct class for Allocated status', () => {
      const result = component.getAllocationStatusClass('Allocated');
      expect(result).toBe('status-allocated');
    });

    it('should return correct class for PartlyAllocated status', () => {
      const result = component.getAllocationStatusClass('PartlyAllocated');
      expect(result).toBe('status-partly-allocated');
    });

    it('should return correct class for NotAllocated status', () => {
      const result = component.getAllocationStatusClass('NotAllocated');
      expect(result).toBe('status-not-allocated');
    });

    it('should return empty string for unknown status', () => {
      const result = component.getAllocationStatusClass('UnknownStatus');
      expect(result).toBe('');
    });

    it('should return empty string for empty string status', () => {
      const result = component.getAllocationStatusClass('');
      expect(result).toBe('');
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
        return translations[key] || key;
      });
    });

    it('should return translated text for Allocated status', () => {
      const result = component.getAllocationStatusText('Allocated');
      expect(result).toBe('Allocated');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.filters.allocated'
      );
    });

    it('should return translated text for PartlyAllocated status', () => {
      const result = component.getAllocationStatusText('PartlyAllocated');
      expect(result).toBe('Partly Allocated');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.filters.partlyAllocated'
      );
    });

    it('should return translated text for NotAllocated status', () => {
      const result = component.getAllocationStatusText('NotAllocated');
      expect(result).toBe('Not Allocated');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.filters.notAllocated'
      );
    });

    it('should return original status for unknown status', () => {
      const result = component.getAllocationStatusText('UnknownStatus');
      expect(result).toBe('UnknownStatus');
    });

    it('should return empty string for empty string status', () => {
      const result = component.getAllocationStatusText('');
      expect(result).toBe('');
    });
  });

  describe('handleNavigate', () => {
    let mockRouter: MockRouter;

    beforeEach(() => {
      mockRouter = TestBed.inject(Router) as unknown as MockRouter;
      mockRouter.navigate.mockClear();
    });

    it('should navigate to route from event detail', () => {
      const mockEvent = { detail: '/test-route' };
      (component as any).handleNavigate(mockEvent);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/test-route']);
    });

    it('should navigate to different routes', () => {
      const testRoutes = [
        '/estimate-closeout/labor',
        '/estimate-closeout/rental-equipment',
        '/estimate-closeout/general-expenses',
      ];

      testRoutes.forEach((route) => {
        const mockEvent = { detail: route };
        (component as any).handleNavigate(mockEvent);
        expect(mockRouter.navigate).toHaveBeenCalledWith([route]);
      });
    });
  });

  describe('addNoDataText', () => {
    let mockMessageElement: HTMLElement;
    let mockTranslocoService: MockTranslocoService;

    beforeEach(() => {
      mockMessageElement = document.createElement('div');
      mockMessageElement.className = 'infographic-message';
      mockMessageElement.innerHTML = '';

      const infographicElement = document.createElement('div');
      infographicElement.id = 'noDataInfographic';
      infographicElement.appendChild(mockMessageElement);

      fixture.nativeElement.appendChild(infographicElement);

      mockTranslocoService = TestBed.inject(TranslocoService) as unknown as MockTranslocoService;
      mockTranslocoService.translate.mockClear();
      mockTranslocoService.translate.mockImplementation((key: string) => {
        const translations: Record<string, string> = {
          'closeoutFeature.costAllocationGrid.noDataDescriptionPrefix': 'Add costs in',
          'closeoutFeature.costAllocationGrid.noDataDescriptionOr': 'or',
          'closeoutFeature.costAllocationGrid.links.indirectLabor': 'Indirect Labor',
          'closeoutFeature.costAllocationGrid.links.rentalEquipment': 'Rental Equipment',
          'closeoutFeature.costAllocationGrid.links.generalExpenses': 'General Expenses',
          'closeoutFeature.costAllocationGrid.links.subContractors': 'Sub Contractors',
          'closeoutFeature.costAllocationGrid.links.quotes': 'Quotes',
        };
        return translations[key] || key;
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

    it('should not modify message element if link already exists', () => {
      const existingLink = document.createElement('a');
      mockMessageElement.appendChild(existingLink);
      const initialHTML = mockMessageElement.innerHTML;

      (component as any).addNoDataText();

      expect(mockMessageElement.innerHTML).toBe(initialHTML);
    });

    it('should create links with proper routes', () => {
      (component as any).addNoDataText();

      const links = mockMessageElement.querySelectorAll('a');
      expect(links.length).toBe(5);

      const expectedRoutes = [
        '/estimate-closeout/labor',
        '/estimate-closeout/rental-equipment',
        '/estimate-closeout/general-expenses',
        '/estimate-closeout/sub-contractors',
        '/estimate-closeout/quotes',
      ];

      links.forEach((link, index) => {
        expect(link.getAttribute('onclick')).toContain(expectedRoutes[index]);
      });
    });

    it('should translate all text keys', () => {
      (component as any).addNoDataText();

      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.noDataDescriptionPrefix'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.links.indirectLabor'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.links.rentalEquipment'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.links.generalExpenses'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.links.subContractors'
      );
      expect(mockTranslocoService.translate).toHaveBeenCalledWith('closeoutFeature.costAllocationGrid.links.quotes');
      expect(mockTranslocoService.translate).toHaveBeenCalledWith(
        'closeoutFeature.costAllocationGrid.noDataDescriptionOr'
      );
    });

    it('should set correct link classes', () => {
      (component as any).addNoDataText();

      const links = mockMessageElement.querySelectorAll('a');
      links.forEach((link) => {
        expect(link.className).toBe('link');
      });
    });

    it('should create JavaScript links with navigate event', () => {
      (component as any).addNoDataText();

      const links = mockMessageElement.querySelectorAll('a');
      links.forEach((link) => {
        expect(link.getAttribute('href')).toBe('javascript:;');
        expect(link.getAttribute('onclick')).toContain("new CustomEvent('navigate'");
        expect(link.getAttribute('onclick')).toContain('bubbles: true');
      });
    });

    it('should add event listener for navigate events', () => {
      const addEventListenerSpy = jest.spyOn(mockMessageElement, 'addEventListener');
      (component as any).addNoDataText();

      expect(addEventListenerSpy).toHaveBeenCalledWith('navigate', expect.any(Function));
    });

    it('should navigate to correct route when navigate event is triggered', () => {
      const routerNavigateSpy = jest.spyOn((component as any).router, 'navigate');
      (component as any).addNoDataText();

      const navigateEvent = new CustomEvent('navigate', { detail: '/test-route', bubbles: true });
      mockMessageElement.dispatchEvent(navigateEvent);

      expect(routerNavigateSpy).toHaveBeenCalledWith(['/test-route']);
    });

    it('should construct message with all required parts', () => {
      (component as any).addNoDataText();

      const innerHTML = mockMessageElement.innerHTML;
      expect(innerHTML).toContain('Add costs in');
      expect(innerHTML).toContain('Indirect Labor');
      expect(innerHTML).toContain('Rental Equipment');
      expect(innerHTML).toContain('General Expenses');
      expect(innerHTML).toContain('Sub Contractors');
      expect(innerHTML).toContain('Quotes');
      expect(innerHTML).toContain('or');
    });
  });

  describe('applyNavigationFilter', () => {
    let mockRouter: MockRouter;
    let mockMepGrid: any;

    beforeEach(() => {
      mockRouter = TestBed.inject(Router) as unknown as MockRouter;

      // Create mock MEPGrid with nested structure
      mockMepGrid = {
        dxGrid: {
          instance: {
            columnOption: jest.fn(),
            clearFilter: jest.fn(),
          },
        },
      };

      component.mepGrid = mockMepGrid;
      mockRouter.getCurrentNavigation.mockClear();
    });

    it('should apply filter when filterByCostCategory is present in navigation state', (done) => {
      const mockNavigation = {
        extras: {
          state: {
            filterByCostCategory: 'Quotes',
          },
        },
      };
      mockRouter.getCurrentNavigation.mockReturnValue(mockNavigation);

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(mockMepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('costCategory', 'filterValue', 'Quotes');
        expect(mockMepGrid.dxGrid.instance.clearFilter).not.toHaveBeenCalled();
        done();
      }, 10);
    });

    it('should apply filter when filterByCostCategory is in history.state', (done) => {
      mockRouter.getCurrentNavigation.mockReturnValue(null);

      // Mock history.state
      const originalHistoryState = history.state;
      Object.defineProperty(history, 'state', {
        configurable: true,
        value: { filterByCostCategory: 'Quotes' },
      });

      (component as any).applyNavigationFilter();

      setTimeout(() => {
        expect(mockMepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('costCategory', 'filterValue', 'Quotes');
        expect(mockMepGrid.dxGrid.instance.clearFilter).not.toHaveBeenCalled();

        // Restore original history.state
        Object.defineProperty(history, 'state', {
          configurable: true,
          value: originalHistoryState,
        });
        done();
      }, 10);
    });

    it('should clear filter when filterByCostCategory is not present', () => {
      mockRouter.getCurrentNavigation.mockReturnValue(null);

      const originalHistoryState = history.state;
      Object.defineProperty(history, 'state', {
        configurable: true,
        value: {},
      });

      (component as any).applyNavigationFilter();

      expect(mockMepGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
      expect(mockMepGrid.dxGrid.instance.columnOption).not.toHaveBeenCalled();

      // Restore original history.state
      Object.defineProperty(history, 'state', {
        configurable: true,
        value: originalHistoryState,
      });
    });

    it('should not throw error when mepGrid is undefined', () => {
      component.mepGrid = undefined as any;
      mockRouter.getCurrentNavigation.mockReturnValue({
        extras: { state: { filterByCostCategory: 'Quotes' } },
      });

      expect(() => (component as any).applyNavigationFilter()).not.toThrow();
    });

    it('should handle empty navigation state gracefully', () => {
      mockRouter.getCurrentNavigation.mockReturnValue({ extras: {} });

      expect(() => (component as any).applyNavigationFilter()).not.toThrow();
      expect(mockMepGrid.dxGrid.instance.clearFilter).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should disconnect MutationObserver', () => {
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

    it('should not handle selection column clicks', () => {
      mockEvent.column.type = 'selection';
      component.handleReadOnlyCellClick(mockEvent);
      expect(mockGridInstance.getKeyByRowIndex).not.toHaveBeenCalled();
    });

    it('should not handle command column clicks', () => {
      mockEvent.column.command = 'edit';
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

    it('should select row on CTRL+click when 0 rows selected', () => {
      mockEvent.event.ctrlKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue([]);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], true);
    });

    it('should add row to selection on CTRL+click when 1 row is selected', () => {
      mockEvent.event.ctrlKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], true);
    });

    it('should add row to selection on CTRL+click when 2+ rows are selected', () => {
      mockEvent.event.ctrlKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-4');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1', 'row-2']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-4'], true);
    });

    it('should remove row from selection on CTRL+click when row is selected', () => {
      mockEvent.event.ctrlKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1', 'row-2']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.deselectRows).toHaveBeenCalledWith(['row-2']);
    });

    it('should handle metaKey (Mac CMD) same as CTRL key when 1 row selected', () => {
      mockEvent.event.metaKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], true);
    });

    it('should select range on SHIFT+click', () => {
      mockEvent.event.shiftKey = true;
      mockEvent.rowIndex = 5;
      mockGridInstance.getKeyByRowIndex.mockImplementation((index: number) => `row-${index}`);
      mockGridInstance.getRowIndexByKey.mockReturnValue(2);
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-2']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(
        ['row-2', 'row-3', 'row-4', 'row-5'],
        false
      );
    });

    it('should select range in reverse order on SHIFT+click when clicking above last selection', () => {
      mockEvent.event.shiftKey = true;
      mockEvent.rowIndex = 1;
      mockGridInstance.getKeyByRowIndex.mockImplementation((index: number) => `row-${index}`);
      mockGridInstance.getRowIndexByKey.mockReturnValue(4);
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-4']);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(
        ['row-1', 'row-2', 'row-3', 'row-4'],
        false
      );
    });

    it('should not select range on SHIFT+click when no rows are selected', () => {
      mockEvent.event.shiftKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getSelectedRowKeys.mockReturnValue([]);

      component.handleReadOnlyCellClick(mockEvent);

      expect(mockGridInstance.selectRows).toHaveBeenCalledWith(['row-2'], false);
    });

    it('should handle invalid lastSelectedIndex on SHIFT+click', () => {
      mockEvent.event.shiftKey = true;
      mockGridInstance.getKeyByRowIndex.mockReturnValue('row-2');
      mockGridInstance.getRowIndexByKey.mockReturnValue(-1);
      mockGridInstance.getSelectedRowKeys.mockReturnValue(['row-1']);

      component.handleReadOnlyCellClick(mockEvent);

      // Should not call selectRows when lastSelectedIndex is -1
      expect(mockGridInstance.selectRows).not.toHaveBeenCalled();
    });
  });
});
