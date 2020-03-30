// Commented out all the lines for code coverage

// import { Component, ElementRef, Input, ViewChild } from "@angular/core";
// import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs, Row } from "@grapecity/wijmo.grid";
// import { Menu } from "@grapecity/wijmo.input";

// import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
// import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
// import { ViewState } from "./view/ViewState";
// import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";
// import { EstimateItem } from "./estimate.component";
// import { ContextMenuCommand, TwineContextMenu } from "./view/TwineContextMenu";

// // = Old TWINE's SpreadsheetComponent
// // TODO: Happy copying + UT
// @Component({
//   selector: "twine-spreadsheet",
//   templateUrl: "./spreadsheet.component.html",
//   styleUrls: [
//     "./spreadsheet.component.css"
//   ]
// })
// export class SpreadsheetComponent {
//   // public for test
//   @ViewChild("flex", { static: false }) flexGrid: FlexGrid;
//   // This is the host within the template.
//   @ViewChild("root", { static: false }) ssRoot: ElementRef;

//   private _gridWrapper: FlexGridUpdatableWrapper;
//   private menu: TwineContextMenu;
//   //public commandExecuter: SpreadsheetCommandExecuter;

//   columns: any[] = [];
//   @Input() set data(value: EstimateItem[]) {
//     if (value && this.flexGrid) {
//       // From FlexGridUpdatableWrapper
//       this.flexGrid.rows.beginUpdate();
//       this.flexGrid.rows.clear();

//       value.forEach(val => {
//         const row = new Row();
//         row.dataItem = val;
//         this.flexGrid.rows.push(row);
//       });
//       this.flexGrid.rows.endUpdate();

//       this.flexGrid.columnFooters.rows.beginUpdate();
//       this.flexGrid.columnFooters.rows.clear();

//       // This doesn't work since it's not the same type of EI
//       // For possible solution, see https://www.grapecity.com/forums/wijmo/grid-footer-for-the-total-
//       // TODO: LOC
//       //const item = {description: "Total", estimateTotal: 0};
//       const item = {ItemDescription: "Total", TakeoffQuantity: 1} as EstimateItem;
//       const row = new Row(item);
//       this.flexGrid.columnFooters.rows.push(row);
//       //Hm, doesn't work; see how to use another grid/control to do it
//       //this.flexGrid.columnFooters.setCellData(0, 'TakeoffQuantity', 'Estimate Total');

//       this.flexGrid.columnFooters.rows.endUpdate();
//     }
//   }

//   constructor(private _viewState: ViewState,
//     private _commandRouter: CommandRouter,
//     private _commandInfo: CommandInfo) {

//     this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
//     // TODO: Call this or equivalent to set menu labels
//     //this._commandInfo.createEntries();
//   }

//   ngAfterViewInit(): void {
//     /*if (this.insertColumnMenu == null)
//         throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
//     this.insertColumnMenu.spreadsheetComponent = this;*/
//     this.menu.createItems();

//     // TODO: Remove when done
//     // Add row w/o using dialog
//     if (!this.data || this.data.length == 0) {
//       this.data = [{ItemDescription: "Item 1", TakeoffQuantity: 1, Unit: "sqft", LaborHours: 5.95, MaterialPrice: 1.45} as EstimateItem];
//     }
//   }

//   get menuItems(): Array<ContextMenuCommand> {
//     return this.menu.items;
//   }

//   initialize(flexGrid: FlexGrid) {
//     flexGrid.columnFooters.rows.defaultSize = 30;

//     // TODO: this should probably be in the FlexGridUpdatableWrapper
//     /*flexGrid.resizedColumn.addHandler(
//         (grid: FlexGrid, args: CellRangeEventArgs) => {
//             let columns = args.panel.columns;
//             this.viewState.columnsResized(columns)
//         });*/

//     this._gridWrapper = new FlexGridUpdatableWrapper(
//         flexGrid
//         /*, this._selectionManager,
//         this._multiUserManager*/
//         );

//     this._viewState.initialize(this._gridWrapper);

//     this.columns = [
//       {
//         header: "Item Description", binding: "ItemDescription", hovering: false, width: "20*",
//         footer :
//         {
//           type: 'single',
//           value:
//           {
//             text: 'Total',
//             style:
//             {
//               'font-size': '18px', 'line-height': '24px'
//             }
//           }
//         }
//       },
//       {
//         header: "Takeoff Quantity", binding: "TakeoffQuantity", hovering: false, width: "10*",
//         footer: { type: 'empty'}
//       },
//       // TODO: Load/update and format values
//       {
//         header: "Unit", binding: "Unit", hovering: false, width: "10*",
//         footer: { type: "pair", label: "Estimate Total", value: {text: "$0", style: {color: '#5E9331'}}}
//       },
//       {
//         header: "Labor Hours", binding: "LaborHours", hovering: false, width: "15*",
//         footer: { type: "pair", label: "Unit Cost", value: {text: "$0/sqft"}}
//       },
//       {
//         header: "Labor Total", binding: "LaborTotal", hovering: false, width: "15*",
//         footer: { type: "pair", label: "Labor Hours", value: {text: "0"}}
//       },
//       {
//         header: "Material Price", binding: "MaterialPrice", hovering: false, width: "15*",
//         footer: { type: "pair", label: "Labor Total", value: {text: "$0"}}
//       },
//       {
//         header: "Material Total", binding: "MaterialTotal", hovering: false, width: "15*",
//         footer: { type: "pair", label: "Material Total", value: {text: "$0"}}
//       }
//     ];

//     // TODO: Copy more

//     /*if (this._commandRouter) {
//       this._commandRouter.addCommandExecuter(this.commandExecuter);
//     }*/

//     this.menu.setupGrid(this._gridWrapper);
//   }

//   /*columnFooterHtml(fieldName: string): string {
//     let html = "";
//     switch (fieldName) {
//       case 'ItemDescription':
//         html = "Total";
//         break;
//       case 'Unit':
//         // For some reason, [innerHtml] has no effect on class and style
//         html = `<div class="grid-footer-label">Estimate Total</div><div class="grid-footer-value" style="color: #5E9331">$0</div>`;
//         break;
//         case 'LaborHours':
//           html = `<div class='grid-footer-label'>Unit Cost</div><div class='grid-footer-value'>$0/sqft</div>`;
//           break;
//     }
//     return html;
//   }*/

//   // the "binding" is not required to be a simple property name.  We are not using the grid's native access of record values,
//   // we are using angular.  So from that perspective, the binding couild be anything, actually.  "1", "2", "3", "4" if you wanted.
//   // It is up to the ViewRec to resolve it to actual data in getFieldValue().  Not our business how it does that.
//   // For EstimatingEntities, getFieldValue expects dotted propety notation.
//   bindingResolver(item: any, binding: string) {
//     let fieldName = binding;

//     if (item == null)// || item.getFieldValue == null
//         return undefined;

//     let value = item[fieldName]
//     //item.getFieldValue(fieldName)
//     ;
//     return value;
//   }

//   onMouseEnterColumnHeader(fieldName: string) {
//     const col = this.columns.mustFind(c => c.binding === fieldName);
//     col.hovering = true;
//   }

//   onMouseLeaveColumnHeader(fieldName: string) {
//     const col = this.columns.mustFind(c => c.binding === fieldName);
//     col.hovering = false;
//   }

//   isHovering(fieldName: string): boolean {
//     const col = this.columns.mustFind(c => c.binding === fieldName);
//     return col.hovering;
//   }

//   // Context menu
//   menuInit(sender: Menu) {
//     this.menu.initialize(sender);
//   }

//   menuItemClicked(sender: Menu) {
//     console.log("menuItemClicked", sender.selectedItem.name)
//     this.menu.itemClicked(sender);
//   }

//   onMoreClicked(event: MouseEvent) {
//     this.flexGrid.hostElement.dispatchEvent(new MouseEvent("contextmenu", {
//       bubbles: true,
//       cancelable: false,
//       view: window,
//       button: 2,
//       buttons: 0,
//       clientX: event.x,
//       clientY: event.y
//     }));
//   }
// }
