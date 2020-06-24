// import {
//     Component, Input, ComponentFactoryResolver, ElementRef,
//     AfterViewInit, Renderer2
// } from "@angular/core"

// import { EventArgs } from "@grapecity/wijmo"
// import { Point } from "common/drawing/Point"
// import { FlexGrid, GridPanel, Column, Row, GroupRow } from "@grapecity/wijmo.grid"
// import { GridOverlayComponent } from "common/grid/overlay/GridOverlayComponent"
// import { OverlayBounds, GridPanelType } from "common/grid/overlay/GridOverlayUtilities"
// import { WindowProvider } from "common/utilities/WindowProvider"
// import { GridColumn } from "common/grid/Column";
// import { GridRow } from "common/grid/GridRow";

// class FlexGridColumnWrapper implements GridColumn {
//     raw: Column;
//     get name() { return this.raw.name; }
//     get binding() { return this.raw.binding; }
//     get index() { return this.raw.index; }
//     get isFrozen() { return this.raw.index < this.raw.grid.frozenColumns; }
// }

// class FlexGridRowWrapper implements GridRow {
//     raw: Row;
//     get index(): number { return this.raw.index; }
//     get isFrozen(): boolean { return this.raw.index < this.raw.grid.frozenRows; }
//     get dataItem(): any { return this.raw.dataItem; }
//     get parentRow(): GridRow | undefined { return undefined; }
//     get isGroupRow(): boolean { return this.raw instanceof GroupRow; }
// }

// /**
//  * An implmentation of GridOverlay that uses a Wijmo FlexGrid as the grid.
//  */
// @Component({
//     selector: "flexgrid-overlay",
//     template:   `
//                 <ng-content></ng-content>
//                 <ng-template #elementContainer></ng-template>
//                 `})
// export class FlexGridOverlayComponent extends GridOverlayComponent implements AfterViewInit {

//     @Input("flexGrid") _flexGrid: FlexGrid;
//     get flexGrid(): FlexGrid { return this._flexGrid; }
    
//     constructor(
//         _hostElement: ElementRef,
//         _htmlRenderer: Renderer2,
//         _componentFactoryResolver: ComponentFactoryResolver,
//         private _windowProvider: WindowProvider) {
//         super(_htmlRenderer, _hostElement, _componentFactoryResolver)
//     }

//     ngAfterViewInit() {
//         if (this.flexGrid == null)
//             throw "The input property 'flexGrid' must be set on the flexgrid-overlay element.";

//         this.initialize();
//     }

//     /**
//      * Initializes the overlay instance.
//      */
//     private initialize() {

//         // This is for debugging.
//         //this.toggleOverlayDebug(true);

//         // Move the overlay into the FlexGrid.
//         this._htmlRenderer.setStyle(this._hostElement.nativeElement, "position", "absolute");
//         const location = this.flexGrid.hostElement.getBoundingClientRect();        

//         // These event handlers allow use to repositon the overlay
//         // and redraw the elements when appropriate.
//         this.flexGrid.updatedLayout.addHandler(
//             (s: FlexGrid, e: EventArgs) => {
//                 this.updateOverlayLocation();
//                 this.updateElements();
//             });
//         this.flexGrid.updatedView.addHandler(
//             (s: FlexGrid, e: EventArgs) => {
//                 this.updateElements()
//             });

//         // Update the overlay location and size.
//         this.updateOverlayLocation();      
//     }

//     /**
//      * Places the overlay in the correct position over the grid.
//      */
//     private updateOverlayLocation() {

//         const element = <HTMLElement>this._hostElement.nativeElement;
//         const targetElement = this.flexGrid.hostElement;

//         let horizontalScrollBarPadding = 0;
//         if (targetElement.scrollWidth > targetElement.clientWidth)
//             horizontalScrollBarPadding = this._windowProvider.getBrowserHorizonalScrollBarHeight();

//         let verticalScrollBarPadding = 0;
//         if (targetElement.scrollHeight > targetElement.clientHeight)
//             verticalScrollBarPadding = this._windowProvider.getBrowserVerticalScrollBarWidth(); 

//         var height = targetElement.clientHeight - horizontalScrollBarPadding; 
//         var width = targetElement.clientWidth - verticalScrollBarPadding;

//         // We put the overlay over its parent;
//         this._htmlRenderer.setStyle(element, "left", targetElement.clientLeft + "px");
//         this._htmlRenderer.setStyle(element, "top", targetElement.clientTop + "px");
//         this._htmlRenderer.setStyle(element, "height", height + "px");
//         this._htmlRenderer.setStyle(element, "width", width + "px");
//     }

//     /**
//      * Updates each of the elements that have been placed on the overlay.
//      */
//     private updateElements() {
//         this._childElementComponents.forEach(c => c.instance.update());
//     }

//     // See GridLocationFinder definition.    
//     protected getColumn(panelType: GridPanelType, columnFinder: { (column: any): boolean }): GridColumn | null {
//         const gridPanel = this.getPanel(panelType);
//         const wrapper = new FlexGridColumnWrapper();
//         for (let i = 0; i < gridPanel.columns.length; i++) {
//             wrapper.raw = gridPanel.columns[i];
//             if (columnFinder(wrapper))
//                 return wrapper;
//         }

//         return null;
//     }

//     // See GridLocationFinder definition. 
//     protected getRow(panelType: GridPanelType, rowFinder: { (row: any): boolean }): GridRow | null {
//         const gridPanel = this.getPanel(panelType);
//         const wrapper = new FlexGridRowWrapper();
//         for (let i = 0; i < gridPanel.rows.length; i++) {
//             wrapper.raw = gridPanel.rows[i];
//             if (rowFinder(wrapper))
//                 return wrapper;
//         }

//         return null;
//     }

//     // See GridLocationFinder definition.    
//     protected getColumnIndex(panelType: GridPanelType, columnFinder: { (column: any): boolean }): number | null {
//         const column = this.getColumn(panelType, columnFinder);
//         if (column != null)
//             return column.index;

//         return null;
//     }

//     // See GridLocationFinder definition. 
//     protected getRowIndex(panelType: GridPanelType, rowFinder: { (row: any): boolean }): number | null {
//         const row = this.getRow(panelType, rowFinder);
//         if (row != null)
//             return row.index;

//         return null;     
//     }

//     // See GridLocationFinder definition. 
//     protected getCellBounds(panelType: GridPanelType, row: number, column: number): OverlayBounds | null {

//         const panel = this.getPanel(panelType);
//         const element = panel.getCellElement(row, column);  
//         if (element == null)
//             return null;

//         const panelOffset = this.getPanelOffset(panelType, panel);
//         // TODO: Do we need to pass in padding here?
//         const scrollOffset = this.getPanelScrollOffset(panelType, panel);         

//         const left = element.offsetLeft + panelOffset.x - scrollOffset.x - this._cellPadding;
//         const top = element.offsetTop + panelOffset.y - scrollOffset.y - this._cellPadding;
//         const right = left + element.clientWidth + (2 * this._cellPadding);
//         const bottom = top + element.clientHeight + (2 * this._cellPadding);

//         const panelBounds = this.getPanelBounds(panelType);
//         const bounds = new OverlayBounds(left, top, right, bottom);
//         // It is possible that the cell element is outside of the area that is
//         // defined by the grid panel bounds.  Here we figure out the visible area 
//         // for the cell bounds.  The interested party can use these values to 
//         // clip the visual.
//         bounds.applyVisibleArea(panelBounds);
        
//         return bounds;    
//     }

//     // See GridLocationFinder definition. 
//     protected getGridBounds(): OverlayBounds {

//         const element = <HTMLElement>this._hostElement.nativeElement;
//         const height = element.clientHeight;
//         const width = element.clientWidth;

//         return new OverlayBounds(
//             0 - this._gridPadding,
//             0 - this._gridPadding,
//             width + (2 * this._gridPadding),
//             height + (2 * this._gridPadding));
//     }

//     protected getPanelBounds(panelType: GridPanelType): OverlayBounds {

//         const panel = this.getPanel(panelType);

//         const panelOffset = this.getPanelOffset(panelType, panel);
//         // Don't have to apply padding to left and top because the getPanelOffset method does that.
//         const left = panelOffset.x;
//         const top = panelOffset.y;
//         const right = left + panel.hostElement.clientWidth + (2 * this._panelPadding);
//         const bottom = top + panel.hostElement.clientHeight + (2 * this._panelPadding);

//         return new OverlayBounds(left, top, right, bottom);
//     }

//     /**
//      * Gets the amount that the panel is offset to the relative to the overall grid.
//      * @param panel {GridPanel} - The panel to get the offset for.
//      */
//     private getPanelOffset(panelType: GridPanelType, panel: GridPanel): Point {

//         if(panel == null)
//             panel = this.getPanel(panelType);

//         switch (panelType) {
//             case GridPanelType.ColumnHeader:
//             case GridPanelType.ColumnFooter:
//                 // For column header/footer, we use the host's parent element to get the correct values.
//                 const parent = panel.hostElement.parentElement;
//                 if (parent == null)
//                     return new Point(0, 0);

//                 return new Point(
//                     parent.offsetLeft - this._panelPadding,
//                     parent.offsetTop - this._panelPadding);
//             case GridPanelType.Cells:
//                 // For the cells grid, we use the host element's offset.
//                 return new Point(
//                     panel.hostElement.offsetLeft - this._panelPadding,
//                     panel.hostElement.offsetTop - this._panelPadding);
//             default:
//                 // Need to figure out the correct values for the other panels.
//                 throw new Error(`getPanelOffset not yet implemented for ${panelType}.`);
//         }
//      // + gridPanel.hostElement.offsetLeft
//     }

//     /**
//      * Gets the amount that the panel is scrolled.
//      * @param panel {GridPanel} - The panel to get the scrolled offset for.
//      */
//     private getPanelScrollOffset(panelType: GridPanelType, panel: GridPanel): Point {

//         if (panel == null)
//             panel = this.getPanel(panelType);

//         switch (panelType) {
//             case GridPanelType.ColumnHeader:
//             case GridPanelType.ColumnFooter:
//                 // For column header, we use the host's offset to figure out scroll.
//                 return new Point(
//                     Math.abs(panel.hostElement.offsetLeft),
//                     Math.abs(panel.hostElement.offsetTop));
//             case GridPanelType.Cells:
//                 // For the cells grid, we use the host element's parent's scroll offset.
//                 const parent = panel.hostElement.parentElement;
//                 if (parent == null)
//                     return new Point(0, 0);

//                 return new Point(
//                     parent.scrollLeft,
//                     parent.scrollTop);
//             default:
//                 // Need to figure out the correct values for the other panels.
//                 throw new Error(`getPanelScrollOffset not yet implemented for ${panelType}.`);
//         }
//      // + 
//     }

//     /**
//      * Gets the amount that the panel is offset to from the top relative to the overall grid.
//      * @param panel {GridPanel} - The panel to get the offset for.
//      */
//     private getPanelTopOffset(panel: GridPanel): number {

//         const parent = panel.hostElement.parentElement;
//         if (parent != null)
//             return parent.offsetTop;

//         return 0;
//     }

//     /**
//      * Gets the FlexGrid panel represented by the provided GridPanel value.
//      * @param panel {GridPanel} - The panel to get.
//      */
//     private getPanel(panelType: GridPanelType): GridPanel {
//         switch (panelType) {
//             case GridPanelType.BottomLeft:
//                 return this.flexGrid.bottomLeftCells;
//             case GridPanelType.Cells:
//                 return this.flexGrid.cells;
//             case GridPanelType.ColumnFooter:
//                 return this.flexGrid.columnFooters;
//             case GridPanelType.ColumnHeader:
//                 return this.flexGrid.columnHeaders;
//             case GridPanelType.RowHeader:
//                 return this.flexGrid.rowHeaders;
//             case GridPanelType.TopLeft:
//                 return this.flexGrid.topLeftCells;
//         }
//     }
// }
