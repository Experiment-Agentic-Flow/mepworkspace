import { Component, Input, OnInit } from '@angular/core';
import { SearchService } from '@hcworkspace/vendorweb3d/search/data-access';
import { map } from 'rxjs';
import {
  ProductCore,
  ProductTilePosition,
  ProductTileType,
  VirtualProduct,
} from '@hcworkspace/vendorweb3d/shared/model';
import { ProductListScrollService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-products-grid',
  templateUrl: './products-grid.component.html',
  styleUrl: './products-grid.component.scss',
})
export class ProductsGridComponent implements OnInit {
  @Input() perPage: number;
  @Input() itemHeight: number;
  @Input() itemWidth: number;
  @Input() columns: number;
  @Input() rows: number;
  @Input() margin: number;

  items: ProductCore[] = [];
  virtualItems: VirtualProduct[] = [];
  isLoading = false;

  startFrom = 0;
  containerHeight = 0;
  containerWidth = 0;
  totalHeight = 0;
  startIndex = 0;
  endIndex = 0;

  protected readonly ProductTileType = ProductTileType;
  protected readonly ProductTilePosition = ProductTilePosition;
  constructor(
    private searchService: SearchService,
    private productListScrollService: ProductListScrollService
  ) {}
  ngOnInit() {
    this.endIndex = this.rows * this.columns;
    this.loadItems(this.startFrom, this.perPage);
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
    if (index + 1 === this.startFrom + this.perPage) {
      this.isLoading = true;
      this.loadItems(this.startFrom, this.perPage);
      this.startFrom += this.perPage;
    } else {
      this.isLoading = false;
    }
  }
  loadItems(startIndex: number, perPage: number) {
    this.searchService
      .getItems(startIndex, perPage)
      .pipe(
        map((response) =>
          response.data.documents.map((doc: any) => ({
            _id: doc._id,
            materialName: doc.materialName,
            longDescription: doc.longDescription,
            manufacturerName: doc.manufacturerName,
            productLine: doc.productLine,
            base64Image: doc.base64Image,
          }))
        )
      )
      .subscribe((items: ProductCore[]) => {
        this.items.push(...items);
        this.isLoading = false;
        this.productListScrollService.init(
          this.itemHeight + this.margin,
          this.itemWidth,
          this.columns,
          this.rows,
          this.margin,
          this.items.length
        );
        this.buildContainer();
      });
  }
  buildContainer() {
    this.totalHeight += this.productListScrollService.getTotalHeight();
    this.containerWidth = this.productListScrollService.getContainerWidth();
    this.containerHeight = this.productListScrollService.getContainerHeight();
    this.setVirtualItems(this.startIndex, this.endIndex);
  }
}
