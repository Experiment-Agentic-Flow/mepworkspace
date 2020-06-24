/*
 * this code was from when we were part of ProjectSight - TWINE will  do things differently
 */

/*

import { Injectable } from '@angular/core'

import { ColumnsViewSource, ColumnMovedArgs } from 'common/components/columnsview/ColumnsViewSource'
import { ObservableArray } from 'wijmo/wijmo'
import { CellRangeEventArgs, FlexGrid } from 'wijmo/wijmo.grid'

//
//  Wraps a ColumnsViewSource and applies the column changes to a FlexGrid.
//
@Injectable({ providedIn: "root" })
export class FlexGridColumnsViewSourceWrapper {
    
    private _observableColumns = new ObservableArray();

    constructor(
        private _flexGrid: FlexGrid,
        private _columnsViewSource: ColumnsViewSource) {   

        this._flexGrid.resizedColumn.addHandler((g: FlexGrid, e: CellRangeEventArgs) => this.onResizedColumn(g, e));
        this._flexGrid.draggingColumn.addHandler((g: FlexGrid, e: CellRangeEventArgs) => this.onDraggingColumn(g, e));
        this._flexGrid.draggedColumn.addHandler((g: FlexGrid, e: CellRangeEventArgs) => this.onDraggedColumn(g, e));
    }

    private onResizedColumn(grid: FlexGrid, event: CellRangeEventArgs) {
        try {
            console.log("onResizedColumn: " + event.col);
            let wjColumn = grid.columns[event.col];
            let viewColumn = this._columnsViewSource.viewColumns.mustFind(col => col.fieldName === wjColumn.binding);
            viewColumn.width = wjColumn.width;

            this._columnsViewSource.save();
        } catch (ex) {
            // TODO: FIX! Add real handling.
            console.log(ex);
        }
    }

    private _dragColumn: number;
    private _columnIndexOffset: number;
    private onDraggingColumn(grid: FlexGrid, e: CellRangeEventArgs) {
        this._dragColumn = e.col;

        // in the event that someone puts the special hidden columns at the start of the grid, 
        // calculate an offset relative to the viewColumns
        let ix = this._columnsViewSource.viewColumns.findIndex(c => c.fieldName === grid.columns[e.col].binding);
        this._columnIndexOffset = 0;
        if (ix >= 0)
            this._columnIndexOffset = e.col - ix;
    }

    private onDraggedColumn(grid: FlexGrid, e: CellRangeEventArgs) {
        if (this._dragColumn == e.col)
            return;

        let fromIndex = this._dragColumn - this._columnIndexOffset;
        let toIndex = e.col - this._columnIndexOffset;

        this._columnsViewSource.moveColumnByIndex(fromIndex, toIndex);
        this._columnsViewSource.save();
    }
}
*/
