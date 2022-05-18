// import { GridLocationFinder, GridOverlayElementLocationProvider, GridPanelType, OverlayBounds } from "common/grid/overlay/GridOverlayUtilities"
// import { FlexGrid } from "@grapecity/wijmo.grid"
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'

// /**
//  * A location provider that uses a 
//  */
// export class FlexGridCellRangeLocationProvider implements GridOverlayElementLocationProvider {

//     constructor(
//         private _flexGrid: FlexGrid,
//         private _range: SelectionCellRange,
//         private _panelType: GridPanelType = GridPanelType.Cells) {

//     }

//     getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {

//         const rangeInView = this.rangeIntersectViewRange();        
//         const topLeft = locationFinder.getCellBounds(this._panelType, rangeInView.topRow, rangeInView.leftColumn);
//         if (topLeft == null)
//             return null;

//         const bottomRight = locationFinder.getCellBounds(this._panelType, rangeInView.bottomRow, rangeInView.rightColumn);
//         if (bottomRight == null)
//             return null;
        
//         const bounds = new OverlayBounds(
//             topLeft.topLeft.x,
//             topLeft.topLeft.y,
//             bottomRight.bottomRight.x,
//             bottomRight.bottomRight.y);

//         const visible = new OverlayBounds(
//             topLeft.visible.topLeft.x,
//             topLeft.visible.topLeft.y,
//             bottomRight.visible.bottomRight.x,
//             bottomRight.visible.bottomRight.y)

//         bounds.applyVisibleArea(visible);
//         return bounds;
//     }

//     private rangeIntersectViewRange(): SelectionCellRange {
//         const viewRange = this._flexGrid.viewRange;
//         return SelectionCellRange.createCellSelection(
//             Math.max(viewRange.topRow, this._range.topRow),
//             Math.max(viewRange.leftCol, this._range.leftColumn),
//             Math.min(viewRange.bottomRow, this._range.bottomRow),
//             Math.min(viewRange.rightCol, this._range.rightColumn))        
//     }
// }