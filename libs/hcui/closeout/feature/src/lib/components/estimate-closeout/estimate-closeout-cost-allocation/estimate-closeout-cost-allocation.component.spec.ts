import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { EstimateCloseoutCostAllocationComponent, CostCategory, AllocationStatus } from './estimate-closeout-cost-allocation.component';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;
  let translocoService: jest.Mocked<TranslocoService>;
  let hcuiEstimatesApi: jest.Mocked<Partial<HcuiEstimatesApi>>;

  beforeEach(async () => {
    const translocoServiceMock = {
      translate: jest.fn((key: string) => key),
      langChanges$: of('en-US')
    };

    const hcuiEstimatesApiMock = {
      currencySymbol$: of('$')
    };

    await TestBed.configureTestingModule({
      imports: [EstimateCloseoutCostAllocationComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiMock }
      ]
    }).compileComponents();

    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
    hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi) as jest.Mocked<Partial<HcuiEstimatesApi>>;
    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize with default properties', () => {
      expect(component.wbsColumns).toEqual(['Area', 'Phase', 'System', 'WBS1', 'WBS2']);
      expect(component.currencySymbol).toBe('');
      expect(component.gridOptions).toBeDefined();
    });

    it('should initialize cost category filter options', () => {
      expect(component.costCategoryFilterOptions).toHaveLength(6);
      expect(component.costCategoryFilterOptions[0]).toEqual({ value: 'All', text: 'All' });
      expect(component.costCategoryFilterOptions[1]).toEqual({ value: CostCategory.IndirectLabor, text: 'Indirect Labor' });
    });

    it('should initialize allocation status filter options', () => {
      expect(component.allocationStatusFilterOptions).toHaveLength(4);
      expect(component.allocationStatusFilterOptions[0]).toEqual({ value: AllocationStatus.All, text: 'All' });
      expect(component.allocationStatusFilterOptions[1]).toEqual({ value: AllocationStatus.Allocated, text: 'Allocated' });
    });
  });

  describe('ngOnInit', () => {
    it('should call initialization methods', () => {
      const initializeDataSourceSpy = jest.spyOn(component as any, 'initializeDataSource');
      const setupGridOptionsSpy = jest.spyOn(component as any, 'setupGridOptions');
      const setupTranslationsSpy = jest.spyOn(component as any, 'setupTranslations');

      component.ngOnInit();

      expect(initializeDataSourceSpy).toHaveBeenCalled();
      expect(setupGridOptionsSpy).toHaveBeenCalled();
      expect(setupTranslationsSpy).toHaveBeenCalled();
    });
  });

  describe('initializeDataSource', () => {
    it('should create a DataSource with mock data', () => {
      component['initializeDataSource']();

      expect(component.dataSource).toBeDefined();
      expect(component.dataSource['_store']).toBeDefined();
    });
  });

  describe('setupGridOptions', () => {
    beforeEach(() => {
      component['initializeDataSource']();
    });

    it('should set dataSource and keyExpr', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.dataSource).toBe(component.dataSource);
      expect(component.gridOptions.keyExpr).toBe('id');
    });

    it('should set grid height', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.height).toBe('calc(100vh - 200px)');
    });

    it('should configure editing options to disable all editing', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.editing).toBeDefined();
      expect(component.gridOptions.editing.allowUpdating).toBe(false);
    });

    it('should configure selection options', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.selection).toBeDefined();
      expect(component.gridOptions.selection.mode).toBe('multiple');
      expect(component.gridOptions.selection.showCheckBoxesMode).toBe('always');
    });

    it('should configure sorting with multiple mode', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.sorting).toEqual({ mode: 'multiple' });
    });

    it('should configure filter row as visible', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.filterRow).toEqual({ visible: true });
    });

    it('should configure virtual scrolling', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.scrolling).toEqual({
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual'
      });
    });

    it('should configure toolbar as visible', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.toolbarOptions.visible).toBe(true);
    });

    it('should configure state storing with localStorage', () => {
      component['setupGridOptions']();

      expect(component.gridOptions.stateStoring).toEqual({
        enabled: true,
        type: 'localStorage',
        storageKey: 'costAllocationGridState'
      });
    });

    it('should call initializeColumns', () => {
      const initializeColumnsSpy = jest.spyOn(component as any, 'initializeColumns');

      component['setupGridOptions']();

      expect(initializeColumnsSpy).toHaveBeenCalled();
    });
  });

  describe('initializeColumns', () => {
    beforeEach(() => {
      component.gridOptions.columns = [];
    });

    it('should create selection column', () => {
      component['initializeColumns']();

      const selectionColumn = component.gridOptions.columns[0];
      expect(selectionColumn.type).toBe('selection');
      expect(selectionColumn.width).toBe(50);
      expect(selectionColumn.allowFiltering).toBe(false);
      expect(selectionColumn.allowSorting).toBe(false);
    });

    it('should create description column', () => {
      component['initializeColumns']();

      const descriptionColumn = component.gridOptions.columns[1];
      expect(descriptionColumn.dataField).toBe('description');
      expect(descriptionColumn.dataType).toBe('string');
      expect(descriptionColumn.allowSorting).toBe(true);
    });

    it('should create cost category column with lookup', () => {
      component['initializeColumns']();

      const costCategoryColumn = component.gridOptions.columns[2];
      expect(costCategoryColumn.dataField).toBe('costCategory');
      expect(costCategoryColumn.dataType).toBe('string');
      expect(costCategoryColumn.allowSorting).toBe(true);
      expect(costCategoryColumn.lookup).toBeDefined();
      expect(costCategoryColumn.lookup.dataSource).toBe(component.costCategoryFilterOptions);
      expect(costCategoryColumn.lookup.valueExpr).toBe('value');
      expect(costCategoryColumn.lookup.displayExpr).toBe('text');
    });

    it('should create cost column with currency symbol in caption', () => {
      translocoService.translate.mockReturnValue('Cost');
      component.currencySymbol = '$';

      component['initializeColumns']();

      const costColumn = component.gridOptions.columns[3];
      expect(costColumn.dataField).toBe('cost');
      expect(costColumn.dataType).toBe('number');
      expect(costColumn.caption).toContain('$');
      expect(costColumn.allowSorting).toBe(true);
    });

    it('should configure cost column with fixedPoint format', () => {
      component['initializeColumns']();

      const costColumn = component.gridOptions.columns[3];
      expect(costColumn.format).toEqual({
        type: 'fixedPoint',
        precision: 2
      });
    });

    it('should create dynamic WBS columns', () => {
      component.wbsColumns = ['Area', 'Phase', 'System'];

      component['initializeColumns']();

      expect(component.gridOptions.columns.length).toBe(7);

      const areaColumn = component.gridOptions.columns[4];
      expect(areaColumn.dataField).toBe('area');
      expect(areaColumn.caption).toBe('Area');
      expect(areaColumn.dataType).toBe('string');
      expect(areaColumn.allowSorting).toBe(true);
    });

    it('should configure WBS columns with allocation status lookup', () => {
      component.wbsColumns = ['Area'];

      component['initializeColumns']();

      const areaColumn = component.gridOptions.columns[4];
      expect(areaColumn.lookup).toBeDefined();
      expect(areaColumn.lookup.dataSource).toBe(component.allocationStatusFilterOptions);
      expect(areaColumn.lookup.valueExpr).toBe('value');
      expect(areaColumn.lookup.displayExpr).toBe('text');
    });

    it('should sort WBS columns alphabetically', () => {
      component.wbsColumns = ['WBS2', 'Area', 'Phase'];

      component['initializeColumns']();

      expect(component.gridOptions.columns[4].caption).toBe('Area');
      expect(component.gridOptions.columns[5].caption).toBe('Phase');
      expect(component.gridOptions.columns[6].caption).toBe('WBS2');
    });

    it('should translate column captions', () => {
      translocoService.translate.mockImplementation((key: string) => {
        const translations: Record<string, string> = {
          'closeoutFeature.costAllocationGrid.columns.description': 'Description',
          'closeoutFeature.costAllocationGrid.columns.costCategory': 'Cost Category',
          'closeoutFeature.costAllocationGrid.columns.cost': 'Cost'
        };
        return translations[key] || key;
      });

      component['initializeColumns']();

      expect(component.gridOptions.columns[1].caption).toBe('Description');
      expect(component.gridOptions.columns[2].caption).toBe('Cost Category');
      expect(component.gridOptions.columns[3].caption).toContain('Cost');
    });
  });

  describe('setupTranslations', () => {
    it('should subscribe to language changes and trigger update', () => {
      const updateColumnCaptionsSpy = jest.spyOn(component as any, 'updateColumnCaptions');

      component['setupTranslations']();

      expect(updateColumnCaptionsSpy).toHaveBeenCalled();
    });

    it('should subscribe to currencySymbol$ and update currencySymbol', () => {
      const updateColumnCaptionsSpy = jest.spyOn(component as any, 'updateColumnCaptions');

      component['setupTranslations']();

      expect(component.currencySymbol).toBe('$');
      expect(updateColumnCaptionsSpy).toHaveBeenCalled();
    });
  });

  describe('updateColumnCaptions', () => {
    it('should update cost category filter options with translations', () => {
      const translationMap: Record<string, string> = {
        'closeoutFeature.costAllocationGrid.filters.all': 'All Items',
        'closeoutFeature.costAllocationGrid.costCategories.indirectLabor': 'Indirect Labor Trans',
        'closeoutFeature.costAllocationGrid.costCategories.overhead': 'Overhead Trans',
        'closeoutFeature.costAllocationGrid.costCategories.prelims': 'Prelims Trans',
        'closeoutFeature.costAllocationGrid.costCategories.quotes': 'Quotes Trans',
        'closeoutFeature.costAllocationGrid.costCategories.subContractors': 'Sub-contractors Trans'
      };

      translocoService.translate.mockImplementation((key: string) => translationMap[key] || key);

      component['updateColumnCaptions']();

      expect(component.costCategoryFilterOptions[0].text).toBe('All Items');
      expect(component.costCategoryFilterOptions[1].text).toBe('Indirect Labor Trans');
      expect(component.costCategoryFilterOptions[2].text).toBe('Overhead Trans');
      expect(component.costCategoryFilterOptions[3].text).toBe('Prelims Trans');
      expect(component.costCategoryFilterOptions[4].text).toBe('Quotes Trans');
      expect(component.costCategoryFilterOptions[5].text).toBe('Sub-contractors Trans');
    });

    it('should update allocation status filter options with translations', () => {
      const translationMap: Record<string, string> = {
        'closeoutFeature.costAllocationGrid.filters.all': 'All Items',
        'closeoutFeature.costAllocationGrid.filters.allocated': 'Allocated Trans',
        'closeoutFeature.costAllocationGrid.filters.partlyAllocated': 'Partly Allocated Trans',
        'closeoutFeature.costAllocationGrid.filters.notAllocated': 'Not Allocated Trans'
      };

      translocoService.translate.mockImplementation((key: string) => translationMap[key] || key);

      component['updateColumnCaptions']();

      expect(component.allocationStatusFilterOptions[0].text).toBe('All Items');
      expect(component.allocationStatusFilterOptions[1].text).toBe('Allocated Trans');
      expect(component.allocationStatusFilterOptions[2].text).toBe('Partly Allocated Trans');
      expect(component.allocationStatusFilterOptions[3].text).toBe('Not Allocated Trans');
    });

    it('should reinitialize columns after updating translations', () => {
      const initializeColumnsSpy = jest.spyOn(component as any, 'initializeColumns');

      component['updateColumnCaptions']();

      expect(initializeColumnsSpy).toHaveBeenCalled();
    });
  });

  describe('Enums', () => {
    it('should have correct CostCategory enum values', () => {
      expect(CostCategory.IndirectLabor).toBe('IndirectLabor');
      expect(CostCategory.Overhead).toBe('Overhead');
      expect(CostCategory.Prelims).toBe('Prelims');
      expect(CostCategory.Quotes).toBe('Quotes');
      expect(CostCategory.SubContractor).toBe('SubContractor');
    });

    it('should have correct AllocationStatus enum values', () => {
      expect(AllocationStatus.All).toBe('All');
      expect(AllocationStatus.Allocated).toBe('Allocated');
      expect(AllocationStatus.PartlyAllocated).toBe('PartlyAllocated');
      expect(AllocationStatus.NotAllocated).toBe('NotAllocated');
    });
  });
});
