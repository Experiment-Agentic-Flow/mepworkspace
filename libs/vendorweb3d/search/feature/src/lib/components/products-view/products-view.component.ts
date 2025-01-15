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
  GRID_COLUMN_COUNT_FOUR,
  GRID_COLUMN_COUNT_THREE,
  PRODUCT_GRID_VIEW_SEARCH_CONFIG,
  PRODUCT_LIST_VIEW_SEARCH_CONFIG,
  LIST_COLUMN_COUNT,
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
  scrollPadding = 18;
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

    if (changes.items || changes.transformedFilters) {
      if (changes.items) {
        const selectedIds = new Set(this.selectedProducts.map((product) => product.id));
        this.enhancedItems = changes.items.currentValue.map((item) => ({
          ...item,
          selected: selectedIds.has(item?.id),
        }));
      }
      this.endIndex = this.endIndex !== 0 ? this.endIndex : this.config.rows;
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
      if (selectedProducts.currentValue !== selectedProducts.previousValue && !selectedProducts.currentValue.length) {
        this.resetAllSelectedItems();
        this.initGrid();
      } else {
        this.enhancedItems = this.enhancedItems.map((item) => {
          const shouldSelect = selectedProducts.currentValue.some((product: Product) => product.id === item.id);
          return {
            ...item,
            selected: shouldSelect,
          };
        });
        if (selectedProducts.currentValue.length === this.enhancedItems.length) {
          this.initGrid();
        }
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

  recalculateGridIndex(previousValue: number): void {
    if (this.columns === GRID_COLUMN_COUNT_FOUR && this.endIndex < this.config.rows * this.columns) {
      this.endIndex = this.config.rows * this.columns;
    }
    if (
      this.columns === GRID_COLUMN_COUNT_THREE &&
      previousValue === GRID_COLUMN_COUNT_FOUR &&
      this.endIndex <= this.config.rows * GRID_COLUMN_COUNT_FOUR
    ) {
      this.endIndex = this.config.rows * this.columns;
    }
  }

  recalculateGridPositions(): void {
    const currentScrollPosition = this.productContainer.nativeElement.scrollTop;
    const blockDifference =
      this.config.itemHeight *
      (this.endIndex / GRID_COLUMN_COUNT_THREE - Math.ceil(this.endIndex / GRID_COLUMN_COUNT_FOUR));

    const scrollAdjustment =
      this.columns === GRID_COLUMN_COUNT_FOUR || this.columns === LIST_COLUMN_COUNT
        ? -blockDifference
        : blockDifference;

    this.productContainer.nativeElement.scrollTo(0, currentScrollPosition + scrollAdjustment);
  }

  productClick(product: VirtualProduct): void {
    this.productClicked.emit(product);
  }

  updateConfig(): void {
    this.config =
      this.productsViewType === this.productsViewTypes.GridView
        ? PRODUCT_GRID_VIEW_SEARCH_CONFIG
        : PRODUCT_LIST_VIEW_SEARCH_CONFIG;
  }

  productSelected(product: Product): void {
    this.searchFacade.selectProductsWithFiles([product]);
  }

  productSelectRemoved(productId: number): void {
    this.searchFacade.removeSelectedProductsWithFiles([productId]);
  }

  resetAllSelectedItems(): void {
    this.enhancedItems = this.enhancedItems.map((item) => ({
      ...item,
      selected: false,
    }));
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
        this.toastConfig = this.toastControlService.getBrowserNotSupportToastConfig('560px');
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
