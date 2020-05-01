// Simple component for testing FlexGrid related functionality w/o using our real components
import { Component, ViewChild } from "@angular/core";
import { FlexGrid, Row } from "@grapecity/wijmo.grid";

export class BaseGridWrapper {
  columns: any[] = [];
  data: any[] = [];

  get grid() {
    return this._flexGrid;
  }

  initGrid(grid: FlexGrid) {
    this._flexGrid = grid;
  }

  updateRows(data: any[]) {
    this._flexGrid.rows.beginUpdate();
    this._flexGrid.rows.clear();

    data.forEach(d => {
      const row = new Row();
      row.dataItem = d;
      if (d.id == 0) {
        row.isReadOnly = true;
      }
      this._flexGrid.rows.push(row);
    });

    this._flexGrid.rows.endUpdate();
  }

  protected _flexGrid: FlexGrid
}

@Component({
  selector: 'test-grid',
  templateUrl: './test-grid.component.html'
})
export class TestGridComponent {
  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;

  wrapper: BaseGridWrapper;

  ngAfterViewInit(){
    if (this.wrapper) {
      this.wrapper.initGrid(this.flexGrid);
    }
  }

  // UT may call this before ngAfterViewInit
  initialize() {
  }
}