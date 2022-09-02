// import { AfterViewInit, Component, ElementRef, Input, Renderer2, forwardRef } from '@angular/core'

// import { GridOverlayChildComponent } from 'common/grid/overlay/GridOverlayComponent'
// import { GridOverlayElementLocationProvider, GridLocationFinder, GridPanelType, OverlayBounds } from 'common/grid/overlay/GridOverlayUtilities'
// import { FlexGridOverlayVisualChildComponent } from './FlexGridOverlayChildComponent'
// import { FlexGridCellRangeLocationProvider } from '../FlexGridCellRangeLocationProvider'
// import { SelectionCellRange } from 'common/grid/selection/SelectionCellRange'

// /**
//  * This class draws the content over the cell range that is bound to the range input.
//  */
// @Component({
//     selector: "flexgrid-overlay-cellrange-renderer",
//     template: `<ng-content></ng-content>`,
//     providers: [
//         { provide: GridOverlayChildComponent, useExisting: forwardRef(() => FlexGridCellRangeRendererComponent) }
//     ]
// })
// export class FlexGridCellRangeRendererComponent extends FlexGridOverlayVisualChildComponent implements AfterViewInit {

//     /**
//      * Sets the range to which this component will render.
//      */ 
//     @Input("range") _range: SelectionCellRange;

//     /**
//      * Sets the type of panel the range belongs to.  Defaults to GridPanelType.Cells.
//      */
//     @Input("panelType") _panelType: GridPanelType = GridPanelType.Cells;

//     /**
//      * Sets the amount of border the input cell should add.  Defaults to 1.
//      */
//     @Input("borderWidth") _borderWidth: number = 1;

//     private _cellRangeLocationProvider: GridOverlayElementLocationProvider;

//     constructor(        
//         hostElement: ElementRef,
//         htmlRenderer: Renderer2) {
//         super(hostElement, htmlRenderer);
//     }   

//     ngAfterViewInit() {
//         if (this._range == null)
//             throw new Error("The 'range' input must be set.");

//         this._cellRangeLocationProvider =
//             new FlexGridCellRangeLocationProvider(this.flexGrid, this._range, this._panelType);
//     } 

//     protected getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {
//         return this._cellRangeLocationProvider.getElementLocation(locationFinder);
//     }
// }