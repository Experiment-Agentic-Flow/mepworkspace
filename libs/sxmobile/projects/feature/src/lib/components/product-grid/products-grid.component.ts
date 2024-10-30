import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild
} from '@angular/core';
import {
  ProductItem,
  ProductTilePosition,
  ProductTileType,
  VirtualProduct
} from "@hcworkspace/sxmobile/projects/model";
import { ProductListScrollService } from "../../services/product-list-scroll.service";
import { ProductListConfig } from "@hcworkspace/vendorweb3d/shared/model";
import { FilterParam } from "@hcworkspace/vendorweb3d/search/model";

@Component({
  selector: 'mep-products-grid',
  templateUrl: './products-grid.component.html',
  styleUrl: './products-grid.component.scss',
})
export class ProductsGridComponent {
  @Input() items: ProductItem[] = [];
  @Input() currentPage: number;
  @Input() columns: number;
  @Input() transformedFilters: FilterParam[];
  @Input() config: ProductListConfig;
  @Output() loadProducts = new EventEmitter<boolean>();

  @Input() cardView: boolean;
  @Input() cardImageWrapperHeight: number;
  @Input() mobileView: boolean;
  virtualItems: VirtualProduct[] = [];
  isLoading = false;

  containerHeight = 0;
  containerWidth = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;
  scrollPadding = 0;
  @ViewChild('productContainer') productContainer: ElementRef;

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
  constructor(private productListScrollService: ProductListScrollService) {}

  initGrid() {
    this.endIndex = this.endIndex !== 0 ? this.endIndex : this.config.rows * this.columns;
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
      if ((this.endIndex / this.config.perPage) >= this.currentPage) {
        this.isLoading = true;
        this.loadProducts.emit(true);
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
    }
  }

  buildContainer() {
    this.totalHeight = this.productListScrollService.getTotalHeight();
    this.containerWidth = this.productListScrollService.getContainerWidth(this.scrollPadding);
    this.containerHeight = this.productListScrollService.getContainerHeight();
    this.setVirtualItems(this.startIndex, this.endIndex);
  }

  resetGrid() {
    this.startIndex = 0;
    this.endIndex = this.config.rows * this.columns;
    this.virtualItems = [];
    this.items = [];
    this.containerHeight = 0;
    this.totalHeight = 0;
  }
}
