import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductsGridComponent } from './products-grid.component';
import { SearchService } from '@hcworkspace/vendorweb3d/search/data-access';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

const MOCK_ITEMS = [
  {
    _id: '1',
    materialName: 'Material 1',
    longDescription: 'Description 1',
    manufacturerName: 'Manufacturer 1',
    productLine: 'Line 1',
    base64Image: 'Image 1',
  },
  {
    _id: '2',
    materialName: 'Material 2',
    longDescription: 'Description 2',
    manufacturerName: 'Manufacturer 2',
    productLine: 'Line 2',
    base64Image: 'Image 2',
  },
];

const PER_PAGE = 2;
const ITEM_HEIGHT = 100;
const ITEM_WIDTH = 50;
const ITEMS_PER_ROW = 2;
const COLUMN_COUNT = 2;
const MARGIN = 10;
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
  let searchService: jest.Mocked<SearchService>;
  let productListScrollService: jest.Mocked<ProductListScrollService>;

  beforeEach(async () => {
    const searchServiceMock = {
      getItems: jest.fn().mockReturnValue(of({ data: { documents: MOCK_ITEMS } })),
    };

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
        { provide: SearchService, useValue: searchServiceMock },
        { provide: ProductListScrollService, useValue: productListScrollServiceMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    searchService = TestBed.inject(SearchService) as jest.Mocked<SearchService>;
    productListScrollService = TestBed.inject(ProductListScrollService) as jest.Mocked<ProductListScrollService>;

    component.perPage = PER_PAGE;
    component.itemHeight = ITEM_HEIGHT;
    component.itemWidth = ITEM_WIDTH;
    component.columns = ITEMS_PER_ROW;
    component.rows = COLUMN_COUNT;
    component.margin = MARGIN;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize properties correctly on ngOnInit', () => {
    expect(component.endIndex).toBe(END_INDEX * ITEMS_PER_ROW);
    //expect(searchService.getItems).toHaveBeenCalledWith(START_INDEX, PER_PAGE);
    expect(productListScrollService.init).toHaveBeenCalledWith(
      ITEM_HEIGHT + MARGIN,
      ITEM_WIDTH,
      ITEMS_PER_ROW,
      COLUMN_COUNT,
      MARGIN,
      PER_PAGE
    );
  });

  it('should handle scroll event correctly', () => {
    const event = { target: { scrollTop: OFFSET_TOP } } as unknown as Event;
    component.onScroll(event);
    expect(component.startIndex).toBe(START_INDEX);
    expect(component.endIndex).toBe(END_INDEX);
    expect(component.virtualItems.length).toBe(PER_PAGE);
  });

  it('should build container correctly', () => {
    component.buildContainer();
    expect(component.containerWidth).toBe(CONTAINER_WIDTH);
    expect(component.containerHeight).toBe(CONTAINER_HEIGHT);
  });
});
