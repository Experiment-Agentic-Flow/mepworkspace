import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DownloadFilesService,
  PopupControlService,
  ProductListScrollService,
  ToastControlService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import {
  DEFAULT_RECORD_COUNT,
  DownloadFilesData,
  DownloadScreenType,
  GRID_ROWS,
  LIST_ROWS,
  MARGIN,
  MOCK_PRODUCTS,
  Product,
  PRODUCT_GRID_ITEM_HEIGHT,
  PRODUCT_GRID_ITEM_WIDTH,
  PRODUCT_LIST_ITEM_HEIGHT,
  PRODUCT_MOCK,
  ProductDetailsFile,
  VIRTUAL_PRODUCT_MOCK,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ElementRef, SimpleChanges } from '@angular/core';
import {
  ProductsViewTypes,
  GRID_COLUMN_COUNT_FOUR,
  GRID_COLUMN_COUNT_THREE,
  LIST_COLUMN_COUNT,
} from '@hcworkspace/vendorweb3d/search/model';
import { ProductsViewComponent } from './products-view.component';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

const gridMockedConfig = {
  perPage: DEFAULT_RECORD_COUNT,
  itemHeight: PRODUCT_GRID_ITEM_HEIGHT,
  itemWidth: PRODUCT_GRID_ITEM_WIDTH,
  rows: GRID_ROWS,
  margin: MARGIN,
};

const listMockedConfig = {
  perPage: DEFAULT_RECORD_COUNT,
  itemHeight: PRODUCT_LIST_ITEM_HEIGHT,
  rows: LIST_ROWS,
  margin: MARGIN,
};

const END_INDEX_MOCK = 20;
const SCROLL_TOP_MOCK = 200;

const START_INDEX_MOCK = 0;
const SMALL_END_INDEX_MOCK = 9;

const BLOCK_DIFFERENCE_MOCK =
  END_INDEX_MOCK / GRID_COLUMN_COUNT_THREE - Math.ceil(END_INDEX_MOCK / GRID_COLUMN_COUNT_FOUR);
const SCROLL_POSITION_MOCK = SCROLL_TOP_MOCK - gridMockedConfig.itemHeight * BLOCK_DIFFERENCE_MOCK;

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
};

const mockAuthFacade = {
  validAuthentication$: of(true),
};

const mockLicenseFacade = {
  licenseCheckedOut$: of(true),
};

const searchFacadeStub = {
  selectProductsWithFiles: jest.fn(),
  removeSelectedProductsWithFiles: jest.fn(),
  clearSelectedProductsWithFiles: jest.fn(),
};

const mockPopupService = {
  switchPopup: jest.fn(),
};

const mockToastControlService = {
  getSuccessToastConfig: jest.fn().mockReturnValue({}),
  getFailedToastConfig: jest.fn().mockReturnValue({}),
  getBrowserNotSupportToastConfig: jest.fn().mockReturnValue({}),
};

const mockFileDownloadService = {
  downloadFilesSuccess: new Subject<DownloadFilesData>(),
  downloadFilesFailed: new Subject<DownloadFilesData>(),
  browserNotSupportError: new Subject<string>(),
  openHistoryTab: {
    next: jest.fn(),
  },
};

describe('ProductsViewComponent', () => {
  let component: ProductsViewComponent;
  let fixture: ComponentFixture<ProductsViewComponent>;
  let productListScrollService: ProductListScrollService;
  let licenseFacade: LicenseFacade;
  let authFacade: MepAuthenticateFacade;
  let popupService: PopupControlService;
  let toastControlService: ToastControlService;
  let downloadFilesService: DownloadFilesService;
  let downloadsListSubject: BehaviorSubject<ProductDetailsFile[]>;

  beforeEach(async () => {
    downloadsListSubject = new BehaviorSubject<ProductDetailsFile[]>([]);
    const downloadFilesFacadeStub = {
      downloadsList$: downloadsListSubject.asObservable(),
    };
    await TestBed.configureTestingModule({
      declarations: [ProductsViewComponent],
      providers: [
        ProductListScrollService,
        {
          provide: ElementRef,
          useValue: elementRefStub,
        },
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
        { provide: PopupControlService, useValue: mockPopupService },
        { provide: ToastControlService, useValue: mockToastControlService },
        { provide: DownloadFilesService, useValue: mockFileDownloadService },
        { provide: Vendorweb3dDownloadFilesFacade, useFactory: () => downloadFilesFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsViewComponent);
    component = fixture.componentInstance;
    component.selectedProducts = [PRODUCT_MOCK];
    component.productContainer = TestBed.inject(ElementRef);
    productListScrollService = TestBed.inject(ProductListScrollService);
    licenseFacade = TestBed.inject(LicenseFacade);
    popupService = TestBed.inject(PopupControlService);
    toastControlService = TestBed.inject(ToastControlService);
    authFacade = TestBed.inject(MepAuthenticateFacade);
    downloadFilesService = TestBed.inject(DownloadFilesService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check user authentication on initialization', () => {
    component.config = gridMockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnInit();
    expect(authFacade.validAuthentication$).toBeDefined();
    expect(component.hasExtendedAccess).toBe(true);
    expect(licenseFacade.licenseCheckedOut$).toBeDefined();
    expect(component.hasExtendedAccess).toBe(true);
  });

  it('should trigger ngOnInit', () => {
    component.config = gridMockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnInit();
    expect(component.endIndex).toBe(GRID_ROWS * GRID_COLUMN_COUNT_THREE);
  });

  it('should call buildContainer when containerWidth changes', () => {
    jest.spyOn(component, 'buildContainer');
    const changes = {
      containerWidth: { currentValue: 800, previousValue: 600, firstChange: false, isFirstChange: () => false },
    };

    component.ngOnChanges(changes);

    expect(component.buildContainer).toHaveBeenCalled();
  });

  it('should trigger changes - columns with proper parameters for grid view', () => {
    component.cardWidth = 276;
    component.columnGridRows = 3;

    jest.spyOn(component, 'recalculateGridIndex');
    jest.spyOn(component, 'initGrid');
    jest.spyOn(component, 'recalculateGridPositions');
    const changes: SimpleChanges = {
      ...mockedChanges,
      columns: {
        currentValue: GRID_COLUMN_COUNT_THREE,
        previousValue: GRID_COLUMN_COUNT_THREE,
        firstChange: true,
        isFirstChange: () => true,
      },
    };
    component.productsViewType = ProductsViewTypes.GridView;

    component.ngOnChanges(changes);
    expect(component.config).toEqual(gridMockedConfig);
    expect(component.recalculateGridIndex).toHaveBeenCalledWith(GRID_COLUMN_COUNT_THREE);
    expect(component.initGrid).toHaveBeenCalled();
    expect(component.recalculateGridPositions).toHaveBeenCalled();
  });

  describe('ngOnChanges - selectedProducts', () => {
    it('should update enhancedItems with selected products when selectedProducts changes', () => {
      component.config = gridMockedConfig;
      const selectedProducts: Product[] = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
        },
        {
          fileTypes: ['rfa'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
        },
      ];

      component.enhancedItems = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          selected: false,
        },
        {
          fileTypes: ['rfa'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          selected: false,
        },
      ];

      const changes: SimpleChanges = {
        ...mockedChanges,
        selectedProducts: {
          currentValue: selectedProducts,
          previousValue: [],
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      jest.spyOn(component, 'initGrid');

      component.ngOnChanges(changes);

      expect(component.enhancedItems[0].selected).toBe(false);
      expect(component.enhancedItems[1].selected).toBe(true);

      expect(component.initGrid).toHaveBeenCalled();
    });

    it('should reset selection and call initGrid if selectedProducts is empty', () => {
      const selectedProducts: Product[] = [];

      component.config = gridMockedConfig;
      component.enhancedItems = [
        {
          fileTypes: ['rfa', 'itm'],
          id: 1,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          selected: true,
        },
        {
          fileTypes: ['rfa'],
          id: 2,
          manufacturer: 'Material',
          description: 'ABB',
          productLine: 'Line',
          image: '',
          path: '',
          isFergusonApproved: false,
          selected: true,
        },
      ];

      const changes: SimpleChanges = {
        ...mockedChanges,
        selectedProducts: {
          currentValue: selectedProducts,
          previousValue: [{ id: 1 }, { id: 2 }],
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      jest.spyOn(component, 'initGrid');

      component.ngOnChanges(changes);

      expect(component.initGrid).toHaveBeenCalled();

      expect(component.enhancedItems[0].selected).toBe(false);
      expect(component.enhancedItems[1].selected).toBe(false);
    });
  });

  it('should trigger changes - columns with proper parameters for list view', () => {
    component.listGridRows = 5;
    component.cardWidth = 276;

    jest.spyOn(component, 'recalculateGridIndex');
    jest.spyOn(component, 'initGrid');
    jest.spyOn(component, 'recalculateGridPositions');
    const changes: SimpleChanges = {
      ...mockedChanges,
      columns: {
        currentValue: LIST_COLUMN_COUNT,
        previousValue: LIST_COLUMN_COUNT,
        firstChange: false,
        isFirstChange: () => false,
      },
    };

    let result = Object.assign({}, listMockedConfig, { rows: component.listGridRows, itemWidth: component.cardWidth });

    component.productsViewType = ProductsViewTypes.ListView;
    component.ngOnChanges(changes);
    expect(component.config).toEqual(result);
    expect(component.initGrid).toHaveBeenCalled();
    expect(component.recalculateGridPositions).toHaveBeenCalled();
  });

  it('should trigger changes - items  with proper parameters, endIndex is zero', () => {
    jest.spyOn(component, 'initGrid');

    component.config = gridMockedConfig;
    component.ngOnChanges(mockedChanges);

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
    component.config = gridMockedConfig;
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.ngOnChanges(changes);
    expect(component.endIndex).toBe(END_INDEX_MOCK);
    expect(component.initGrid).toHaveBeenCalled();
  });

  it('should set virtual items', () => {
    component.items = MOCK_PRODUCTS;
    component.config = gridMockedConfig;
    component.enhancedItems = MOCK_PRODUCTS;
    component.setVirtualItems(START_INDEX_MOCK, SMALL_END_INDEX_MOCK);
    expect(component.virtualItems.length).toBe(SMALL_END_INDEX_MOCK);
  });

  it('should call setVirtualItems if endIndex - config.columns < items.length', () => {
    const setVirtualItemsSpy = jest.spyOn(component, 'setVirtualItems');
    jest.spyOn(productListScrollService, 'getStartIndex').mockReturnValue(SMALL_END_INDEX_MOCK);
    jest.spyOn(productListScrollService, 'getEndIndex').mockReturnValue(SMALL_END_INDEX_MOCK * 2);
    component.isLoading = false;
    component.config = gridMockedConfig;
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.items = MOCK_PRODUCTS;
    component.endIndex = SMALL_END_INDEX_MOCK;
    component.onScroll({ target: { scrollTop: 100 } } as unknown as Event);
    expect(setVirtualItemsSpy).toHaveBeenCalledWith(component.startIndex, component.endIndex);
  });

  it('should set isLoading to true and emit loadProducts when isLoadNext is true', () => {
    const loadProductsSpy = jest.spyOn(component.loadProducts, 'emit');
    component.items = MOCK_PRODUCTS;
    component.config = gridMockedConfig;
    component.issetPages = true;
    component.loadNext(DEFAULT_RECORD_COUNT - 1);
    expect(component.isLoading).toBe(true);
    expect(loadProductsSpy).toHaveBeenCalledWith(true);
  });

  it('should set endIndex correctly when columns change to GRID_COLUMN_COUNT_FOUR and endIndex less than rows * columns', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.config = gridMockedConfig;
    component.endIndex = 6;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);

    expect(component.endIndex).toBe(GRID_ROWS * GRID_COLUMN_COUNT_FOUR);
  });

  it('should not change endIndex when columns change to GRID_COLUMN_COUNT_FOUR and endIndex is already valid', () => {
    const endIndexValue = 12;
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.config = gridMockedConfig;
    component.endIndex = endIndexValue;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_THREE);

    expect(component.endIndex).toBe(endIndexValue);
  });

  it('should set endIndex correctly when switching from GRID_COLUMN_COUNT_FOUR to GRID_COLUMN_COUNT_THREE', () => {
    component.columns = GRID_COLUMN_COUNT_THREE;
    component.config = gridMockedConfig;
    component.endIndex = 12;

    component.recalculateGridIndex(GRID_COLUMN_COUNT_FOUR);

    expect(component.endIndex).toBe(GRID_ROWS * GRID_COLUMN_COUNT_THREE);
  });

  it('should set endIndex correctly when switching from LIST_COLUMN_COUNT back to GRID_COLUMN_COUNT_FOUR', () => {
    component.columns = GRID_COLUMN_COUNT_FOUR;
    component.config = gridMockedConfig;
    component.endIndex = 3;

    component.recalculateGridIndex(LIST_COLUMN_COUNT);

    expect(component.endIndex).toBe(GRID_ROWS * GRID_COLUMN_COUNT_FOUR);
  });

  it('should emit productClicked event with the correct product when onProductClick is called', () => {
    jest.spyOn(component.productClicked, 'emit');
    component.productClick(VIRTUAL_PRODUCT_MOCK);
    expect(component.productClicked.emit).toHaveBeenCalledWith(VIRTUAL_PRODUCT_MOCK);
  });

  describe('Download Notifications', () => {
    it('should handle download failure', () => {
      const changes: SimpleChanges = {
        ...mockedChanges,
        columns: {
          currentValue: GRID_COLUMN_COUNT_THREE,
          previousValue: GRID_COLUMN_COUNT_THREE,
          firstChange: true,
          isFirstChange: () => true,
        },
      };
      component.ngOnChanges(changes);
      component.ngOnInit();
      const failedProductIds = ['1'];
      downloadFilesService.downloadFilesFailed.next({
        screenType: DownloadScreenType.ProductView,
        ids: failedProductIds,
      });
      expect(toastControlService.getFailedToastConfig).toHaveBeenCalledWith(failedProductIds.length, '560px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });

    it('should handle browser not supported error', () => {
      const changes: SimpleChanges = {
        ...mockedChanges,
        columns: {
          currentValue: GRID_COLUMN_COUNT_THREE,
          previousValue: GRID_COLUMN_COUNT_THREE,
          firstChange: true,
          isFirstChange: () => true,
        },
      };
      component.ngOnChanges(changes);
      component.ngOnInit();
      downloadFilesService.browserNotSupportError.next(DownloadScreenType.ProductView);
      expect(toastControlService.getBrowserNotSupportToastConfig).toHaveBeenCalledWith('650px');
      expect(component.toastConfig).toEqual({});
      expect(component.showToastNotification).toBe(true);
    });
  });

  it('should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  it('should call switchPopups when openDownloadList is called', () => {
    component.openDownloadList();

    expect(popupService.switchPopup).toHaveBeenCalled();
  });

  it('should call switchPopups when openDownloadHistory is called', () => {
    component.openDownloadHistory();

    expect(popupService.switchPopup).toHaveBeenCalled();
  });

  it('should set scroll to 0 when startIndex is undefined or endIndex <= rows * columns', () => {
    const mockProductContainer = document.createElement('div');
    mockProductContainer.scrollTo = jest.fn();
    component.productContainer = {
      nativeElement: mockProductContainer,
    };

    component.config = {
      itemHeight: 100,
      margin: 10,
      rows: 3,
    } as any;

    component.columns = 4;

    // Case 1: startIndex is undefined
    component.startIndex = undefined;
    component.endIndex = 12; // 3 rows * 4 columns

    // Act
    component.recalculateGridPositions();

    // Assert
    expect(mockProductContainer.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });

    // Case 2: endIndex <= rows * columns
    component.startIndex = 0;
    component.endIndex = 10;

    // Act
    component.recalculateGridPositions();

    // Assert
    expect(mockProductContainer.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });
  });

  it('should calculate correct scroll position when endIndex > rows * columns', () => {
    const mockProductContainer = document.createElement('div');
    mockProductContainer.scrollTo = jest.fn();
    component.productContainer = {
      nativeElement: mockProductContainer,
    };

    component.config = {
      itemHeight: 100,
      margin: 10,
      rows: 3,
    } as any;

    component.columns = 4;

    component.startIndex = 1;
    component.endIndex = 20; // > 3 rows * 4 columns (12 items)

    // Act
    component.recalculateGridPositions();

    const expectedScroll =
      (component.config.itemHeight + component.config.margin) * (component.endIndex / component.columns);

    // Assert
    expect(mockProductContainer.scrollTo).toHaveBeenCalledWith({
      top: expectedScroll,
      behavior: 'smooth',
    });
  });
});
