// import { ElementRef, Renderer2 } from '@angular/core'
// import { Column } from '@grapecity/wijmo.grid'
// import { FlexGridOverlayVisualChildComponent } from 'common/wijmo/flexgrid/overlay/children/FlexGridOverlayChildComponent'
// import { GridLocationFinder, GridPanelType, OverlayBounds } from 'common/grid/overlay/GridOverlayUtilities'
// import { SpreadsheetComponent } from 'estimating/spreadsheet/components/SpreadsheetComponent';
// import { GridColumn } from "common/grid/Column";
// import { GridRow } from "common/grid/GridRow";
// import { ViewColumn } from 'app/estimating/spreadsheet/view/ViewInfo'

// /**
//  * Provides a base class for a component that can place a panel capable of hosting
//  * visual elements within the columns area of a FlexGrid.
//  *
//  * This component should be placed as a child of a FlexGridOverlayComponent.
//  */
// export abstract class FlexGridColumnPanelComponent extends FlexGridOverlayVisualChildComponent {

//     static readonly columnIdPrefix = "flexgridcolumnpanel";
    
//     protected currentColumn: Column | null;
//     protected insertRight = false;

//     constructor(
//         hostElement: ElementRef,
//         htmlRenderer: Renderer2) {
//         super(hostElement, htmlRenderer, false);

//         // Panel should accept pointer events.
//         this._htmlRenderer.setStyle(hostElement.nativeElement, "pointer-events", "auto");
//     }

//     /**
//      * Gets the name of the panel.  This is used when generating the columnName value.
//      */
//     protected abstract get name(): string;

//     /**
//      * Gets the width that the panel should occupy on the grid.
//      */
//     protected abstract get panelWidth(): number;

//     /**
//      * Gets the name that will be used to identify the column where the panel
//      * is drawn within the grid.
//      */
//     get columnName(): string {
//         return `${FlexGridColumnPanelComponent.columnIdPrefix}_${this.name}`;
//     }

//     /**
//      * Shows the column panel to the left of the specified column.
//      * @param columnField {string} - The name of the column to place to the left of.
//      */
//     showToLeftByName(columnName: string): void {
//         var columnIndex = this.flexGrid.columns.indexOf(columnName);
//         return this.showToLeftByIndex(columnIndex);
//     }

//     /**
//      * Shows the column panel to the left of the specified column.
//      * @param columnIndex {number} - The index of the column to place to the left of.
//      */
//     showToLeftByIndex(columnIndex: number): void {
//         this.insertRight = false;
//         return this.createColumnPanel(columnIndex);
//     }

//     /**
//      * Shows the column panel to the rogjt of the specified column.
//      * @param columnField {string} - The name of the column to place to the right of.
//      */
//     showToRightByName(columnName: string): void {
//         var columnIndex = this.flexGrid.columns.indexOf(columnName);
//         return this.showToRightByIndex(columnIndex);
//     }

//     /**
//      * Shows the column panel to the right of the specified column.
//      * @param columnIndex {number} - The index of the column to place to the right of.
//      */
//     showToRightByIndex(columnIndex: number): void {
//         if (columnIndex === this.flexGrid.columns.length - 1) {
//             // TODO: Scroll right when inserting right to last column
//             // Somehow this doesn't work
//             // this.flexGrid.scrollIntoView(1, columnIndex);
//         }
//         this.insertRight = true;
//         return this.createColumnPanel(columnIndex + 1);
//     }

//     /**
//      * Closes the column panel.
//      */
//     close(): void {
//         this.overlayElement.hide();
//         if (this.currentColumn != null) {
//             this.gridColumns.remove(this.currentColumn);
//             this.currentColumn = null;
//         }
//     }

//     /**
//      * Creates the column panel and places it within the grid overlay.
//      * @param columnIndex {number} - The index of the column to place the panel at.
//      */
//     protected createColumnPanel(columnIndex: number) {

//         // If there is an existing panel open and it is before the new insert location
//         // we need to change the new insert location to account for when we close the 
//         // existing panel.
//         if (this.currentColumn != null && this.currentColumn.index < columnIndex)
//             columnIndex--;

//         // Make sure the panel is hidden and that any existing panel column is hidden.
//         this.close();
        
//         // Create our placeholder column.  The panel visual will be placed over this.
//         const column = new Column();
//         // name is lost somewhere in gridWrapper, so use binding for now
//         column.name = column.binding = this.columnName;
//         column.width =
//             column.minWidth =
//             column.maxWidth =
//                 this.panelWidth;
//         column.allowDragging =
//             column.allowMerging =
//             column.allowResizing =
//             column.allowSorting = false;
//         column.isReadOnly = true;

//         // Have to set private index since column isn't added to the grid
//         column._idx = columnIndex;

//         this.currentColumn = column;

//         // Insert the column into the grid.
//         // NOTE:  The FlexGrid remembers this direct insert even if the angular bound 
//         // column collection changes.  It appears to keep the correct index location as well.
//         //this.flexGrid.columns.insert(columnIndex, column);
//         // Use gridWrapper instead; see InsertColumnMenuComponent for details
//         this.gridColumns.splice(columnIndex, 0, column);

//         // Now show the panel over the new column.
//         this.preShow();
//         this.overlayElement.show();
//     }

//     /**
//      * Gets the location where this components visual should be placed within the grid overlay.
//      * @param locationFinder {GridLocationFinder} - An object that can be used to find a location within the grid overlay.
//      */
//     protected getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {

//         const columnIndex = locationFinder.getColumnIndex(
//             GridPanelType.ColumnHeader,
//             (column: GridColumn) => column.binding == this.columnName);
//         // If we couldn't find the column, this panel shouldn't be displayed.  Just return null.
//         if (columnIndex == null)
//             return null;

//         const columnHeaderBounds = locationFinder.getCellBounds(GridPanelType.ColumnHeader, 0, columnIndex);
//         if (columnHeaderBounds == null)
//             return null;

//         const gridBounds = locationFinder.getGridBounds();
//         if (gridBounds == null)
//             return null;

//         const columnHeaderPanelBounds = locationFinder.getPanelBounds(GridPanelType.ColumnHeader);
//         if (columnHeaderPanelBounds == null)
//             return null;

//         // Use the placeholder column for the left position.
//         const left = columnHeaderBounds.topLeft.x;
//         // Menu always goes to the top of the grid.
//         const top = 0;
//         // Use the placeholder column for the right position, too.
//         const right = columnHeaderBounds.bottomRight.x;
//         // Draw to the bottom of the grid.  We use the clientHeight value of the root element
//         // so that we include the scroll bar height.
//         const bottom = $(this.flexGrid.hostElement).find("div[wj-part='root']")[0].clientHeight;

//         const bounds = new OverlayBounds(left, top, right, bottom);
//         // Set the visible area for the panel.  This is the top-left of the
//         // column header to the bottom right of the grid.
//         bounds.applyVisibleArea(new OverlayBounds(
//             columnHeaderPanelBounds.topLeft.x,
//             columnHeaderPanelBounds.topLeft.y,
//             gridBounds.bottomRight.x,
//             gridBounds.bottomRight.y));

//         return bounds;
//     }

//     /**
//      * Give children a chance to reset state before showing
//      */
//     protected abstract preShow(): void;

//     // SpreadsheetComponent will set it; required or InsertColumnMenuComponent won't pop up
//     spreadsheetComponent: SpreadsheetComponent;

//     get gridColumns(): Column[] {
//         let columns: Column[] | null = this.spreadsheetComponent ? this.spreadsheetComponent.wijmoColumns : null;
//         return columns == null ? [] : columns;
//     }

// }
