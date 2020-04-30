// import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, Renderer2, forwardRef} from '@angular/core'

// import { CellEditEndingEventArgs, CellRange, FlexGrid } from '@grapecity/wijmo.grid'
// import { GridOverlayComponent, GridOverlayChildComponent } from "common/grid/overlay/GridOverlayComponent"
// import { OverlayBounds, GridPanelType, GridLocationFinder } from "common/grid/overlay/GridOverlayUtilities"
// import { FlexGridOverlayVisualChildComponent } from "common/wijmo/flexgrid/overlay/children/FlexGridOverlayChildComponent"

// /**
//  * Arguments related to the beginning of a cell edit.
//  */
// export interface CellEditBeginningArgs {
//     range: CellRange;
//     cancel: boolean;
// }

// /**
//  * Arguments related to the ending of a cell edit.
//  */
// export interface CellEditEndedArgs {
//     range: CellRange;
//     value: string;
// }

// /**
//  * Provides simple text input using an overlay to draw a text input box, with border,
//  * over the cell being edited.  
//  *
//  * This input method supports much faster input than the default Wijmo editor.
//  * The default edit currently causes the entire grid to be redrawn when editing
//  * is complete which makes input slow.  The default editor can also miss some key 
//  * strokes when editing which was unacceptable when requiring support for very
//  * fast input.
//  *
//  * This is used purely for speed in the Estimating spreadsheet.  If Wijmo improves
//  * in the future it may not be needed.
//  */
// @Component({
//     selector: "flexgrid-overlay-input",
//     // NOTE: (ED - 110217) This just handles a simple text input, but I think this
//     // component could be modified to host content (using ng-content) which could
//     // allow a user to provide several different options for editors depending on 
//     // the column content.  I don't have time to do that right now.
//     template: `<input #input type="text" class="flexgrid-cell-input" />`,
//     providers: [{ provide: GridOverlayChildComponent, useExisting: forwardRef(() => FlexGridInputComponent) }]
// })
// export class FlexGridInputComponent extends FlexGridOverlayVisualChildComponent {

//     @Output() onBeginEdit = new EventEmitter<CellEditBeginningArgs>();
//     @Output() onEndEdit = new EventEmitter<CellEditEndedArgs>();

//     @ViewChild("input") _inputElement: ElementRef;
//     protected get inputElement(): HTMLInputElement {
//         return this._inputElement.nativeElement;
//     }

//     private _borderWidth: number = 0;
//     /**
//      * Sets the amount of border the input cell should add.  Defaults to 1.
//      */
//     @Input("borderWidth")
//     set borderWidth(value: number) {
//         this._borderWidth = value;
//     }

//     private _range: CellRange;
//     private _isQuickEdit: boolean;

//     constructor(
//         hostElement: ElementRef,
//         htmlRenderer: Renderer2) {
//         super(hostElement, htmlRenderer, false)

//         hostElement.nativeElement.style.pointerEvents = "auto";
//     }

//     initialize(overlay: GridOverlayComponent) {

//         super.initialize(overlay);

//         this.flexGrid.beginningEdit.addHandler((sender: FlexGrid, e: CellEditEndingEventArgs) => this.beginEdit(e));


//         // NOTE: (ED - 110417) I found a bug with this where if you scroll the input element off the screen
//         // causing the GridOverlayElement to hide (location == null) will cause this event to occur and
//         // the input is closed.  Might need to figure out a way to keep the input open even when it
//         // goes offscreen if the input should stay open.  I think in google sheets, the box just stays where 
//         // it is opened on the screen and labels the cell.
//         this.inputElement.addEventListener("blur", (e: FocusEvent) => this.editComplete(e));
//         this.inputElement.addEventListener("keydown", (e: KeyboardEvent) => this.keyDown(e));
//     }

//     private beginEdit(e: CellEditEndingEventArgs): void {

//         // We handle the input from here. Cancel the edit for the FlexGrid.
//         e.cancel = true;

//         this._range = new CellRange(e.row, e.col);

//         const args: CellEditBeginningArgs = {
//             range: this._range,
//             cancel: false
//         }
//         this.onBeginEdit.next(args);
//         // If a listener cancelled the edit, don't continue.
//         if (args.cancel)
//             return;
        
//         let value: string;
//         if (e.data instanceof KeyboardEvent && e.data.key != "F2" && e.data.key != "Enter") {
//             // If the edit began from the keyboard (except F2 or Enter which start standard edit mode),
//             // then we are entering quick edit.
//             this._isQuickEdit = true;
//             value = ""
//         } else {
//             // Enter standard edit mode.
//             this._isQuickEdit = false;
//             value = this.getCellData();
//         }

//         this.inputElement.value = value;
//         this.overlayElement.show();

//         // Select and force scroll into view.  
//         // This just makes sure the cell is fully on the screen.
//         this.flexGrid.select(this._range, true);

//         this.inputElement.focus();
//     }

//     private editComplete(e: FocusEvent): void {

//         this.onEndEdit.next({ range: this._range, value: this.inputElement.value });
//         this.close();
//     }

//     protected getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {
//         // This is very simple...  We just place it over a cell, which we can get the bounds for easily.
//         const bounds = locationFinder.getCellBounds(GridPanelType.Cells, this._range.row, this._range.col);

//         // If the bounds are null or if there is no extra border width to add, just return.
//         if (bounds == null || this._borderWidth < 1)
//             return bounds;
        
//         const borderAdjustedBounds = new OverlayBounds(
//             bounds.topLeft.x - this._borderWidth,
//             bounds.topLeft.y - this._borderWidth,
//             bounds.bottomRight.x + this._borderWidth,
//             bounds.bottomRight.y + this._borderWidth)
//         // Since we changed the bounds, we need to adjust the visible value.
//         const panelBounds = locationFinder.getPanelBounds(GridPanelType.Cells);
//         if(panelBounds != null)
//             borderAdjustedBounds.applyVisibleArea(panelBounds);

//         return borderAdjustedBounds;
//     }

//     private close(): void {
//         this._isQuickEdit = true;
//         this.overlayElement.hide();
//     }

//     private keyDown(e: KeyboardEvent): void {
//         if (this.isEditCompletionKey(e)) {

//             let col = this._range.col;
//             let row = this._range.row;

//             switch (e.code) {
//                 case "ArrowDown":
//                     row += 1; break;
//                 case "ArrowUp":
//                     row -= 1; break;
//                 case "ArrowLeft":
//                     col -= 1; break;
//                 case "ArrowRight":
//                     col += 1; break;
//                 case "Enter":
//                     row += e.shiftKey ? -1 : 1; break;
//                 case "Tab":
//                     col += e.shiftKey ? -1 : 1; break;
//                 case "Escape":
//                     this.close();
//                     return;
//             }

//             this.inputElement.blur();
//             const range = new CellRange(row, col);
//             if (this.flexGrid.isRangeValid(range)) {
//                 // SThe range is value, so select the next appropriate cell.
//                 this.flexGrid.select(range, false);
//             }
//             // Hide the input component.
//             this.overlayElement.hide();
//             // Focus on the grid so that the next key strokes are received by the grid.
//             this.flexGrid.focus();
//         }
//     }

//     private isEditCompletionKey(e: KeyboardEvent): boolean {

//         return (this._isQuickEdit
//             && (e.code === "ArrowDown"
//                 || e.code === "ArrowLeft"
//                 || e.code === "ArrowRight"
//                 || e.code === "ArrowUp"))
//             || e.code === "Enter"
//             || e.code === "Tab"
//             || e.code === "Escape";
//     }

//     // ED (072617) - I think this can handle the majority of cases so I'm not going to make it
//     // more complicated.  If a case arises that this doesn't work for, we may need to provide 
//     // a way for the creator of this manager to specify a function that can extract the value.
//     private getCellData(): string {
//         const row = this._range.row;
//         const col = this._range.col;

//         const item = this.flexGrid.rows[row].dataItem;
//         const field = this.flexGrid.columns[col].binding;

//         return item[field];
//     }
// }