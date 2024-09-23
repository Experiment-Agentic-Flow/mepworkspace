import { Injectable } from '@angular/core';
import { ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';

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

  public init(config: ProductListConfig, itemsLength: number, columns: number) {
    this.itemHeight = config.itemHeight + config.margin;
    this.itemWidth = config.itemWidth;
    this.columns = columns;
    this.rows = config.rows;
    this.margin = config.margin;
    this.itemsLength = itemsLength;
  }

  getEndIndex(rangeEnd: number) {
    return Math.ceil(rangeEnd / this.itemHeight) * this.columns;
  }
  getStartIndex(rangeStart: number) {
    return Math.floor(rangeStart / this.itemHeight) * this.columns;
  }
  getContainerWidth(scrollPadding: number) {
    return this.itemWidth * this.columns + (this.columns - 1) * this.margin + 3 + scrollPadding;
  }
  getContainerHeight() {
    return this.itemHeight * this.rows + (this.rows - 1);
  }
  getTotalHeight() {
    return (this.itemsLength / this.columns) * this.itemHeight;
  }
  getOffsetLeft(col: number) {
    const columnWidth = this.itemWidth * col;
    return col !== 0 ? columnWidth + this.margin * col : columnWidth;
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
