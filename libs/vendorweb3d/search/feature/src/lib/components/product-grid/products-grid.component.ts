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
  ProductListConfig,
  ProductTilePosition,
  ProductTileType,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/feature';
import { CartViewTypes, FilterParam, GRID_COLUMN_COUNT_FOUR, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-products-grid',
  templateUrl: './products-grid.component.html',
  styleUrl: './products-grid.component.scss',
})
export class ProductsGridComponent implements OnInit, OnChanges {
  @Input() items: Product[] = [];
  @Input() columns: number;
  @Input() searchKey: string;
  @Input() issetPages: boolean;
  @Input() transformedFilters: FilterParam[];
  @Input() config: ProductListConfig;
  @Input() cartViewType: string;
  @Output() loadProducts = new EventEmitter<boolean>();
  @Output() productClicked = new EventEmitter<VirtualProduct>();

  virtualItems: VirtualProduct[] = [];
  isLoading = false;

  containerHeight = 0;
  containerWidth = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;
  scrollPadding = 18;
  cartViewTypes = CartViewTypes;
  @ViewChild('productContainer') productContainer: ElementRef;

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
  constructor(private productListScrollService: ProductListScrollService) {}

  ngOnInit() {
    this.endIndex = this.config.rows * this.columns;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.columns) {
      this.recalculateGridIndex(changes.columns.previousValue);
      this.initGrid();
      if (this.productContainer) {
        this.recalculateGridPositions();
      }
    }

    if (changes.items || changes.transformedFilters) {
      this.endIndex = this.endIndex !== 0 ? this.endIndex : this.config.rows * this.columns;
      this.initGrid();
    }

    if (changes.transformedFilters) {
      if (this.productContainer) {
        this.productContainer.nativeElement.scrollTo(0, 0);
      }
    }
  }

  initGrid() {
    this.isLoading = false;
    this.productListScrollService.init(this.config, this.items.length, this.columns);
    this.buildContainer();
  }

  onScroll(event: Event) {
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
  setVirtualItems(startIndex: number, endIndex: number) {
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
  loadNext(index: number) {
    const nextItems = this.items.length === this.config.perPage ? this.config.perPage : this.items.length;
    const isLoadNext = index + 1 === nextItems && this.issetPages;

    if (isLoadNext) {
      this.isLoading = true;
      this.loadProducts.emit(true);
    }
  }

  buildContainer() {
    this.totalHeight = this.productListScrollService.getTotalHeight();
    this.containerWidth = this.productListScrollService.getContainerWidth(this.scrollPadding);
    this.containerHeight = this.productListScrollService.getContainerHeight();
    this.setVirtualItems(this.startIndex, this.endIndex);
  }

  recalculateGridIndex(previousValue: number) {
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

  recalculateGridPositions() {
    const currentScrollPosition = this.productContainer.nativeElement.scrollTop;
    const blockDifference = this.endIndex / GRID_COLUMN_COUNT_THREE - Math.ceil(this.endIndex / GRID_COLUMN_COUNT_FOUR);

    if (this.columns === GRID_COLUMN_COUNT_FOUR) {
      this.productContainer.nativeElement.scrollTo(0, currentScrollPosition - this.config.itemHeight * blockDifference);
    }
    if (this.columns === GRID_COLUMN_COUNT_THREE) {
      this.productContainer.nativeElement.scrollTo(0, currentScrollPosition + this.config.itemHeight * blockDifference);
    }
  }

  onProductClick(product: VirtualProduct) {
    this.productClicked.emit(product);
  }
}
