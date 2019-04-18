import { Component, ElementRef, forwardRef, Renderer2 } from "@angular/core"
import { GridOverlayChildComponent } from "../GridOverlayComponent"
import { GridLocationFinder, GridPanelType, OverlayBounds, GridRow } from "../GridOverlayUtilities"
import { GridOverlayVisualChildComponent } from "./GridOverlayVisualChildComponent"

// NOTE: (ED - 102817) I had wanted to make these this customize, but it wasn't
// worth the extra time, so it has embedded styles and is set to be 10px high.
// Not functional yet.
/**
 * Renders a drop shadow at the bottom edge of the column header or last frozen row.
 */
@Component({
    selector: "overlay-columnheader-dropshadow",
    template: ``,
    styles: [
        `:host {
                position: absolute;
                pointer-events: none;
                box-shadow: inset 0 2px 2px 0 rgba(54,53,69,0.16);
                z-index: 20;
            }`
    ],
    providers: [{ provide: GridOverlayChildComponent, useExisting: forwardRef(() => OverlayFrozenColumnDropShadowComponent) }]
})
export class OverlayFrozenColumnDropShadowComponent extends GridOverlayVisualChildComponent {

    constructor(
        hostElement: ElementRef,
        htmlRenderer: Renderer2) {
        super(hostElement, htmlRenderer);
    }

    protected getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {

        // The drop shadow should extend the entire width of the grid and should be placed
        // just under the column header or the last frozen row if there are any.

        // Find the last frozen row.
        const row = locationFinder.getRowIndex(
            GridPanelType.RowHeader,
            // We pick the row after the last frozen row.
            (r: GridRow) => !r.isFrozen);

        let rowCellBounds: OverlayBounds | null;
        if (row != null) {
            rowCellBounds = locationFinder.getCellBounds(GridPanelType.RowHeader, row, 0);
            if (rowCellBounds == null)
                return null;
        }
        else {
            // There is no row, so we can just use the bottom of the topleft.
            const topLeft = locationFinder.getCellBounds(GridPanelType.TopLeft, 0, 0);
            // If topLeft is null, then the grid is not ready, so we'll just return null.
            if (topLeft == null)
                return null;
            // Add one to the topLeft's bottom to get the start of the row area.  We basically just make this a single point.
            rowCellBounds = new OverlayBounds(topLeft.topLeft.x, topLeft.bottomRight.y + 1, topLeft.topLeft.x, topLeft.bottomRight.y + 1)
        }

        const overlayBounds = locationFinder.getGridBounds();
        if (overlayBounds == null)
            return null;

        // Start at the left most side of the grid.
        const left = 0;
        // Use the top of the row as the top.
        const top = rowCellBounds.topLeft.y;
        // Extend the full width of the grid.
        const right = overlayBounds.width;
        // Just make this 10 pixles high.
        const bottom = rowCellBounds.topLeft.y + 10;        

        return new OverlayBounds(left, top, right, bottom);
    }
}