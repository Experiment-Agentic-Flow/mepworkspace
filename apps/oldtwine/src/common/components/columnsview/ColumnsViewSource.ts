/*
 * this code was for ProjectSight - TWINE will  do things differently
 */


/*
import { Injectable } from '@angular/core'

import { Observable, Subject. ReplaySubject } from "rxjs";

import { Column } from 'common/grid/Column'
import { ColumnLoader } from './ColumnsLoader'

//
// Acts as a columns source which allows the manipulation user's columns.
//
export class ColumnsViewSource {

    private _columnsLoadedSubject = new ReplaySubject<null>(1);
    private _columnsLoadedObservable = this._columnsLoadedSubject.asObservable();

    private _columnMovedSubject = new Subject<ColumnMovedArgs>();
    private _columnMovedObservable = this._columnMovedSubject.asObservable();

    private _columnAddedSubject = new Subject<Column>();
    private _columnAddedObservable = this._columnAddedSubject.asObservable();

    private _columnRemovedSubject = new Subject<Column>();
    private _columnRemovedObservable = this._columnRemovedSubject.asObservable();

    private _availableColumns: Array<Column>;
    private _viewColumns: Array<Column>;
    private _searchableColumns: Array<Column>;
    private _summaryColumns: Array<Column>;

    private _columnsUpdate: any;

    constructor(
        private _columnLoader: ColumnLoader) {             
    }

    initialize(): void {
        this.reloadColumns();
    }

    get columnsLoaded$(): Observable<null> {
        return this._columnsLoadedObservable;
    }

    get columnMoved$(): Observable<ColumnMovedArgs> {
        return this._columnMovedObservable;
    }

    get columnAdded$(): Observable<Column> {
        return this._columnAddedObservable;
    }

    get columnRemoved$(): Observable<Column> {
        return this._columnRemovedObservable;
    }

    // Gets the list of all available columns.  This list does not change.
    //
    get availableColumns(): Array<Column> {
        return this._availableColumns;
    }

    
     // Gets the list of view columns.  These are the columns to be displayed.
     // All column change events are related to this list.
     //
    get viewColumns(): Array<Column> {
        return this._viewColumns;
    } 

    get frozenColumns(): Array<Column> {
        return this._viewColumns.filter(c => c.frozen);
    }

    get notMoveableColumns(): Array<Column> {
        return this._viewColumns.filter(c => c.notMovable);
    }

    get searchableColumns(): Array<Column> {
        return this._searchableColumns;
    }

    get summaryColumns(): Array<Column> {
        return this._summaryColumns;
    }

    get columnsUpdate(): any {
        return this._columnsUpdate;
    }

    set columnsUpdate(updateFunc: any) {
        this._columnsUpdate = updateFunc;
    }

    // (Ed 091117) I thought about including the call to save in each of
    // these methods, but I thought maybe this class might be used by
    // another class that doesn't wan the same auto-save behavior as 
    // the budget grid.  If that was a mistaken assumption, then the
    // change is easy enough to make.
 
    moveColumn(sourceColumn: Column, targetColumn: Column): void {
        
        const fromIndex = this.findViewColumnIndexByName(sourceColumn.fieldName);
        if (fromIndex < 0)
            return;

        const toIndex = this.findViewColumnIndexByName(targetColumn.fieldName);
        if (toIndex < 0)
            return;

        this.moveColumnByIndex(fromIndex, toIndex);
    }

    moveColumnByIndex(fromIndex: number, toIndex: number) {

        var minIndex = this.notMoveableColumns.length;

        // Can't move frozen columns or items that don't exist.
        if (fromIndex < minIndex || fromIndex > this._viewColumns.length)
            return;

        if (toIndex < minIndex)
            toIndex = minIndex;
        else if (toIndex > this._viewColumns.length)
            toIndex = this._viewColumns.length;

        const moveColumn = this._viewColumns.splice(fromIndex, 1)[0];
        this._viewColumns.splice(toIndex, 0, moveColumn);

        this.recalculateColumnOrderValues();
        this.markViewColumnsForCheck();

        this._columnMovedSubject.next({
            column: moveColumn,
            newOrder: toIndex,
            oldOrder: fromIndex
        });
    }

    addColumn(column: Column): void {
        let viewColumn = this.findViewColumnByName(column.fieldName);
        if (viewColumn != undefined) {
            if (viewColumn.visible) {
                // Do nothing if visible
                return;
            }

            // Restore visible and default width
            viewColumn.visible = true;
            viewColumn.width = 100;
            return;
        }
        
        const clone = Object.create(column);
        const newColumn = clone as Column;

        if (newColumn.notMovable) {
            // A not movable column should be added back where it belongs.
            let index = newColumn.columnOrder - 1;
            if (index < 0) {
                // Insert at front.
                this._viewColumns.splice(this.notMoveableColumns.length, 0, newColumn);
            }
            else if (index > this._viewColumns.length) {
                // Add to end.
                this._viewColumns.push(newColumn);
            }
        }
        else {
            this._viewColumns.splice(this.notMoveableColumns.length, 0, newColumn);
        }

        this.recalculateColumnOrderValues();
        this.markViewColumnsForCheck();  

        this._columnAddedSubject.next(newColumn);
    }

    canRemoveColumn(column: Column) {
        return !(column.frozen || column.notMovable);
    }

    canMoveColumn(column: Column) {
        return !(column.frozen || column.notMovable);
    }

    removeColumn(column: Column) {
        let viewColumn = this.findViewColumnByName(column.fieldName);
        if (viewColumn == null)
            return;

        if (!this.canRemoveColumn(column)) {
            return;
        }

        this._viewColumns.remove(viewColumn);

        this.recalculateColumnOrderValues();
        this.markViewColumnsForCheck();  

        this._columnRemovedSubject.next(column);
    }

    save() {
        // TODO: FIX! save using Web API.
        //this._columnLoader.SaveColumnsForCurrentView(this._tableType, this._viewColumns);
    }

    reloadColumns() {
        // TODO: FIX! load using Web API.
        //if (!this._columnLoader.testConfig) {
        //    var loadAvailable = this._columnLoader.LoadAvailableColumns(this._tableType)
        //        .done(columns => {
        //            this._availableColumns = columns;

        //            this.freezeBudgetCodeColumn(this._availableColumns);

        //            this._searchableColumns = this._availableColumns.filter(c => c.searchable);
        //            this._summaryColumns = this._availableColumns.filter(c => c.includedInSummary);
        //            //this.logColumns(this._allAvailableColumns, "All");
        //        });

        //    var loadView = this._columnLoader.LoadColumnsForCurrentView(this._tableType)
        //        .done(columns => {
        //            this._viewColumns = columns;

        //            this.freezeBudgetCodeColumn(this._viewColumns);

        //            //this.logColumns(this._viewColumns, "All");    
        //        });

        //    $.when(loadAvailable, loadView)
        //        .done(() => this.rectifyViewWithAll());
        //} else {
        //    this._availableColumns = this._columnLoader.createColumns(true);

        //    this.freezeBudgetCodeColumn(this._availableColumns);

        //    this._searchableColumns = this._availableColumns.filter(c => c.searchable);
        //    this._summaryColumns = this._availableColumns.filter(c => c.includedInSummary);
            
        //    this._viewColumns = this._columnLoader.createColumns(false);
        //    this.freezeBudgetCodeColumn(this._viewColumns);

        //    this.rectifyViewWithAll();
        //}
    }

    findViewColumnByName(fieldName: string): Column | undefined {
        return this._viewColumns.find(c => c.fieldName === fieldName);
    }

    private findViewColumnIndexByName(fieldName: string): number {
        return this._viewColumns.findIndex(c => c.fieldName === fieldName)
    }

    // HACK: Frozen not used yet but we need bdgtcode frozen.
    // REMOVE: When frozen property is in use.
    private freezeBudgetCodeColumn(columns: Column[]): void {
        columns.forEach((c) => {
            if (c.fieldName != "bdgtcode") {
                c.notMovable = false;
                c.frozen = false;
            }
        });

        const bdgtcodeColumn = columns.find(c => c.fieldName == "bdgtcode");
        if (bdgtcodeColumn != null) {
            bdgtcodeColumn.notMovable = true;
            bdgtcodeColumn.frozen = true;
        }
    }

    private rectifyViewWithAll(): void {

        // Make sure the view matches the available.
        for (let i = 0; i < this.viewColumns.length; i++) {

            const viewColumn = this.viewColumns[i];
            if (!this._availableColumns.any(c => c.fieldName == viewColumn.fieldName)) {
                // The view column doesn't exist in the available columns, so don't include it.
                this.viewColumns.removeAt(i);
                // Set the count back one since we removed one.
                i--;
            }
        }

        // Notify those interested the the columns were loaded.
        this._columnsLoadedSubject.next(null);
    }

    //
    // Re-number the columnOrder values in this array to represent the new order.
    //
    private recalculateColumnOrderValues() {
        let columnOrder = 1;
        this._viewColumns.forEach((c, i) => {
            // Don't change column order for immovable columns.
            if (c.notMovable) {
                columnOrder = c.columnOrder + 1;
                return;
            }

            // Assing and then increment.
            c.columnOrder = columnOrder++;
        });
    }

    private logColumns(columns: Column[], prefix?: string) {
        let text = prefix ? prefix + ": " : "";
        for (let ix = 0; ix < columns.length; ++ix) {
            let column: Column = columns[ix];
            text += column.fieldName + "/" + column.columnOrder + "   ";
        }

        console.log(text);
    }

    private markViewColumnsForCheck(): void {
        // Changing ref lets Angular know the array changed.
        this._viewColumns = this._viewColumns.slice();
    }
}

export interface ColumnMovedArgs
{
    column: Column;
    newOrder: number;
    oldOrder: number;
}
*/

// TODO: FIX! Do we need these anymore?  If so, fix with new loading method.
//let columnsViewSourceFactory = (columnLoader: ColumnLoader) => {
//    return new ColumnsViewSource(columnLoader);
//};

//// We use a factory provider because we want a new instance every time.
//export let columnsViewSourceProvider =
//    {
//        provide: ColumnsViewSource,
//        useFactory: columnsViewSourceFactory,
//        deps: [ColumnLoader]
//    };
