import { SelectionCellRange } from '../../../common/grid/selection/SelectionCellRange'
import { Cell } from '../../../common/grid/Cell'
import { Observable, Subject } from "rxjs";

/**
 * A base class for implementations that represent the cell/row/column selection for a grid.
 */
export abstract class GridSelectionManager {

    private readonly _selectionChangedSubject: Subject<SelectionChangedEventArgs>;
    private readonly _selectionChangedObservable: Observable<SelectionChangedEventArgs>;

    constructor() {
        this._selectionChangedSubject = new Subject<SelectionChangedEventArgs>();
        this._selectionChangedObservable = this._selectionChangedSubject.asObservable();
    }

    /**
     * Gets the current selection as an array of cell ranges.
     */
    abstract get selection(): Array<SelectionCellRange> | null;

    /**
     * Sets the current selection.
     */
    abstract set selection(ranges: Array<SelectionCellRange> | null);

    /**
     * Gets the number of columns in the grid.
     */
    abstract get numberOfColumns(): number;

    /**
     * Gets the number of rows in the grid.
     */
    abstract get numberOfRows(): number;

    get activeCell(): Cell | null {

        if (this.selection == null || this.selection.length == 0)
            return null;

        const lastRange = this.selection.last();
        // We use row2 and column2 because these will be the values the user last selected.
        // If it is a row selection, the active cell should be the row and column 1.
        // If it is a column selection, that active cell should be the column and row 1.
        return {
            row: lastRange.row2 != null ? lastRange.row2 : 1,
            column: lastRange.column2 != null ? lastRange.column2 : 1
        };
    }

    /**
     * Gets the indexes of all columns that are selected in their entirety.
     */
    getSelectedColumnIndexes(): Array<number> {
        return this.getUniqueIndexes((range: SelectionCellRange) => {
            if (!range.isColumnSelection)
                return null;

            return [range.leftColumn, range.rightColumn]
        });
    }

    // TODO: Implement
    getSelectedColumns(): Iterator<any> {
        throw new Error("Not implemented");
    }

    /**
     * Gets the indexes of all rows that are selected in their entirety.
     */
    getSelectedRowIndexes(): Array<number> {
        return this.getUniqueIndexes((range: SelectionCellRange) => {
            if (!range.isRowSelection)
                return null;

            return [range.topRow, range.bottomRow]
        });
    }

    // TODO: Implement
    getSelectedRows(): Iterator<any> {
        throw new Error("Not implemented");
    }

    /**
     * Gets the unique indexes from the selection using the provided range processing function.
     * @param processRange {(range: SelectionCellRange) => [number, number]} -
     *      A function to identify ranges that should be included.
     *      Return null if the range should not be processed.
     *      Return the start and end indexes if the range should be processed.
     */
    private getUniqueIndexes(processRange: (range: SelectionCellRange) => [number, number] | null): Array<number> {

        // Use a set to get unique values.
        const indexes = new Set<number>();
        if (this.selection != null) {
            this.selection.forEach(r => {
                const match = processRange(r);
                if (match == null)
                    return;

                for (let i = match[0]; i <= match[1]; i++)
                    indexes.add(i);
            });
        }

        // Return a sorted array of indexes.
        return Array.from(indexes).sort();
    }

    protected onSelectionChanged(range: SelectionCellRange | null, changeType: SelectionChangeType) {
        this._selectionChangedSubject.next({
            range: range,
            changeType: changeType
        });
    }

    /**
     * Occurs when the selection changes.
     */
    get selectionChanged$(): Observable<SelectionChangedEventArgs> {
        return this._selectionChangedObservable;
    }

    selectRows(row1: number, row2?: number): void {

        const range = SelectionCellRange.createRowSelection(row1, row2);
    }

    selectColumns(column1: number, column2?: number): void {

        const range = SelectionCellRange.createColumnSelection(column1, column2);
    }

    selectCells(row1: number, column1: number, row2?: number, column2?: number): void {

        const range = SelectionCellRange.createCellSelection(row1, column1, row2, column2);          
    }

    consoleLogSelection(selection: Array<SelectionCellRange>) {
        console.log("Selection parts: " + selection.length);
        for (let ix = 0; ix < selection.length; ++ix) {
            let range = selection[ix];
            console.log("Part " + ix + ": " + range.row1 + ", " + range.column1 + ", " + range.row2 + ", " + range.column2);
        }
    }

    isRowSelection(): boolean {
        return this.anyRowsSelected() && !this.anyColumnsSelected() && !this.anyCellsSelected();
    }

    isColumnsSelection(): boolean {
        return this.anyColumnsSelected() && !this.anyRowsSelected() && !this.anyCellsSelected();
    }

    isCellsSelection(): boolean {
        return this.anyCellsSelected() && !this.anyColumnsSelected() && !this.anyRowsSelected();
    }

    anyColumnsSelected(): boolean {
        return false;
    }

    anyRowsSelected(): boolean {
        return false;
    }

    anyCellsSelected(): boolean {
        return false;
    }

    numberOfColumnsSelected(): number {
        return 0;
    }

    numberOfRowsSelected(): number {
        return 0;
    }
}

/**
 * The types of changes that can be made a selection.
 */
export enum SelectionChangeType {
    /**
     * Clear all selections.
     */
    clear = 0,
    /**
     * Add range to selections.
     */
    add = 1,
    /**
     * Modify last range selection.
     */
    modify = 2
}

export interface SelectionChangedEventArgs {
    range: SelectionCellRange | null;
    changeType: SelectionChangeType;
}
