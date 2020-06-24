// import { CellRange, Column, FlexGrid, Row } from '@grapecity/wijmo.grid'

// // Declare matching module to extend.
// declare module '@grapecity/wijmo.grid' {
// /**
//  * Defines the members that extend the FlexGrid functionality.
//  */
//     interface FlexGrid {
//         getItemAndField<T>(row: number, col: number): { item: T, field: string } | null;
//         getCellRangeByItemAndField(isMatch: { (dataItem: any): boolean }, field: string): CellRange;
//         getRowByItem(isMatch: { (dataItem: any): boolean }): number;
//         getColumnByField(field: string): number;
//     }
// }

// /**
//  * Gets the IItemField (item Id and field) representing the
//  * cell at the specified row and column in the grid.
//  * 
//  * @param {number} row - The row in the grid.
//  * @param {number} col - The column in the grid.
//  * @returns {View.IItemField} - The item Id and field that represent the cell.     *  
//  */
// FlexGrid.prototype.getItemAndField = function(row: number, col: number): { item: any, field: string } | null {

//     const me = this as FlexGrid;

//     const c = me.columns[col] as Column;
//     if (c == null)
//         return null;

//     const r = me.rows[row] as Row;
//     if (r == null)
//         return null;

//     return {
//         item: r.dataItem,
//         field: c.binding
//     };
// };

// /**
//  * Gets the grid cell (row/column) that is represented by the item Id and field as a CellRange.
//  * @param {View.IItemField} itemField - The item Id and field to locate the cell for.
//  * @returns {CellRange} - The cell range that represents the item Id and field.
//  */
// FlexGrid.prototype.getCellRangeByItemAndField = function (isMatch: { (dataItem: any): boolean }, field: string): CellRange {

//     const me = this as FlexGrid;
//     return new CellRange(me.getRowByItem(isMatch), me.getColumnByField(field));
// };

// /**
//  * Gets the row the represents the item with the specifed Id.
//  * @param {string} itemId - The Id of the item to find the row for.
//  * @param {string} idField - The field on the row's data item that represents the id.  This default to "id".
//  * @returns {number} - The row number that represents the specified item. 
//  */
// FlexGrid.prototype.getRowByItem = function(isMatch: {(dataItem: any): boolean}): number {

//     const me = this as FlexGrid;
//     for (let i = 0; i < me.rows.length; i++) {
//         if (isMatch(me.rows[i].dataItem))
//             return i;
//     }

//     return -1;
// }

// /**
//  * Gets the column that represents the specified field name.
//  * @param {string} field - The name of the field to find the column for.
//  * @returns {number} - The column number that represents the specified field.
//  */
// FlexGrid.prototype.getColumnByField = function(field: string): number {

//     const me = this as FlexGrid;
//     for (let i = 0; i < me.columns.length; i++) {
//         if (me.columns[i].binding === field)
//             return i;
//     }

//     return -1;
// }