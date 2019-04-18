import { Component, ElementRef, forwardRef, Renderer2 } from "@angular/core"
import { GridOverlayChildComponent } from "../GridOverlayComponent"
import { GridLocationFinder, GridPanelType, OverlayBounds, GridColumn } from "../GridOverlayUtilities"
import { GridOverlayVisualChildComponent } from "./GridOverlayVisualChildComponent"

// NOTE: (ED - 102817) I had wanted to make this easier customize, but it wasn't
// worth the extra time, so it has embedded styles and is set to be 10px wide.
// Not functional yet.
/**
 * Renders a drop shadow at the right edge of the row header or last frozen column.
 */
@Component({
    selector: "overlay-rowheader-dropshadow",
    template: ``,
    // NOTE: The z-index is set to 21 so it goes over the FlexGridColumnHeaderDropShadowComponent.
    styles: [
        `:host {
                position: absolute;
                pointer-events: none;
                box-shadow: inset 2px 0 2px 0 rgba(54,53,69,0.16);
                border-left-width: 2px;
                border-left-color: #0D6AA8;
                z-index: 21;
            }`
    ],
    providers: [
        { provide: GridOverlayChildComponent, useExisting: forwardRef(() => OverlayFrozenRowDropShadowComponent) }
    ]
})
export class OverlayFrozenRowDropShadowComponent extends GridOverlayVisualChildComponent {

    constructor(
        hostElement: ElementRef,
        htmlRenderer: Renderer2) {
        super(hostElement, htmlRenderer);
    }

    protected getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {

        // The drop shadow should extend the entire height of the grid and should be placed
        // just to the left of row header or last frozen column.

        // Find the last frozen column.
        const column = locationFinder.getColumnIndex(
            GridPanelType.ColumnHeader,
            // We pick the first non-frozen column.
            (c: GridColumn) => !c.isFrozen);

        // If there is no column, then the grid is not ready to draw, so just return null.
        if (column == null)
            return null;

        const columnCellBounds = locationFinder.getCellBounds(GridPanelType.ColumnHeader, 0, column);
        if (columnCellBounds == null)
            return null;

        const gridBounds = locationFinder.getGridBounds();
        if (gridBounds == null)
            return null;

        // Place the shadow at the left side of the column.
        const left = columnCellBounds.topLeft.x;
        // Start at the top of the grid.
        const top = 0;
        // Just make this 10 pixels wide.
        const right = columnCellBounds.topLeft.x + 10;
        // Extend the full height of the grid.
        const bottom = gridBounds.height;       

        return new OverlayBounds(left, top, right, bottom);
    }
}