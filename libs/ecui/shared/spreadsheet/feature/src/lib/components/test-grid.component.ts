// Simple component for testing FlexGrid related functionality w/o using our real components like EstimateComponent
import { NgFor } from "@angular/common";
import { Component, ViewChild, Input, AfterViewInit } from "@angular/core";
import { WjGridModule } from "@mescius/wijmo.angular2.grid";
import { FlexGrid, Row } from "@mescius/wijmo.grid";

export class BaseGridWrapper {
  columns: any[] = [];
  data: any[] = [];
  protected _flexGrid: FlexGrid;
  protected _numberOfPaddingRows = 10;

  static createRow(id: number, name: string, code: string): any {
    return { id: id, name: name, code: code}
  }

  static createDefaultRows(num: number): any[] {
    const reals = [];
    for (let i = 0; i < num; i++) {
      reals.push(BaseGridWrapper.createRow(i, 'Name' + i, 'Code' + i))
    }

    return reals;
  }
  
  get grid() {
    return this._flexGrid;
  }

  get numberOfPaddingRows(): number {
    return this._numberOfPaddingRows;
  }

  set numberOfPaddingRows(value: number) {
      this._numberOfPaddingRows = value;
  }

  static createColumn(binding: string, header: string): any {
    return {binding: binding, header: header};
  }

  createDefaultColumns() {
    this.columns = [{binding: 'id', header: 'ID'}, {binding: 'name', header: 'Name'}, {binding: 'code', header: 'Code'}];
  }

  initGrid(grid: FlexGrid) {
    this._flexGrid = grid;
  }

  updateRows(data: any[]) {
    //Uncomment it when required
    // if (this._flexGrid.rows.length > 0) {
      // TODO: Backup
    // }
    this._flexGrid.rows.beginUpdate();
    this._flexGrid.rows.clear();

    data.forEach(dt => {
      const row = new Row(dt);
      this._flexGrid.rows.push(row);
    });

    // TODO: Add back backup
    // TODO: Dummy new row

    for (let rowIndex = data.length; rowIndex < this.numberOfPaddingRows; ++rowIndex) {
      const row = new Row();
      row.isReadOnly = true;
      this._flexGrid.rows.push(row);
    }

    this._flexGrid.rows.endUpdate();
  }

  removeRowsByIndexes(rowIndexes: number[]) {

    if (rowIndexes) {
        rowIndexes = rowIndexes.sort((i1: number, i2: number) => i1 - i2);
        
        this._flexGrid.rows.beginUpdate();
        
        // remove bottom to top, might be faster for wijmo
        for (let ix = rowIndexes.length - 1; ix >= 0; --ix) {
            this._flexGrid.rows.splice(rowIndexes[ix], 1);
        }

        this._flexGrid.rows.endUpdate();
    }
  }

  // TODO: Footer row

}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'test-grid',
  templateUrl: './test-grid.component.html',
  standalone: true,
  imports: [
    WjGridModule, NgFor
  ]
})
export class TestGridComponent implements AfterViewInit {
  @ViewChild('flex') flexGrid: FlexGrid;

  @Input() wrapper: BaseGridWrapper;

  ngAfterViewInit(){
    if (this.wrapper) {
      this.wrapper.initGrid(this.flexGrid);
    }
  }

  // UT may call this before ngAfterViewInit
  initialize() {
  }
}