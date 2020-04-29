// import { AfterViewInit, Component, ViewContainerRef, ElementRef, Input, Renderer2, TemplateRef, ContentChild, forwardRef } from '@angular/core'

// import { GridOverlayChildComponent } from 'common/grid/overlay/GridOverlayComponent'
// import { GridOverlayElement } from 'common/grid/overlay/GridOverlayElement'
// import { GridPanelType } from 'common/grid/overlay/GridOverlayUtilities'
// import { FlexGridOverlayChildComponent } from 'common/wijmo/flexgrid/overlay/children/FlexGridOverlayChildComponent'
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'
// import { SelectionChangedEventArgs, SelectionChangeType } from 'common/grid/selection/GridSelectionManager'
// import { FlexGridSelectionManager} from 'common/wijmo/flexgrid/selection/FlexGridSelectionManager'
// import { FlexGridCellRangeLocationProvider } from 'common/wijmo/flexgrid/overlay/FlexGridCellRangeLocationProvider'

// /**
//  * This class draws the cell selection boundaries specified by the cell ranges of a FlexGridSelectionManager.
//  */
// @Component({
//     selector: "flexgrid-overlay-selection-renderer",
//     template: ``,
//     providers: [
//         { provide: GridOverlayChildComponent, useExisting: forwardRef(() => FlexGridSelectionRendererComponent) }
//     ]
// })
// export class FlexGridSelectionRendererComponent extends FlexGridOverlayChildComponent implements AfterViewInit {

//     /**
//      * Sets the FlexGridSelectionManager to get selection information from.
//      */
//     @Input("selectionManager") _selectionManager: FlexGridSelectionManager;

//     /**
//      * Sets the amount of padding to change the selection area by.
//      * This can compensate for border width.  Defaults to 0.
//      */
//     @Input("padding") _padding: number = 0;

//     @ContentChild("cell", { read: TemplateRef }) _cellSelectionTemplate: TemplateRef<any>;
//     //@ContentChild("header", { read: TemplateRef }) _headerSelectionTemplate: TemplateRef<any>;


//     private _selectionElements: Array<GridOverlayElement>;
    
//     constructor(     
//         private _viewContainer: ViewContainerRef,   
//         private _hostElement: ElementRef,
//         private _htmlRenderer: Renderer2) {
//         super();
//     }

//     ngAfterViewInit() {

//         if (this._cellSelectionTemplate == null)
//             throw new Error(`${this.constructor.name} must contain a child template with Id "cell".`);

//         this._selectionElements = new Array<GridOverlayElement>();
//         this._selectionManager.selectionChanged$.subscribe(args => this.handleSelectionChange(args));
//     }

//     private handleSelectionChange(args: SelectionChangedEventArgs) {

//         switch (args.changeType) {
//             case SelectionChangeType.clear:
//                 this.clear(); return;
//             case SelectionChangeType.add:
//                 if (args.range != null)
//                     this.add(args.range);
//                 return;
//             case SelectionChangeType.modify:
//                 if (args.range != null)
//                     this.modify(args.range);
//                 return;
//         }
//     }

//     /**
//     * Adds the range to the selections.
//     * @param {SelectionCellRange} range - The range to add.
//     */
//     private add(range: SelectionCellRange) {

//         const element = this.overlay.addTemplate(this._cellSelectionTemplate);
//         element.setLocation(new FlexGridCellRangeLocationProvider(this.flexGrid, range, GridPanelType.Cells));
//         element.setZIndex(this._zIndex);
//         this._selectionElements.push(element);

//         // We don't show the selection if there is only one selection and it is a single cell.
//         if (this._selectionElements.length == 1 && range.isSingleCell)
//             return;

//         // Show the new selection.
//         element.show();
//     }

//     /**
//      * Replaces the last selected range with the provided range.
//      * @param range {SelectionCellRange} - The range to replace the last selected with.
//      */
//     private modify(range: SelectionCellRange) {

//         // Find the last selection in our list.
//         const element = this._selectionElements.last();
//         if (element == null) {
//             // There are no elements to replace, so just add.
//             this.add(range);
//             return;
//         }

//         // We found the last element, now we just need to adjust its selection range.
//         element.setLocation(new FlexGridCellRangeLocationProvider(this.flexGrid, range));
//         element.show();
//     }

//     /**
//     * Clears the current selections.
//     */
//     private clear() {
        
//         if (this._selectionElements.length == 0)
//             return;

//         // Remove each element from the overlay.
//         this._selectionElements.forEach(element => element.remove());
//         // Clear the selections.
//         this._selectionElements.clear();
//     }
// }