
// import { GridSelectionManager, SelectionChangeType } from 'common/grid/selection/GridSelectionManager'
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'
// import { CellRange, FlexGrid } from '@grapecity/wijmo.grid'
// import 'common/wijmo/extensions/CellRangeExtensions'

// export abstract class FlexGridSelectionManager extends GridSelectionManager {

//     private _flexGrid: FlexGrid;
//     protected get flexGrid(): FlexGrid {
//         return this._flexGrid;
//     }

//     initialize(flexGrid: FlexGrid): void {

//         if (this._flexGrid != null)
//             throw new Error("Already initialized.");

//         this._flexGrid = flexGrid;
//     }

//     get numberOfColumns(): number {
//         return this.flexGrid.columns.length;
//     }

//     get numberOfRows(): number {
//         return this.flexGrid.rows.length;
//     }
// }

// /**
//  * An implementation of FlexGridSelectionManager that simply wraps the existing 
//  * FlexGrid selection functionality.
//  */
// export class FlexGridWrapperSelectionManager extends FlexGridSelectionManager {

//     private _selection: Array<SelectionCellRange> | null;

//     initialize(flexGrid: FlexGrid): void {
//         super.initialize(flexGrid);

//         this.flexGrid.selectionChanged.addHandler(() => {

//             const range = this.flexGrid.selection.toSelectionCellRange(this.flexGrid);
//             this._selection = range == null ? null : [range];
//             this.onSelectionChanged(
//                 this._selection == null ? null : this._selection[0],
//                 this.flexGrid.selection == null ? SelectionChangeType.clear : SelectionChangeType.modify)
//         });
//     }

//     get selection(): Array<SelectionCellRange> | null {
//         return this._selection;
//     }

//     set selection(ranges: Array<SelectionCellRange> | null) {
        
//         this._selection = ranges;

//         if (this._selection == null || this._selection.length == 0)
//             this.flexGrid.selection = new CellRange();
//         else {
//             // Create a new FlexGrid CellRange and set it using the selection.
//             const range = new CellRange();
//             range.setFromSelectionCellRange(this.flexGrid, this._selection[0]);

//             this.flexGrid.selection = range;
//             this.onSelectionChanged(
//                 this._selection[0],
//                 this.flexGrid.selection == null ? SelectionChangeType.clear : SelectionChangeType.modify)
//         }
//     }
// }

