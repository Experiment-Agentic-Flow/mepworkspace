import { Injectable } from '@angular/core';
import { ProductCardConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { LIST_COLUMN_COUNT } from '@hcworkspace/vendorweb3d/search/model';

@Injectable({
  providedIn: 'root',
})
export class ProductListScrollService {
  private itemHeight: number;
  private itemWidth: number;
  private columns: number;
  private rows: number;
  private margin: number;
  private itemsLength: number;

  public init(config: ProductCardConfig, itemsLength: number, columns: number) {
    this.itemHeight = config.itemHeight + config.margin;
    this.itemWidth = config.itemWidth;
    this.columns = columns;
    this.rows = config.rows;
    this.margin = config.margin;
    this.itemsLength = itemsLength;
  }

  getEndIndex(rangeEnd: number) {
    return this.columns === LIST_COLUMN_COUNT
      ? Math.ceil(rangeEnd / this.itemHeight)
      : Math.ceil(rangeEnd / this.itemHeight) * this.columns;
  }

  getStartIndex(rangeStart: number) {
    return this.columns === LIST_COLUMN_COUNT
      ? Math.floor(rangeStart / this.itemHeight)
      : Math.floor(rangeStart / this.itemHeight) * this.columns;
  }

  getContainerWidth(scrollPadding: number, width: number) {
    return width + scrollPadding;
  }

  getContainerHeight() {
    return this.itemHeight * this.rows + (this.rows - 1);
  }

  getTotalHeight() {
    return this.columns === LIST_COLUMN_COUNT
      ? this.itemsLength * this.itemHeight
      : (this.itemsLength / this.columns) * this.itemHeight;
  }

  getOffsetLeft(col: number) {
    return this.columns === LIST_COLUMN_COUNT ? 0 : col * this.itemWidth + this.margin * col;
  }

  getOffsetTop(row: number) {
    return row * this.itemHeight;
  }

  getRow(index: number) {
    return Math.floor(index / this.columns);
  }

  getCol(index: number) {
    return index % this.columns;
  }
}
