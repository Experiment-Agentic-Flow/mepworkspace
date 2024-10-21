import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsGridComponent } from './products-grid.component';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { MOCK_PRODUCTS, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_FOUR, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';
import { ElementRef, SimpleChanges } from '@angular/core';

const PER_PAGE = 50;
const ITEM_HEIGHT = 200;
const ITEM_WIDTH = 100;
const COLUMNS = 3;
const ROWS = 2;
const MARGIN = 10;
const SCROLL_TOP = 50;
const START_INDEX = 0;
const END_INDEX = 5;
const TOTAL_HEIGHT = 100;
const CONTAINER_WIDTH = 200;
const CONTAINER_HEIGHT = 300;

const mockedConfig = {
  perPage: PER_PAGE,
  itemHeight: ITEM_HEIGHT,
  itemWidth: ITEM_WIDTH,
  columns: COLUMNS,
  rows: ROWS,
  margin: MARGIN,
};

const changes = {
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
          useValue: {
            nativeElement: {
              scrollTop: 0,
              scrollTo: jest.fn(),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    component.config = mockedConfig;
    component.columns = COLUMNS;
    component.items = MOCK_PRODUCTS;
    component.productContainer = TestBed.inject(ElementRef);
    productListScrollService = TestBed.inject(ProductListScrollService);
    jest.spyOn(productListScrollService, 'init').mockImplementation(() => {});
    jest.spyOn(productListScrollService, 'getStartIndex').mockReturnValue(START_INDEX);
    jest.spyOn(productListScrollService, 'getEndIndex').mockReturnValue(END_INDEX);
    jest.spyOn(productListScrollService, 'getRow').mockReturnValue(START_INDEX);
    jest.spyOn(productListScrollService, 'getCol').mockReturnValue(START_INDEX);
    jest.spyOn(productListScrollService, 'getOffsetTop').mockReturnValue(START_INDEX);
    jest.spyOn(productListScrollService, 'getOffsetLeft').mockReturnValue(START_INDEX);
    jest.spyOn(productListScrollService, 'getTotalHeight').mockReturnValue(TOTAL_HEIGHT);
    jest.spyOn(productListScrollService, 'getContainerWidth').mockReturnValue(CONTAINER_WIDTH);
    jest.spyOn(productListScrollService, 'getContainerHeight').mockReturnValue(CONTAINER_HEIGHT);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should scroll to top when transformedFilters change', () => {
    const changes: SimpleChanges = {
      transformedFilters: {
        currentValue: [],
        previousValue: [],
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.ngOnChanges(changes);
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('should initialize endIndex on ngOnInit', () => {
    component.config = { rows: ROWS } as ProductListConfig;
    component.ngOnInit();
    expect(component.endIndex).toBe(ROWS * COLUMNS);
  });

  it('should handle changes in items on ngOnChanges', () => {
    jest.spyOn(component, 'buildContainer');
    component.ngOnChanges(changes);
    expect(component.buildContainer).toHaveBeenCalled();
  });

  it('should handle scroll event', () => {
    component.isLoading = false;
    component.containerHeight = CONTAINER_HEIGHT;
    const event = { target: { scrollTop: SCROLL_TOP } } as unknown as Event;
    component.onScroll(event);
    expect(component.startIndex).toBe(START_INDEX);
    expect(component.endIndex).toBe(END_INDEX);
  });

  it('should set virtual items', () => {
    component.items = MOCK_PRODUCTS;
    component.setVirtualItems(START_INDEX, END_INDEX);
    expect(component.virtualItems.length).toBe(END_INDEX - START_INDEX);
  });

  it('should build container', () => {
    component.buildContainer();
    expect(component.totalHeight).toBe(TOTAL_HEIGHT);
    expect(component.containerWidth).toBe(CONTAINER_WIDTH);
    expect(component.containerHeight).toBe(CONTAINER_HEIGHT);
  });

  it('should call setVirtualItems if endIndex - config.columns < items.length', () => {
    component.config = { rows: ROWS, perPage: PER_PAGE } as ProductListConfig;
    component.items = MOCK_PRODUCTS;
    component.endIndex = END_INDEX;
    const setVirtualItemsSpy = jest.spyOn(component, 'setVirtualItems');
    component.onScroll({ target: { scrollTop: 100 } } as unknown as Event);
    expect(setVirtualItemsSpy).toHaveBeenCalledWith(component.startIndex, component.endIndex);
  });

  it('should scroll correctly for GRID_COLUMN_COUNT_FOUR', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.endIndex = 12;
    component.productContainer.nativeElement.scrollTop = 200;
    const blockDifference =
      component.endIndex / GRID_COLUMN_COUNT_THREE - Math.ceil(component.endIndex / GRID_COLUMN_COUNT_FOUR);
    const expectedScrollPosition = 200 - component.config.itemHeight * blockDifference;
    component.recalculateGridPositions();
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, expectedScrollPosition);
  });

  it('should scroll correctly for GRID_COLUMN_COUNT_THREE', () => {
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.endIndex = 12;
    component.productContainer.nativeElement.scrollTop = 200;
    const blockDifference =
      component.endIndex / GRID_COLUMN_COUNT_THREE - Math.ceil(component.endIndex / GRID_COLUMN_COUNT_FOUR);
    const expectedScrollPosition = 200 + component.config.itemHeight * blockDifference;
    component.recalculateGridPositions();
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, expectedScrollPosition);
  });

  it('should handle edge case when endIndex is zero', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.endIndex = 0;
    component.productContainer.nativeElement.scrollTop = 200;
    component.recalculateGridPositions();
    expect(component.productContainer.nativeElement.scrollTo).toHaveBeenCalledWith(0, 200);
  });

  it('should call rebuildGridPositions when columns change', () => {
    const changes: SimpleChanges = {
      columns: {
        currentValue: GRID_COLUMN_COUNT_FOUR,
        previousValue: GRID_COLUMN_COUNT_THREE,
        firstChange: false,
        isFirstChange: () => false,
      },
    };

    jest.spyOn(component, 'recalculateGridPositions');
    component.ngOnChanges(changes);
    expect(component.recalculateGridPositions).toHaveBeenCalled();
  });

  it('should not call rebuildGridPositions when columns do not change', () => {
    const changes: SimpleChanges = {
      items: {
        currentValue: [],
        previousValue: [],
        firstChange: false,
        isFirstChange: () => false,
      },
    };
    jest.spyOn(component, 'recalculateGridPositions');
    component.ngOnChanges(changes);
    expect(component.recalculateGridPositions).not.toHaveBeenCalled();
  });

  it('should initialize grid and set endIndex when items change', () => {
    const changes: SimpleChanges = {
      items: {
        currentValue: [{ id: 1 }, { id: 2 }] as any,
        previousValue: [],
        firstChange: false,
        isFirstChange: () => false,
      },
    };
    jest.spyOn(component, 'initGrid');
    component.ngOnChanges(changes);
    expect(component.initGrid).toHaveBeenCalled();
    expect(component.endIndex).toBe(component.config.rows * component.columns);
  });

  it('should set isLoading to true and emit loadProducts when isLoadNext is true', () => {
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    component.items = MOCK_PRODUCTS.slice(0, 10);
    component.config.perPage = 10;
    component.issetPages = true;
    component.loadNext(9);
    expect(component.isLoading).toBe(true);
    expect(loadProductsSpy).toHaveBeenCalledWith(true);
  });

  it('should not set isLoading to true or emit loadProducts when isLoadNext is false', () => {
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    component.loadNext(8);
    expect(component.isLoading).toBe(false);
    expect(loadProductsSpy).not.toHaveBeenCalled();
  });

  it('should handle case when items length is not equal to perPage', () => {
    component.items = MOCK_PRODUCTS.slice(0, 5);
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');

    component.loadNext(4);

    expect(component.isLoading).toBe(false);
    expect(loadProductsSpy).not.toHaveBeenCalled();
  });

  it('should handle case when items length is equal to perPage but index is not at the end', () => {
    component.items = MOCK_PRODUCTS.slice(0, 10);
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    component.loadNext(5);
    expect(component.isLoading).toBe(false);
    expect(loadProductsSpy).not.toHaveBeenCalled();
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_FOUR', () => {
    const expectedValue = 10;
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.endIndex = expectedValue;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);

    expect(component.endIndex).toBe(expectedValue);
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_THREE from GRID_COLUMN_COUNT_FOUR', () => {
    const expectedValue = 20;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.endIndex = expectedValue;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_FOUR);

    expect(component.endIndex).toBe(expectedValue);
  });

  it('should not change endIndex when columns change to GRID_COLUMN_COUNT_THREE from GRID_COLUMN_COUNT_FOUR and endIndex is greater', () => {
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.endIndex = 30;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_FOUR);

    expect(component.endIndex).toBe(30);
  });

  it('should not change endIndex when columns change to GRID_COLUMN_COUNT_FOUR and endIndex is already correct', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.endIndex = component.config.rows * component.columns;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);

    expect(component.endIndex).toBe(component.config.rows * component.columns);
  });

  it('should emit productClicked event with the correct product when onProductClick is called', () => {
    const product = { id: 1, name: 'Sample Product' } as any;
    jest.spyOn(component.productClicked, 'emit');

    component.onProductClick(product);

    expect(component.productClicked.emit).toHaveBeenCalledWith(product);
  });
});
