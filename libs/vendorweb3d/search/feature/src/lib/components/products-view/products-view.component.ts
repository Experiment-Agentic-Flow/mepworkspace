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
  Product,
  ProductCardConfig,
  ProductCardPosition,
  ProductTileType,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/feature';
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
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductCardPosition = ProductCardPosition;

  constructor(
    private productListScrollService: ProductListScrollService,
    private searchFacade: Vendorweb3dSearchFacade,
    private licenseFacade: LicenseFacade,
    private authenticateFacade: MepAuthenticateFacade,
  ) {}

  ngOnInit(): void {
    this.checkUserAccess();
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
  }

  private checkUserAccess(): void {
    combineLatest([this.authenticateFacade.isAuthenticated$, this.licenseFacade.licenseCheckedOut$])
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
    this.virtualItems = [];
    for (let index = startIndex; index < endIndex; index++) {
      const row = this.productListScrollService.getRow(index);
      const col = this.productListScrollService.getCol(index);
      const offsetTop = this.productListScrollService.getOffsetTop(row);
      const offsetLeft = this.productListScrollService.getOffsetLeft(col);
      const data = this.items[index];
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
