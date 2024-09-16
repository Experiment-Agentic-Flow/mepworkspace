import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductsGridComponent } from './products-grid.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { MockService } from 'ng-mocks';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { MOCK_PRODUCTS, MOCK_SEARCH_KEY, ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

const MOCKED_PRODUCTS = {
  items: MOCK_PRODUCTS,
  searchWords: MOCK_SEARCH_KEY,
  startIndex: 0,
  recordCount: 60,
};

const PER_PAGE = 60;
const ITEM_HEIGHT = 100;
const ITEM_WIDTH = 50;
const ITEMS_PER_ROW = 2;
const COLUMN_COUNT = 2;
const MARGIN = 10;
const SEARCH_KEY = MOCK_SEARCH_KEY;
const MOCKED_CONFIG: ProductListConfig = {
  perPage: PER_PAGE,
  itemHeight: ITEM_HEIGHT,
  itemWidth: ITEM_WIDTH,
  columns: COLUMN_COUNT,
  rows: ITEMS_PER_ROW,
  margin: MARGIN,
};

const START_INDEX = 0;
const END_INDEX = 2;
const CONTAINER_WIDTH = 200;
const CONTAINER_HEIGHT = 400;
const TOTAL_HEIGHT = 1000;
const OFFSET_LEFT = 50;
const OFFSET_TOP = 100;

describe('ProductsGridComponent', () => {
  let component: ProductsGridComponent;
  let fixture: ComponentFixture<ProductsGridComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let productListScrollService: jest.Mocked<ProductListScrollService>;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      allProducts$: of(MOCKED_PRODUCTS),
      loadProducts: jest.fn(),
    });

    const productListScrollServiceMock = {
      init: jest.fn(),
      getStartIndex: jest.fn().mockReturnValue(START_INDEX),
      getEndIndex: jest.fn().mockReturnValue(END_INDEX),
      getContainerWidth: jest.fn().mockReturnValue(CONTAINER_WIDTH),
      getContainerHeight: jest.fn().mockReturnValue(CONTAINER_HEIGHT),
      getTotalHeight: jest.fn().mockReturnValue(TOTAL_HEIGHT),
      getOffsetLeft: jest.fn().mockReturnValue(OFFSET_LEFT),
      getOffsetTop: jest.fn().mockReturnValue(OFFSET_TOP),
      getRow: jest.fn().mockReturnValue(START_INDEX),
      getCol: jest.fn().mockReturnValue(START_INDEX),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductsGridComponent, MepSpinnerDirectiveStub],
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
        },
        { provide: ProductListScrollService, useValue: productListScrollServiceMock },
        {
          provide: ENVIRONMENT_TYPE,
          useValue: 'dev',
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    productListScrollService = TestBed.inject(ProductListScrollService) as jest.Mocked<ProductListScrollService>;

    component.searchKey = SEARCH_KEY;
    component.config = MOCKED_CONFIG;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load next set of products when index reaches the threshold', () => {
    component.loadNext(PER_PAGE);
    expect(component.startFrom).toBe(0);
    expect(searchFacade.loadProducts).toHaveBeenCalledWith(SEARCH_KEY, 0, PER_PAGE);
  });

  it('should handle scroll event correctly', () => {
    const event = { target: { scrollTop: OFFSET_TOP } } as unknown as Event;
    component.onScroll(event);
    expect(component.startIndex).toBe(START_INDEX);
    expect(component.endIndex).toBe(END_INDEX);
    expect(component.virtualItems.length).toBe(END_INDEX);
  });

  it('should build container correctly', () => {
    component.buildContainer();
    expect(component.containerWidth).toBe(CONTAINER_WIDTH);
    expect(component.containerHeight).toBe(CONTAINER_HEIGHT);
  });
});
