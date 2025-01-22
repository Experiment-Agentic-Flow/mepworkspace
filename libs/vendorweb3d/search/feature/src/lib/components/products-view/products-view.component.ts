import {
  Component,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  EventEmitter,
  ViewChild,
  ElementRef,
} from '@angular/core';
import {
  ActionType,
  DownloadFilesData,
  DownloadScreenType,
  PopupType,
  CONTAINER_SCROLL_PADDING,
  Product,
  ProductCardConfig,
  ProductCardPosition,
  ProductTileType,
  ToastConfig,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  DownloadFilesService,
  PopupControlService,
  ProductListScrollService,
  ToastControlService,
} from '@hcworkspace/vendorweb3d/shared/feature';
import {
  ProductsViewTypes,
  FilterParam,
  GRID_COLUMN_COUNT_THREE,
  GRID_COLUMN_COUNT_FOUR,
  GRID_COLUMN_COUNT_FIVE,
  PRODUCT_GRID_VIEW_SEARCH_CONFIG,
  PRODUCT_LIST_VIEW_SEARCH_CONFIG,
} from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { combineLatest, filter, skip, Subject, takeUntil } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-products-view',
  templateUrl: './products-view.component.html',
  styleUrl: './products-view.component.scss',
})
export class ProductsViewComponent implements OnInit, OnChanges {
  @ViewChild('productContainer') productContainer: ElementRef;
  @Input() items: Product[] = [];
  @Input() columns: number;
  @Input() searchKey: string;
  @Input() issetPages: boolean;
  @Input() transformedFilters: FilterParam[];
  @Input() productsViewType: string;
  @Input() containerWidth: number;
  @Input() selectedProducts: Product[];
  @Input() columnGridRows: number;
  @Input() listGridRows: number;
  @Input() cardWidth: number;
  @Output() loadProducts = new EventEmitter<boolean>();
  @Output() productClicked = new EventEmitter<VirtualProduct>();
  private readonly unsubscribe$ = new Subject<void>();

  virtualItems: VirtualProduct[] = [];
  isLoading = false;
  config: ProductCardConfig;

  containerHeight = 0;
  width = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;
  scrollPadding = CONTAINER_SCROLL_PADDING;
  productsViewTypes = ProductsViewTypes;
  hasExtendedAccess: boolean;
  enhancedItems: Product[];
  showToastNotification: boolean;
  toastConfig: ToastConfig;

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductCardPosition = ProductCardPosition;

  constructor(
    private productListScrollService: ProductListScrollService,
    private searchFacade: Vendorweb3dSearchFacade,
    private licenseFacade: LicenseFacade,
    private authenticateFacade: MepAuthenticateFacade,
    private popupService: PopupControlService,
    private toastControlService: ToastControlService,
    private fileDownloadService: DownloadFilesService,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
    this.subscribeToDownloadsList();
    this.handleDownloadSuccess();
    this.handleDownloadFailure();
    this.handleBrowserNotSupportedError();
    this.endIndex = this.config.rows * this.columns;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.columns) {
      this.updateConfig();
      this.recalculateGridIndex(changes.columns.previousValue);
      this.initGrid();
      if (this.productContainer) {
        this.recalculateGridPositions();
      }
    }

    if ((changes.columnGridRows || changes.cardWidth || changes.productsViewType) && !changes.columns) {
      this.updateConfig();
      this.initGrid();
    }

    if (changes.items || changes.transformedFilters) {
      if (changes.items) {
        const selectedIds = new Set(this.selectedProducts.map((product) => product.id));
        this.enhancedItems = changes.items.currentValue.map((item) => ({
          ...item,
          selected: selectedIds.has(item?.id),
        }));
      }
      this.endIndex = this.endIndex !== 0 ? this.endIndex : this.config.rows * this.columns;
      this.initGrid();
    }

    if (changes.transformedFilters) {
      if (this.productContainer) {
        this.productContainer.nativeElement.scrollTo(0, 0);
      }
    }

    if (changes.containerWidth) {
      this.buildContainer();
    }

    if (changes.selectedProducts) {
      const selectedProducts = changes.selectedProducts;
      this.enhancedItems = this.enhancedItems.map((item) => {
        const shouldSelect = selectedProducts.currentValue.some((product: Product) => product.id === item.id);
        return {
          ...item,
          selected: shouldSelect,
        };
      });
      if (
        selectedProducts.currentValue !== selectedProducts.previousValue &&
        (selectedProducts.currentValue.length === this.items.length || !selectedProducts.currentValue.length)
      ) {
        this.initGrid();
      }
    }
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isAuthenticated, hasLicense]: [boolean, boolean]) => {
        this.hasExtendedAccess = isAuthenticated && hasLicense;
      });
  }

  initGrid(): void {
    this.isLoading = false;
    this.productListScrollService.init(this.config, this.items.length, this.columns);
    this.buildContainer();
  }

  onScroll(event: Event): void {
    if (!this.isLoading) {
      const viewport = event.target as HTMLElement;
      const scrollTop = viewport.scrollTop;
      const rangeStart = scrollTop;
      const rangeEnd = scrollTop + this.containerHeight;

      this.startIndex = this.productListScrollService.getStartIndex(rangeStart);
      this.endIndex = this.productListScrollService.getEndIndex(rangeEnd);

      if (this.endIndex - this.columns < this.items.length) {
        this.setVirtualItems(this.startIndex, this.endIndex);
      }
    }
  }

  setVirtualItems(startIndex: number, endIndex: number): void {
    if (this.enhancedItems) {
      this.virtualItems = [];
      for (let index = startIndex; index < endIndex; index++) {
        const row = this.productListScrollService.getRow(index);
        const col = this.productListScrollService.getCol(index);
        const offsetTop = this.productListScrollService.getOffsetTop(row);
        const offsetLeft = this.productListScrollService.getOffsetLeft(col);
        const data = this.enhancedItems[index];
        if (data) {
          this.virtualItems.push({
            offsetTop,
            offsetLeft,
            data,
          });
        }
        this.loadNext(index);
      }
    }
  }

  loadNext(index: number): void {
    const nextItems = this.items.length === this.config.perPage ? this.config.perPage : this.items.length;
    const isLoadNext = index + 1 === nextItems && this.issetPages;

    if (isLoadNext) {
      this.isLoading = true;
      this.loadProducts.emit(true);
    }
  }

  buildContainer(): void {
    this.totalHeight = this.productListScrollService.getTotalHeight();
    this.containerHeight = this.productListScrollService.getContainerHeight();
    this.width = this.productListScrollService.getContainerWidth(this.scrollPadding, this.containerWidth);
    this.setVirtualItems(this.startIndex, this.endIndex);
  }

  recalculateGridIndex(previousColumnsCount: number): void {
    if (this.items.length <= this.config.rows * this.columns) {
      this.startIndex = 0;
    } else {
      const rowIndex = Math.ceil((this.startIndex + 1) / this.columns);
      if (previousColumnsCount === 1) {
        this.startIndex = (rowIndex - 1) * this.config.rows;
      }
    }
    this.endIndex = this.startIndex + this.config.rows * this.columns;
  }

  recalculateGridPositions(): void {
    let scroll = 0;

    if (!this.startIndex || this.endIndex <= this.columns * this.config.rows) {
      scroll = 0;
    } else {
      scroll = (this.config.itemHeight + this.config.margin) * (this.endIndex / this.columns);
    }

    this.productContainer.nativeElement.scrollTo({
      top: scroll,
      behavior: 'smooth',
    });
  }

  productClick(product: VirtualProduct): void {
    this.productClicked.emit(product);
  }

  updateConfig(): void {
    const isGridView = this.productsViewType === this.productsViewTypes.GridView;

    this.config = isGridView
      ? Object.assign({}, PRODUCT_GRID_VIEW_SEARCH_CONFIG)
      : Object.assign({}, PRODUCT_LIST_VIEW_SEARCH_CONFIG);
    this.config.rows = isGridView ? this.columnGridRows : this.listGridRows;
    this.config.itemWidth = this.cardWidth;
  }

  productSelected(product: Product): void {
    this.searchFacade.selectProductsWithFiles([product]);
  }

  productSelectRemoved(productId: number): void {
    this.searchFacade.removeSelectedProductsWithFiles([productId]);
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }

  openDownloadList(): void {
    this.popupService.switchPopup(true, PopupType.Downloads);
  }

  openDownloadHistory(): void {
    this.popupService.switchPopup(true, PopupType.Downloads);
    this.fileDownloadService.openHistoryTab.next(true);
  }

  private handleBrowserNotSupportedError(): void {
    this.fileDownloadService.browserNotSupportError
      .pipe(
        filter((screen) => screen === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('650px');
        console.log(this.toastConfig)
        this.displayToastNotification();
      });
  }

  private handleDownloadSuccess(): void {
    this.fileDownloadService.downloadFilesSuccess
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.ids.length) {
          this.toastConfig = this.toastControlService.getSuccessToastConfig(
            ActionType.Download,
            downloadFilesData.ids.length,
            '560px',
            this.hasExtendedAccess
          );
          this.searchFacade.clearSelectedProductsWithFiles();
          this.displayToastNotification();
        }
      });
  }

  private handleDownloadFailure(): void {
    this.fileDownloadService.downloadFilesFailed
      .pipe(
        filter((status) => status.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((downloadFilesData: DownloadFilesData) => {
        if (downloadFilesData.ids.length) {
          this.toastConfig = this.toastControlService.getFailedToastConfig(downloadFilesData.ids.length, '560px');
          this.displayToastNotification();
        }
      });
  }

  private displayToastNotification(): void {
    this.showToastNotification = true;
  }

  private subscribeToDownloadsList(): void {
    this.downloadFilesFacade.downloadsList$
      .pipe(
        skip(1),
        filter((downloadsList) => downloadsList.screenType === DownloadScreenType.ProductView),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((files) => {
        this.toastConfig = this.toastControlService.getSuccessToastConfig(
          ActionType.AddToDownload,
          files.addedItemsCount,
          '560px',
          this.hasExtendedAccess
        );
        this.displayToastNotification();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.searchFacade.clearSelectedProductsWithFiles();
  }
}
