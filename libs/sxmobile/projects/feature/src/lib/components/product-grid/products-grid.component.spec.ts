import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductsGridComponent } from './products-grid.component';
import { EMPTY, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { SxmobileProjectsFacade, SxmobileProjectsService } from "@hcworkspace/sxmobile/projects/data-access";
import { ProductListScrollService } from "../../services/product-list-scroll.service";

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

const MOCK_ITEMS = [
  { _id: '1', materialName: 'Material 1', longDescription: 'Description 1', manufacturerName: 'Manufacturer 1', productLine: 'Line 1', base64Image: 'Image 1' },
  { _id: '2', materialName: 'Material 2', longDescription: 'Description 2', manufacturerName: 'Manufacturer 2', productLine: 'Line 2', base64Image: 'Image 2' },
];

const PER_PAGE = 2;
const ITEM_HEIGHT = 100;
const ITEM_WIDTH = 50;
const ITEMS_PER_ROW = 2;
const COLUMN_COUNT = 2;
const MARGIN = 10;
const START_INDEX = 0;
const CURRENT_PAGE = 1;
const END_INDEX = 2;
const CONTAINER_WIDTH = 200;
const CONTAINER_HEIGHT = 400;
const TOTAL_HEIGHT = 1000;
const OFFSET_LEFT = 50;
const OFFSET_TOP = 100;

describe('ProductsGridComponent', () => {
  let component: ProductsGridComponent;
  let fixture: ComponentFixture<ProductsGridComponent>;
  let searchService: jest.Mocked<SxmobileProjectsService>;
  let productListScrollService: jest.Mocked<ProductListScrollService>;

  beforeEach(async () => {
    const searchServiceMock = {
      getProducts: jest.fn().mockReturnValue(of({ data: { documents: MOCK_ITEMS } }))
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
      getCol: jest.fn().mockReturnValue(START_INDEX)
    };

    const projectsFacadeStub = {
      selectedList$: EMPTY,
      allProducts$: EMPTY,
      allProductsItems$: EMPTY,
      allProductsTotalPages$: EMPTY,
      loadProducts: jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [ProductsGridComponent, MepSpinnerDirectiveStub],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: SxmobileProjectsService, useValue: searchServiceMock },
        { provide: ProductListScrollService, useValue: productListScrollServiceMock },
        { provide: SxmobileProjectsFacade, useValue: projectsFacadeStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsGridComponent);
    component = fixture.componentInstance;
    searchService = TestBed.inject(SxmobileProjectsService) as jest.Mocked<SxmobileProjectsService>;
    productListScrollService = TestBed.inject(ProductListScrollService) as jest.Mocked<ProductListScrollService>;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
