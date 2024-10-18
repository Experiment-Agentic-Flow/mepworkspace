import { Injectable } from '@angular/core';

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

  public init(
    itemHeight: number,
    itemWidth: number,
    columns: number,
    rows: number,
    margin: number,
    itemsLength: number
  ) {
    this.itemHeight = itemHeight;
    this.itemWidth = itemWidth;
    this.columns = columns;
    this.rows = rows;
    this.margin = margin;
    this.itemsLength = itemsLength;
  }

  public getEndIndex(rangeEnd: number) {
    return Math.ceil(rangeEnd / this.itemHeight) * this.columns;
  }
  public getStartIndex(rangeStart: number) {
    return Math.floor(rangeStart / this.itemHeight) * this.columns;
  }
  public getContainerWidth() {
    return this.itemWidth * this.columns + (this.columns - 1) * this.margin + 3;
  }
  public getContainerHeight() {
    return this.itemHeight * this.rows + (this.rows - 1) * this.margin;
  }
  public getRequiredHeight() {
    if (this.itemsLength < 4) {
      return this.itemHeight + this.margin;
    }
    return this.itemHeight * this.itemsLength / this.columns + (this.rows - 1) * this.margin;
  }
  public getTotalHeight() {
    return (this.itemsLength / this.columns) * this.itemHeight;
  }
  public getOffsetLeft(col: number) {
    const columnWidth = this.itemWidth * col;
    return col !== 0 ? columnWidth + this.margin * col : columnWidth;
  }
  public getOffsetTop(row: number) {
    return row * this.itemHeight;
  }

  public getRow(index: number) {
    return Math.floor(index / this.columns);
  }

  public getCol(index: number) {
    return index % this.columns;
  }
}
