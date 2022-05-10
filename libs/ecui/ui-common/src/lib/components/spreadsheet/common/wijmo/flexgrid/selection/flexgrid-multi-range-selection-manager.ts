// import { Injectable } from '@angular/core'

// import { SelectionChangeType } from 'common/grid/selection/GridSelectionManager'
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'
// import { FlexGridSelectionManager } from './FlexGridSelectionManager'
// import { CellRangeEventArgs, FlexGrid } from '@grapecity/wijmo.grid'

// /**
//  * This class allows for multi-range, non-consequential selection of cells within the Wijmo FlexGrid
//  * and draws the selection areas to an overlay above the cells portion of the grid.
//  */
// @Injectable({ providedIn: "root" })
// export class FlexGridMultiRangeSelectionManager extends FlexGridSelectionManager {

//     private _modifyLastSelection: boolean;
//     private _keepSelections: boolean;

//     private _selectionRanges: Array<SelectionCellRange>;

//     constructor() {
//         super();

//         this._modifyLastSelection = false;
//         this._keepSelections = false;

//         this._selectionRanges = new Array<SelectionCellRange>();
//     }

//     initialize(flexGrid: FlexGrid) {

//         super.initialize(flexGrid);

//         this.flexGrid.addEventListener(flexGrid.hostElement, "mousedown", (e: MouseEvent) => FlexGridMultiRangeSelectionManager.handleMouseDown(this, e), true);
//         this.flexGrid.addEventListener(flexGrid.hostElement, "mouseup", (e: MouseEvent) => FlexGridMultiRangeSelectionManager.handleKeyOrMouseUp(this, e));
//         this.flexGrid.addEventListener(flexGrid.hostElement, "keydown", (e: KeyboardEvent) => FlexGridMultiRangeSelectionManager.handleKeyDown(this, e));
//         this.flexGrid.addEventListener(flexGrid.hostElement, "keyup", (e: KeyboardEvent) => FlexGridMultiRangeSelectionManager.handleKeyOrMouseUp(this, e));
//         this.flexGrid.selectionChanging.addHandler((s, e) => FlexGridMultiRangeSelectionManager.handleSelectionChanging(this, e as CellRangeEventArgs));
//     }

//     get selection(): Array<SelectionCellRange> {
//         return this._selectionRanges;
//     }

//     set selection(ranges: Array<SelectionCellRange>) {
//         this.clear();
//         ranges.forEach(r => this.add(r));
//     }

//     private get shouldClear(): boolean {
//         return !this._modifyLastSelection && !this._keepSelections && this._selectionRanges.length > 0;
//     }

//     /**
//     * Adds the range to the selections.
//     * @param {CellRange} range - The range to add.
//     */
//     private add(range: SelectionCellRange) {

//         this._selectionRanges.push(range);
//         this.setIsSelectedForRange(range, true);

//         this.onSelectionChanged(range, SelectionChangeType.add);
//     }

//     /**
//      * Replaces the last selected range with the provided range.
//      * @param range {CellRange} - The range to replace the last selected with.
//      */
//     private modify(range: SelectionCellRange) {

//         const lastRange = this._selectionRanges.last();
//         if (lastRange == null) {
//             this.add(range);
//             return;
//         }

//         this.setIsSelectedForRange(lastRange, false);
//         lastRange.setCellSelection(range.row1, range.column1, range.row2, range.column2);
//         this.setIsSelectedForRange(lastRange, true);

//         this.onSelectionChanged(lastRange, SelectionChangeType.modify);
//     }

//     private setIsSelectedForRange(range: SelectionCellRange, value: boolean) {
//         for (let i = range.leftColumn; i < range.rightColumn; i++) {
//             this.flexGrid.columns[i].isSelected = true;
//         }
//         for (let i = range.topRow; i < range.bottomRow; i++) {
//             this.flexGrid.rows[i].isSelected = true;
//         }
//     }

//     /**
//     * Clears the current selections.
//     */
//     private clear() {
//         // Clear the selections.
//         this._selectionRanges.forEach(r => this.setIsSelectedForRange(r, false));
//         this._selectionRanges.clear();
//         this.onSelectionChanged(null, SelectionChangeType.clear);
//     }

//     /**
//     * Gets whether or not the target of the event is a spreadsheet cell.
//     * @param {Event} e - The mouse event args.
//     */
//     private targetCanCancelSelection(e: Event) {

//         const target = e.target as Element;
//         if (target == undefined)
//             return false;

//         // If the target of the click is anywhere under the row header, 
//         // column header, column footer, top left, bottom left or cells
//         // part of the grid, then a click can clear the current selection.
//         const cell = $(target).closest("div[wj-part='rh'], div[wj-part='ch'], div[wj-part='cf'], div[wj-part='tl'], div[wj-part='bl'], div[wj-part='cells']")[0];
//         return cell != null;
//     }

//     /**
//     * Start extended selection if required.
//     * Clear current selection if required.
//     * @param {MultiRangeSelectionManager} mrsm - The selection manager.
//     * @param {MouseEvent} e - The mouse event args.
//     */
//     private static handleMouseDown(mrsm: FlexGridMultiRangeSelectionManager, e: MouseEvent) {
//         if (!mrsm.targetCanCancelSelection(e))
//             return;

//         if (e.button === 0) {
//             mrsm._keepSelections = e.ctrlKey;
//             mrsm._modifyLastSelection = e.shiftKey;
//         }
            
//         if (mrsm.shouldClear) {
//             mrsm.clear();
//         }
//     }

//     /**
//     * Start extended selection if required.
//     * Clear current selection if required.
//     * @param {MultiRangeSelectionManager} mrsm - The selection manager.
//     * @param {KeyboardEvent} e - The keyboard event args.
//     */
//     private static handleKeyDown(mrsm: FlexGridMultiRangeSelectionManager, e: KeyboardEvent) {

//         if (!mrsm.targetCanCancelSelection(e))
//             return;

//         if (e.isArrowKey()) {
//             mrsm._keepSelections = e.ctrlKey;
//             mrsm._modifyLastSelection = e.shiftKey;
                
//             if (mrsm.shouldClear) {
//                 mrsm.clear();
//             }
//         }
//     }

//     /**
//     * End extended selection mode.
//     * @param {MultiRangeSelectionManager} mrsm - The selection manager.
//     * @param {MouseEvent} e - The mouse event args.
//     */
//     private static handleKeyOrMouseUp(mrsm: FlexGridMultiRangeSelectionManager, e: Event) {
//         // If the mouse up was on a cell, end the extended selection.
//         if (mrsm.targetCanCancelSelection(e)) {
//             mrsm._modifyLastSelection = false;
//             mrsm._keepSelections = false;
//         }
//     }

//     /**
//      * Extend selection when selection is changing.
//      * @param {MultiRangeSelectionManager} mrsm - The selection manager.
//      * @param {CellRangeEventArgs} e - The cell range event args.
//      */
//     private static handleSelectionChanging(mrsm: FlexGridMultiRangeSelectionManager, e: CellRangeEventArgs) {

//         // If keep selections is not turned on for the manager, then clear the selections.
//         if (!mrsm._keepSelections)
//             mrsm.clear();

//         const selectionRange = e.range.toSelectionCellRange(mrsm.flexGrid);
//         if (selectionRange == null)
//             return;

//         // Do we modify the selection or add a new one?
//         if (mrsm._modifyLastSelection) {
//             mrsm.modify(selectionRange);
//         } else {
//             mrsm.add(selectionRange);
//         } 
//     }
// }