
// import { Directive, Optional } from '@angular/core'
// import { CellType, FlexGrid, FormatItemEventArgs } from '@grapecity/wijmo.grid'
// import { WjFlexGrid } from '@grapecity/wijmo.angular2.grid'
// import { ItemFormatter } from './ItemFormatter'

// /**
//  * Represents a collection of item formatters that should be executed for a FlexGrid.
//  * This directive should be placed as a child of a 'wj-flex-grid' element.
//  * Any ItemFormatter objects to apply should be added as children of this directive.
//  *
//  * NOTE: ItemFormatter objects can take some load off of angular templates because they
//  * reduce the number of bindings.  However, an ItemFormatter is only applied when the
//  * grid is refreshed/updated.  If things must be updated when a variable changes, an
//  * angular binding should be used instead because a grid refresh is expensive.
//  */
// @Directive({
//     selector: 'flexgrid-item-formatters'
// })
// export class ItemFormatterCollection {

//     private _formattersByType = new Map<CellType, Array<ItemFormatter>>();

//     constructor(
//         @Optional() private _flexGrid: WjFlexGrid) {

//         if (this._flexGrid == null)
//             throw new Error("Directive 'flexgrid-item-formatters' must be a child of a 'wj-flex-grid' component.")

//         this._flexGrid.formatItem.addHandler((s: FlexGrid, e: FormatItemEventArgs) => this.formatItem(s, e));

//         for (let key in CellType) {
//             const keyAsNumber = Number(key);
//             if (!isNaN(keyAsNumber))
//                 this._formattersByType.set(<CellType>keyAsNumber, new Array<ItemFormatter>());
//         }
//     }

//     /**
//      * Adds a formatter to the collection.
//      * @param formatter {ItemFormatter} - The formatter to add.
//      */
//     add(formatter: ItemFormatter): void {
//         if (formatter == null)
//             return;

//         formatter.cellTypes.forEach(cellType => {
//             const formatters = this._formattersByType.get(cellType);
//             if (formatters != null)
//                 formatters.push(formatter)
//         });
//     }

//     /**
//      * Executes all of the formatters that can handle the cell type of the panel the item belongs to.
//      * @param flexGrid {FlexGrid} - The grid the item belongs to.
//      * @param formatArgs {FormatItemEventArgs} - Arguments related to the format operation.
//      */
//     private formatItem(flexGrid: FlexGrid, formatArgs: FormatItemEventArgs) {

//         const formatters = this._formattersByType.get(formatArgs.panel.cellType);
//         if (formatters == null)
//             return;

//         for (let formatter of formatters) {
//             formatter.formatItem(flexGrid, formatArgs);
//             if (formatArgs.cancel)
//                 break;
//         }
//     }
// }