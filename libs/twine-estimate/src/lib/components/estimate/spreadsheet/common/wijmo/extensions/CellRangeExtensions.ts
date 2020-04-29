
// import { CellRange, FlexGrid } from '@grapecity/wijmo.grid'
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'

// // Define extensions to CellRange.
// declare module '@grapecity/wijmo.grid' {
//     interface CellRange {
//         toSelectionCellRange(flexGrid: FlexGrid): SelectionCellRange | null;
//         setFromSelectionCellRange(flexGrid: FlexGrid, range: SelectionCellRange): void;
//     }
// }

// /**
//  * Converts the FlexGrid specific CellRange to a non-grid specific SelectionCellRange.
//  * @param flexGrid {FlexGrid} - The Wijmo FlexGrid that the CellRange came from.
//  */
// CellRange.prototype.toSelectionCellRange = function (flexGrid: FlexGrid) {
    
//     const me = <CellRange>this;
//     if (me == null)
//         return null;
    
//     if (flexGrid == null)
//         throw new Error("Parameter 'flexGrid' is required to convert CellRange to SelectionCellRange.")

//     if (!me.isValid)
//         throw new Error("Invalid selection range.  Cannot convert CellRange to SelectionCellRange.")

//     if (me.isSingleCell)
//         return SelectionCellRange.createCellSelection(me.row, me.col, me.row2, me.col2);

//     // If the row span is every row, then we can treat this like a column selection.
//     // NOTE: If this is a "select all", because we check rows first it will be treated
//     // like a row selection.
//     if (me.row == flexGrid.rows.visibleLength &&
//         me.row2 == flexGrid.rows.visibleLength) {
//         return SelectionCellRange.createColumnSelection(me.col, me.col2);
//     }

//     // If the column span is every column, then we can treat this like a row selection.
//     if (me.leftCol == 0 && me.rightCol == flexGrid.columns.visibleLength) {
//         return SelectionCellRange.createRowSelection(me.row, me.row2);
//     }

//     return SelectionCellRange.createCellSelection(me.row, me.col, me.row2, me.col2);
// }

// /**
//  * Converts the FlexGrid specific CellRange to a non-grid specific SelectionCellRange.
//  * @param flexGrid {FlexGrid} - The Wijmo FlexGrid that the CellRange will belong to.
//  * @param range {SelectionCellRange} - The selection range to convert from.
//  */
// CellRange.prototype.setFromSelectionCellRange = function (flexGrid: FlexGrid, range: SelectionCellRange) {
//     const me = <CellRange>this;
//     if (me == null)
//         return;

//     // If the row or column values are null, then make the range span all.
//     const row1 = range.row1 | 0;
//     const row2 = range.row2 | flexGrid.rows.visibleLength;
//     const column1 = range.column1 | 0;
//     const column2 = range.column2 | flexGrid.columns.visibleLength;
//     me.setRange(row1, column1, row2, column2);    
// }