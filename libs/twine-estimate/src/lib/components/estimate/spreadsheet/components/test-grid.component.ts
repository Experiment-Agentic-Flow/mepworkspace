// Simple component for testing FlexGrid related functionality w/o using our real components
import { Component, ViewChild, Input } from "@angular/core";
import { FlexGrid, Row } from "@grapecity/wijmo.grid";

export class BaseGridWrapper {
  columns: any[] = [];
  data: any[] = [];

  initGrid(grid: FlexGrid) {
    this._flexGrid = grid;

    if (this.data) {
      this._flexGrid.rows.beginUpdate();
      this._flexGrid.rows.clear();

      this.data.forEach(d => {
        const row = new Row();
        row.dataItem = d;
        this._flexGrid.rows.push(row);
      })
      this._flexGrid.rows.endUpdate();
    }

    console.log(`initGrid: nc=${this._flexGrid.columns.length}, nr=${this._flexGrid.rows.length}`)
  }

  protected _flexGrid: FlexGrid
}

@Component({
  selector: 'test-grid',
  templateUrl: './test-grid.component.html'
})
export class TestGridComponent {
  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;

  @Input() set wrapper(value: BaseGridWrapper) {
    console.log("set wrapper")
    this._wrapper = value;
  }
  get wrapper(): BaseGridWrapper { return this._wrapper; }

  initialize(flex: FlexGrid) {
    // TODO: Extra init here
    console.log("initialize")
    if (this._wrapper) {
      this._wrapper.initGrid(flex);
    }
  }

  private _wrapper: BaseGridWrapper;
}