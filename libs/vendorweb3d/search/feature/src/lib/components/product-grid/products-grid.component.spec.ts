import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsGridComponent } from './products-grid.component';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { MOCK_PRODUCTS, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';

const PER_PAGE = 50;
const ITEM_HEIGHT = 200;
const ITEM_WIDTH = 100;
const COLUMNS = 4;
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
      providers: [ProductListScrollService],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    component.config = mockedConfig;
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

  it('should initialize endIndex on ngOnInit', () => {
    component.config = { rows: ROWS, columns: COLUMNS } as ProductListConfig;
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

  it('should load next items', () => {
    component.items = MOCK_PRODUCTS;
    const expectedIndex = 59;
    component.startFrom = START_INDEX;
    component.config = { perPage: PER_PAGE, rows: ROWS, columns: COLUMNS } as ProductListConfig;
    jest.spyOn(component.loadProducts, 'emit');

    component.loadNext(expectedIndex);
    expect(component.isLoading).toBe(true);
  });

  it('should build container', () => {
    component.buildContainer();
    expect(component.totalHeight).toBe(TOTAL_HEIGHT);
    expect(component.containerWidth).toBe(CONTAINER_WIDTH);
    expect(component.containerHeight).toBe(CONTAINER_HEIGHT);
  });

  it('should call setVirtualItems if endIndex - config.columns < items.length', () => {
    component.config = { rows: ROWS, columns: COLUMNS, perPage: PER_PAGE } as ProductListConfig;
    component.items = MOCK_PRODUCTS;
    component.endIndex = END_INDEX;
    const setVirtualItemsSpy = jest.spyOn(component, 'setVirtualItems');
    component.onScroll({ target: { scrollTop: 100 } } as unknown as Event);
    expect(setVirtualItemsSpy).toHaveBeenCalledWith(component.startIndex, component.endIndex);
  });
});
