import { Component, Input, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import {
  ProductCore,
  ProductListConfig,
  ProductTilePosition,
  ProductTileType,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-products-grid',
  templateUrl: './products-grid.component.html',
  styleUrl: './products-grid.component.scss',
})
export class ProductsGridComponent implements OnInit {
  @Input() searchKey: string;
  @Input() config: ProductListConfig;

  private unsubscribe$ = new Subject<void>();

  items: ProductCore[] = [];
  virtualItems: VirtualProduct[] = [];
  isLoading = true;

  startFrom = 0;
  containerHeight = 0;
  containerWidth = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
  constructor(
    private productListScrollService: ProductListScrollService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}
  ngOnInit() {
    this.endIndex = this.config.rows * this.config.columns;
    this.searchFacade.loadProducts(this.searchKey, this.startFrom, this.config.perPage);
    this.loadProducts();
  }
  onScroll(event: Event) {
    if (!this.isLoading) {
      const viewport = event.target as HTMLElement;
      const scrollTop = viewport.scrollTop;
      const rangeStart = scrollTop;
      const rangeEnd = scrollTop + this.containerHeight;

      this.startIndex = this.productListScrollService.getStartIndex(rangeStart);
      this.endIndex = this.productListScrollService.getEndIndex(rangeEnd);

      if (this.endIndex - this.config.columns < this.items.length) {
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
    const isLoadNext =
      index + 1 === this.startFrom + this.config.perPage &&
      this.config.perPage > this.config.rows * this.config.columns;
    if (isLoadNext) {
      this.isLoading = true;
      this.startFrom += this.config.perPage;
      this.searchFacade.loadProducts(this.searchKey, this.startFrom, this.config.perPage);
    }
  }

  loadProducts() {
    this.searchFacade.allProducts$.pipe(takeUntil(this.unsubscribe$)).subscribe((products) => {
      this.items = products.items;
      this.isLoading = !products.items.length;
      this.productListScrollService.init(this.config, this.items.length);
      this.buildContainer();
    });
  }

  buildContainer() {
    this.totalHeight += this.productListScrollService.getTotalHeight();
    this.containerWidth = this.productListScrollService.getContainerWidth();
    this.containerHeight = this.productListScrollService.getContainerHeight();
    this.setVirtualItems(this.startIndex, this.endIndex);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
