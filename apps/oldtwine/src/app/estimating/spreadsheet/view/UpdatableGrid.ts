
// TODO: Should replace these with grid-agnostic classes.
import { Column, Row } from 'wijmo/wijmo.grid'
import { SelectionCellRange } from '../../../../common/grid/selection/SelectionCellRange'
import { GridSelectionManager } from '../../../../common/grid/selection/GridSelectionManager'
import { ViewRec } from '../view/ViewUtils'

// NOTE: (ED - 110917) I added this interface so that I could test out another grid (not flexgid)
// but keep the other logic in place.  This got left after the testing was done and has kind of
// been high-jacked for other purposes.   It should probably either be removed or we should do
// a better job of encapsulating the grid.  We are kind of in an in-between point at the moment.
export interface UpdatableGrid {
    updateColumns(columns: Column[]): void;
    updateRows(rows: Row[]): void;
    updateFooterRow(row: Row): void;
    setFrozenColumns(count: number): void;
    getFrozenColumns(): number;
    isCurrentGridItem(recTypeId: string, id: number): boolean;
    currentItem: ViewRec;
    readonly selectionManager: GridSelectionManager;
}

export interface SelectionChangedEventArgs {

    cellRange: SelectionCellRange;
    data: any;
    field: string;
}
