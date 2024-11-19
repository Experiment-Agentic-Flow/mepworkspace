import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsGridComponent } from './products-grid.component';
import { ElementRef } from '@angular/core';
import { ProductListScrollService } from '../../services/product-list-scroll.service';
import { ProductItem } from '@hcworkspace/sxmobile/projects/model';

const PER_PAGE = 50;
const ITEM_HEIGHT = 200;
const ITEM_WIDTH = 100;
const COLUMNS = 3;
const ROWS = 2;
const MARGIN = 10;

describe('ProductsGridComponent', () => {
  let component: ProductsGridComponent;
  let fixture: ComponentFixture<ProductsGridComponent>;
  let productListScrollService: jest.Mocked<ProductListScrollService>;

  const mockedConfig = {
    perPage: PER_PAGE,
    itemHeight: ITEM_HEIGHT,
    itemWidth: ITEM_WIDTH,
    columns: COLUMNS,
    rows: ROWS,
    margin: MARGIN,
  };
  const mockItems: ProductItem[] = [
    { id: '1', productName: 'Product 1' },
    { id: '2', productName: 'Product 2' },
  ];
  const mockElementRef = new ElementRef({ scrollTo: jest.fn() });

  beforeEach(async () => {
    productListScrollService = {
      init: jest.fn(),
      getStartIndex: jest.fn().mockReturnValue(0),
      getEndIndex: jest.fn().mockReturnValue(4),
      getRow: jest.fn().mockReturnValue(0),
      getCol: jest.fn().mockReturnValue(0),
      getOffsetTop: jest.fn().mockReturnValue(0),
      getOffsetLeft: jest.fn().mockReturnValue(0),
      getTotalHeight: jest.fn().mockReturnValue(200),
      getContainerWidth: jest.fn().mockReturnValue(500),
      getContainerHeight: jest.fn().mockReturnValue(100),
    } as unknown as jest.Mocked<ProductListScrollService>;

    await TestBed.configureTestingModule({
      declarations: [ProductsGridComponent],
      providers: [{ provide: ProductListScrollService, useValue: productListScrollService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    component.productContainer = mockElementRef;
    component.config = mockedConfig;
    component.items = mockItems;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the grid with config', () => {
    component.initGrid();
    expect(productListScrollService.init).toHaveBeenCalledWith(mockedConfig, mockItems.length, component.columns);
    expect(component.endIndex).toBe(mockedConfig.rows * component.columns);
  });

  it('should initialize the grid with config when endIndex !== 0', () => {
    component.endIndex = 1;
    component.initGrid();
    expect(productListScrollService.init).toHaveBeenCalledWith(mockedConfig, mockItems.length, component.columns);
  });

  it('should set virtual items correctly', () => {
    component.setVirtualItems(0, 2);
    expect(component.virtualItems.length).toBe(2);
    expect(component.virtualItems[0]).toMatchObject({ offsetTop: 0, offsetLeft: 0, data: mockItems[0] });
  });

  it('should calculate container dimensions and set virtual items on buildContainer', () => {
    component.cardView = true;
    component.buildContainer();
    expect(component.totalHeight).toBe(200);
    expect(component.containerWidth).toBe('500px');
    expect(component.containerHeight).toBe(100);
  });

  it('should emit loadProducts when onScroll reaches end of page', () => {
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    productListScrollService.getEndIndex = jest.fn().mockReturnValue(50);
    component.currentPage = 1;
    component.onScroll({ target: { scrollTop: 100 } } as unknown as Event);
    expect(loadProductsSpy).toHaveBeenCalledWith(true);
  });

  it('should reset the grid', () => {
    component.resetGrid();
    expect(component.startIndex).toBe(0);
    expect(component.endIndex).toBe(mockedConfig.rows * component.columns);
    expect(component.virtualItems).toEqual([]);
    expect(component.items).toEqual([]);
    expect(component.containerHeight).toBe(0);
    expect(component.totalHeight).toBe(0);
  });

  it('should clear the previous timeout if scrollTimeout exists', () => {
    const clearTimeoutSpy = jest.spyOn(window, 'clearTimeout');

    component['scrollTimeout'] = setTimeout(() => {}, 200);
    const previousTimeout = component['scrollTimeout'];

    component.onScrollEnd();

    expect(clearTimeoutSpy).toHaveBeenCalledWith(previousTimeout);
  });

  it('should set a new timeout for 200ms', () => {
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout');

    component.onScrollEnd();

    const currentTimeout = component['scrollTimeout'];

    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 200);
    expect(currentTimeout).toBeTruthy();
  });

  it('should emit onscrollend event after 200ms', () => {
    jest.useFakeTimers();
    const emitSpy = jest.spyOn(component.onscrollend, 'emit');

    component.onScrollEnd();

    jest.advanceTimersByTime(200);

    expect(emitSpy).toHaveBeenCalledWith(true);
  });
});
