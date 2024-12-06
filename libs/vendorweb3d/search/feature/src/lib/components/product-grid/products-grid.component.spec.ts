import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsGridComponent } from './products-grid.component';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/feature';
import { MOCK_PRODUCTS, VIRTUAL_PRODUCT_MOCK } from '@hcworkspace/vendorweb3d/shared/model';
import { ElementRef, SimpleChanges } from '@angular/core';
import { GRID_COLUMN_COUNT_FOUR, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

const PER_PAGE = 60;
const ITEM_HEIGHT = 200;
const ITEM_WIDTH = 100;
const COLUMNS = 3;
const ROWS = 2;
const MARGIN = 10;

const mockedConfig = {
  perPage: PER_PAGE,
  itemHeight: ITEM_HEIGHT,
  itemWidth: ITEM_WIDTH,
  columns: COLUMNS,
  rows: ROWS,
  margin: MARGIN,
};

const END_INDEX_MOCK = 20;
const SCROLL_TOP_MOCK = 200;

const START_INDEX_MOCK = 0;
const SMALL_END_INDEX_MOCK = 5;

const BLOCK_DIFFERENCE_MOCK =
  END_INDEX_MOCK / GRID_COLUMN_COUNT_THREE - Math.ceil(END_INDEX_MOCK / GRID_COLUMN_COUNT_FOUR);
const SCROLL_POSITION_MOCK = SCROLL_TOP_MOCK - mockedConfig.itemHeight * BLOCK_DIFFERENCE_MOCK;

const elementRefStub = {
  nativeElement: {
    scrollTop: 0,
    scrollTo: jest.fn(),
  },
};

const mockedChanges = {
  items: {
    currentValue: MOCK_PRODUCTS,
    previousValue: [],
    firstChange: true,
    isFirstChange: () => true,
  },
  config: {
    currentValue: mockedConfig,
    previousValue: [],
    firstChange: true,
    isFirstChange: () => true,
  },
};

describe('ProductsGridComponent', () => {
  let component: ProductsGridComponent;
  let fixture: ComponentFixture<ProductsGridComponent>;
  let productListScrollService: ProductListScrollService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductsGridComponent],
      providers: [
        ProductListScrollService,
        {
          provide: ElementRef,
          useValue: elementRefStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    component.productContainer = TestBed.inject(ElementRef);
    productListScrollService = TestBed.inject(ProductListScrollService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should trigger ngOnInit', () => {
    component.config = mockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnInit();
    expect(component.endIndex).toBe(ROWS * COLUMNS);
  });

  it('should trigger changes - columns with proper parameters', () => {
    jest.spyOn(component, 'recalculateGridIndex');
    jest.spyOn(component, 'initGrid');
    jest.spyOn(component, 'recalculateGridPositions');
    const changes: SimpleChanges = {
      ...mockedChanges,
      columns: {
        currentValue: [],
        previousValue: GRID_COLUMN_COUNT_THREE,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.config = mockedConfig;
    component.ngOnChanges(changes);
    expect(component.recalculateGridIndex).toHaveBeenCalledWith(GRID_COLUMN_COUNT_THREE);
    expect(component.initGrid).toHaveBeenCalled();
    expect(component.recalculateGridPositions).toHaveBeenCalled();
  });

  it('should trigger changes - items  with proper parameters, endIndex is zero', () => {
    jest.spyOn(component, 'initGrid');
    component.config = mockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnChanges(mockedChanges);
    expect(component.endIndex).toBe(ROWS * GRID_COLUMN_COUNT_THREE);
    expect(component.initGrid).toHaveBeenCalled();
  });

  it('should trigger changes - transformedFilters with proper parameters, endIndex is no zero', () => {
    jest.spyOn(component, 'initGrid');
    const changes: SimpleChanges = {
      transformedFilters: {
        currentValue: [],
        previousValue: [],
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.endIndex = END_INDEX_MOCK;
    component.config = mockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnChanges(changes);
    expect(component.endIndex).toBe(END_INDEX_MOCK);
    expect(component.initGrid).toHaveBeenCalled();
  });

  it('should set virtual items', () => {
    component.items = MOCK_PRODUCTS;
    component.config = mockedConfig;
    component.setVirtualItems(START_INDEX_MOCK, SMALL_END_INDEX_MOCK);
    expect(component.virtualItems.length).toBe(SMALL_END_INDEX_MOCK);
  });

  it('should call setVirtualItems if endIndex - config.columns < items.length', () => {
    const setVirtualItemsSpy = jest.spyOn(component, 'setVirtualItems');
    jest.spyOn(productListScrollService, 'getStartIndex').mockReturnValue(SMALL_END_INDEX_MOCK);
    jest.spyOn(productListScrollService, 'getEndIndex').mockReturnValue(SMALL_END_INDEX_MOCK * 2);
    component.isLoading = false;
    component.config = mockedConfig;
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.items = MOCK_PRODUCTS;
    component.endIndex = SMALL_END_INDEX_MOCK;
    component.onScroll({ target: { scrollTop: 100 } } as unknown as Event);
    expect(setVirtualItemsSpy).toHaveBeenCalledWith(component.startIndex, component.endIndex);
  });

  it('should set isLoading to true and emit loadProducts when isLoadNext is true', () => {
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    component.items = MOCK_PRODUCTS;
    component.config = mockedConfig;
    component.issetPages = true;
    component.loadNext(PER_PAGE - 1);
    expect(component.isLoading).toBe(true);
    expect(loadProductsSpy).toHaveBeenCalledWith(true);
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_FOUR and endIndex less then rows with column', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.config = mockedConfig;
    component.endIndex = 6;
    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);
    expect(component.endIndex).toBe(ROWS * GRID_COLUMN_COUNT_FOUR);
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_FOUR and endIndex more then rows with column', () => {
    const endIndexValue = 12;
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.config = mockedConfig;
    component.endIndex = endIndexValue;
    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);
    expect(component.endIndex).toBe(endIndexValue);
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_THREE and previous value GRID_COLUMN_COUNT_FOUR  and endIndex less then rows with column', () => {
    component.columns = GRID_COLUMN_COUNT_THREE;
    const changes: SimpleChanges = {
      ...mockedChanges,
      columns: {
        currentValue: [],
        previousValue: GRID_COLUMN_COUNT_FOUR,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.config = mockedConfig;
    component.endIndex = SMALL_END_INDEX_MOCK;
    component.ngOnChanges(changes);
    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);
    expect(component.endIndex).toBe(ROWS * GRID_COLUMN_COUNT_THREE);
  });

  it('should scroll correctly for GRID_COLUMN_COUNT_FOUR', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.endIndex = END_INDEX_MOCK;
    component.config = mockedConfig;
    component.productContainer.nativeElement.scrollTop = SCROLL_TOP_MOCK;
    component.recalculateGridPositions();
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, SCROLL_POSITION_MOCK);
  });

  it('should scroll correctly for GRID_COLUMN_COUNT_THREE', () => {
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.endIndex = END_INDEX_MOCK;
    component.config = mockedConfig;
    component.productContainer.nativeElement.scrollTop = SCROLL_TOP_MOCK;
    component.recalculateGridPositions();
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, SCROLL_POSITION_MOCK);
  });

  it('should emit productClicked event with the correct product when onProductClick is called', () => {
    jest.spyOn(component.productClicked, 'emit');
    component.onProductClick(VIRTUAL_PRODUCT_MOCK);
    expect(component.productClicked.emit).toHaveBeenCalledWith(VIRTUAL_PRODUCT_MOCK);
  });
});
