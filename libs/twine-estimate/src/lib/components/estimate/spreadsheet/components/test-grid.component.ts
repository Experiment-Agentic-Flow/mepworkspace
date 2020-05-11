// Simple component for testing FlexGrid related functionality w/o using our real components like EstimateComponent
import { Component, ViewChild, Input } from "@angular/core";
import { FlexGrid, Row } from "@grapecity/wijmo.grid";

export class BaseGridWrapper {
  columns: any[] = [];
  data: any[] = [];

  get grid() {
    return this._flexGrid;
  }

  get numberOfDummyRows(): number {
    return this._numberOfDummyRows;
  }

  set numberOfDummyRows(value: number) {
      this._numberOfDummyRows = value;
  }

  static createColumn(binding: string, header: string): any {
    return {binding: binding, header: header};
  }

  createDefaultColumns() {
    this.columns = [{binding: 'id', header: 'ID'}, {binding: 'name', header: 'Name'}, {binding: 'code', header: 'Code'}];
  }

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

  initGrid(grid: FlexGrid) {
    this._flexGrid = grid;
  }

  updateRows(data: any[]) {
    if (this._flexGrid.rows.length > 0) {
      // TODO: Backup
    }
    this._flexGrid.rows.beginUpdate();
    this._flexGrid.rows.clear();

    data.forEach(dt => {
      const row = new Row(dt);
      this._flexGrid.rows.push(row);
    });

    // TODO: Add back backup
    // TODO: Dummy new row

    for (let rowIndex = data.length; rowIndex < this.numberOfDummyRows; ++rowIndex) {
      const row = new Row();
      row.isReadOnly = true;
      this._flexGrid.rows.push(row);
    }

    this._flexGrid.rows.endUpdate();
    this._flexGrid.invalidate(true);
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

  protected _flexGrid: FlexGrid;
  protected _numberOfDummyRows = 10;
}

@Component({
  selector: 'test-grid',
  templateUrl: './test-grid.component.html'
})
export class TestGridComponent {
  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;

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