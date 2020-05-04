// import { Injectable } from "@angular/core";
// //import { FlexGridUpdatableWrapper } from "./FlexGridUpdatableWrapper";
// import { EstimateItemColumn, /*EstimateItem, */ /*EstimateCostType,*/ InsertEstimateItemColumn } from "../../../models/estimate-model";
// import { ContextMenuCommand, EstimateItemsCommandNames } from "./TwineContextMenu";
// import * as wijmo from '@grapecity/wijmo';
// import { Subject } from "rxjs";

// import { ViewState as ViewStatePreMep } from "../spreadsheet/view/ViewState";
// import { FieldInfo } from "../spreadsheet/field/FieldInfo";
// import { DataType } from "../spreadsheet/field/DataType";
// import { FlexGridUpdatableWrapper } from "../spreadsheet/view/FlexGridUpdatableWrapper";
// import { ViewColumnInfo } from "../spreadsheet/view/ViewInfo";

// @Injectable({ providedIn: "root" })
// export class ViewState {
//   private _gridWrapper: FlexGridUpdatableWrapper;

//   data: any[] = [];
//   estimateColumns: EstimateItemColumn[] = [];
//   //estimateviews: EstimateView[] = [];
//   //selectedEstimateView: Views;
//   currentSort: any = {};
//   columnsSourceChanged: Subject<Array<EstimateItemColumn>> = new Subject();
//   showInsertColumnModal = (): void => { };

//   public viewRecFieldInfos: FieldInfo[];
//   public viewStatePreMep: ViewStatePreMep;

  // DVR==================================================================
  //
  //  these have been moved to transition.ts 
  //


  //   private _costTypes: EstimateCostType[] = [];
  //   get costTypes(): EstimateCostType[] {
  //     return this._costTypes;
  //   }
  //   set costTypes(_costTypes: EstimateCostType[]) {
  //     if (_costTypes && _costTypes.length > 0) {
  //       this._costTypes = _costTypes.filter(ct => !ct.isDeleted);
  //       this.generateCostTypeColumns();
  //     }
  //   }

  //   private _wbsTypes: EstimateWbsType[] = [];
  //   get wbsTypes(): EstimateWbsType[] {
  //     return this._wbsTypes;
  //   }
  //   set wbsTypes(_wbsTypes: EstimateWbsType[]) {
  //     if (_wbsTypes && _wbsTypes.length > 0) {
  //       this._wbsTypes = _wbsTypes;
  //       this.generateWbsTypeColumns();
  //     }
  //   }

  //   private _wbsItems: EstimateWbsItem[] = [];
  //   get wbsItems(): EstimateWbsItem[] {
  //     return this._wbsItems
  //   }
  //   set wbsItems(_wbsItems: EstimateWbsItem[]) {
  //     if (_wbsItems && _wbsItems.length > 0) {
  //       this._wbsItems = _wbsItems;
  //     }
  //   }
  // private _estimates: EstimateItem[] = [];
  // get estimates(): EstimateItem[] {
  //   return this._estimates
  // }
  // set estimates(_estimates: EstimateItem[]) {
  //   if (_estimates && _estimates.length > 0) {
  //     this._estimates = _estimates;
  //     this.data = this.setUpGridData();
  //   }
  // }

//   insertColumns: InsertEstimateItemColumn[] = [];
//   private insertColumnIndex: number = -1;


//   initialize(grid: FlexGridUpdatableWrapper) {
//     this._gridWrapper = grid;
//   }

//   // DVR==================================================================
  //
  //  most of the functionality here has been replaced by pre-mep view stuff
  //


//   init() {
//     this._gridWrapper = undefined;
//     this.data = [];
//     //this.estimates = [];
//     this.estimateColumns = [];
//     /*
//     this.estimateviews = [
//       new EstimateView(Views.TakeOffView, 'Takeoff View'),
//       new EstimateView(Views.AllDetailsView, 'All Details View')
//     ];
//     */
//     this.currentSort = {};
//     //this._costTypes = [];
//     //this._estimates = [];
//     //this._wbsItems = [];
//     //this._wbsTypes = [];
//     this.insertColumns = [];// [...this.getEstimateColumns().map(column => new InsertEstimateItemColumn(column, true))];
//     this.insertColumnIndex = -1;
//   }

  // refreshColumns() {
  //   let columns = [...this.getEstimateColumns()];
  //   this.estimateColumns = columns;
  //   this.refreshInsertColumns();
  // }


//   private refreshInsertColumns() {
//     let insertColumns = [];

//     if (this.viewRecFieldInfos && this.viewRecFieldInfos.length > 0) {
//       this.viewRecFieldInfos.forEach(fi => {
//         let vi = new ViewColumnInfo(fi.fieldName, fi.fieldDisplayName, fi.dataType, fi.width, fi.align, fi.format);
//         let ic = new InsertEstimateItemColumn();
//         ic.loadFromPreMepColumns(vi);
//         ic.isAdded = (this.estimateColumns.findIndex(ec => ec.binding === ic.binding) > -1);
// /*
//         if (fi.iconMap &&
//           fi.iconMap.length > 0 &&
//           fi.iconMap[0].iconName &&
//           fi.iconMap[0].value) {
//           ic.category = fi.iconMap[0].iconName;
//           ic.icon = fi.iconMap[0].value.toString();
//         }
// */
//         insertColumns.push(ic);
//       })
//     }

//     this.insertColumns = insertColumns;
//   }

  // DVR==================================================================
  //
  //  most of the functionality here has been replaced by pre-mep view stuff
  //

  /*
  refreshDetailsByView(selectedView: Views = Views.TakeOffView) {
    let columns = [...this.getEstimateColumns()];
    let data = [...this.setUpGridData()];

    if (selectedView === Views.AllDetailsView) {
      columns.forEach(column => column.allowSorting = !column.disabledColumn);
    }
    else if (selectedView === Views.TakeOffView) {
      data = data.sort((a, b) => new Date(a.createdDate as Date).getTime() - new Date(b.createdDate as Date).getTime());
    }

    this.currentSort = {};
    this.data = data;
    this.estimateColumns = columns;
    this.insertColumns.forEach(column => {
      column.isAdded = (this.estimateColumns.findIndex(ec => ec.binding == column.binding) > -1);
    })
  }
  */

  // private setUpGridData() {
  //   let result = [];

  //   this.estimates.forEach(estimate => {
  //     result.push(this.setUpGridRow(estimate));
  //   });

  //   return result;
  // }

  //   private setUpGridRow(estimate: EstimateItem) {
  //     let result = {};

  //     for (let i = 1; i < this.estimateColumns.length; i++) {
  //       let column = this.estimateColumns[i];
  //       result[column.binding] = this.valueBinder(estimate, column);
  //     }

  //     result['createdDate'] = estimate.createdDate;
  //     // id is required to tell blank rows from real ones
  //     result['id'] = estimate.id;

  //     return result;
  //   }

  //   addData(estimates: EstimateItem[]) {
  //     let tempItems: EstimateItem[] = [];
  //     let tempData: any[] = [];

  //     // Backup real ones
  //     this._estimates.forEach(ei => {
  //       if (ei.id !== '') {
  //         tempItems.push(ei);
  //       }
  //     });
  //     this.data.forEach(obj => {
  //       if (obj['id'] !== '') {
  //         tempData.push(obj);
  //       }
  //     });

  //     // Add new ones (real or blank)
  //     tempItems.push(...estimates);
  //     tempData = [...tempData, ...estimates.map(estimate => this.setUpGridRow(estimate))];

  //     // Pad blanks if needed
  //     let diff = ViewState.maxBlankRows - tempItems.length;
  //     if (diff > 0) {
  //       for (let i = 0; i < diff; i++) {
  //         const ei = new EstimateItem();
  //         ei.id = '';
  //         tempItems.push(ei);
  //         tempData.push(this.setUpGridRow(ei))
  //       }
  //     }

  //     // Assign back
  //     this._estimates = tempItems;
  //     this.data = [...tempData];
  //   }

//   getEstimateColumns(): EstimateItemColumn[] {
//     let columns: EstimateItemColumn[] = [];

//     // override with existing view info stuff from preMep
//     let viewInfo = this.viewStatePreMep.getViewInfo();
//     if (viewInfo) {
//       viewInfo.columns.forEach(column => {
//         let ec = new EstimateItemColumn();
//         ec.loadFromPreMepColumns(column);
//         columns.push(ec);
//       });
//       return columns;
//     }
//   }

//   sortColumn(colIndex: number, ascending = true) {
//     let collectionView = new wijmo.CollectionView(this.data);
//     let desc = new wijmo.SortDescription(this.estimateColumns[colIndex].binding, ascending);
//     collectionView.sortDescriptions.push(desc);
//     this._gridWrapper.grid.itemsSource = collectionView;
//     this.onSortedColumn({ col: colIndex });
//   }

//   onSortedColumn(event: any) {
//     let column = this._gridWrapper.grid.columns[event.col];
//     if (column.currentSort) {
//       this.currentSort = {};
//       this.currentSort[column.binding] = (column.currentSort !== '-');
//     }
//   }

//   hideColumn(colIndex: number) {
//     this.estimateColumns[colIndex].hidden = true;
//   }

//   removeColumn(colIndex: number) {
//     let column = this.estimateColumns[colIndex];
//     let insertColumn = this.insertColumns.find(ic => ic.binding === column.binding);

//     if (insertColumn) {
//       insertColumn.isAdded = false;
//     }

//     this.estimateColumns.removeAtIndex(colIndex);
//   }

//   draggedColumn() {
//     if (this._gridWrapper &&
//       this._gridWrapper.grid &&
//       this._gridWrapper.grid.columns &&
//       this._gridWrapper.grid.columns.length > 0) {
//       let estimateItemColumns: EstimateItemColumn[] = [];
//       this._gridWrapper.grid.columns.forEach(c => {
//         let column = this.estimateColumns.find(ec => ec.binding === c.binding);
//         if (column) {
//           estimateItemColumns.push(column);
//         }
//       })
//       // In the above foreach, the column value will be empty all the time, because the binding value is null for all gridWrapper.grid.columns 
//       // which leads to the bug- Hide and remove option are not part of the context menu after rearranging the columns via drag and drop 
//       //this.estimateColumns = estimateItemColumns;
//     }
//   }

//   unhideColumn(colIndex: number, type: string = 'left') {
//     // not allowing column sorting while we work on View UI
//     //this.estimateColumns[colIndex].allowSorting = (!this.estimateColumns[colIndex].disabledColumn && this.selectedEstimateView != Views.TakeOffView);

//     let newColIndex = (type === 'right' ? (colIndex + 1) : (colIndex - 1));
//     if (newColIndex >= 0 && newColIndex < this.estimateColumns.length) {
//       this.estimateColumns[newColIndex].hidden = false;
//     }
//   }

   //columnFilter(item: ContextMenuCommand): boolean {
//     //TODO: In future we need unhide option in content menu we can uncomment this one.
//     // if (item.name === EstimateItemsCommandNames.UnhideColumnLeft || item.name === EstimateItemsCommandNames.UnhideColumnRight) {
//     //   let newColIndex: number

//     //   if (item.name === EstimateItemsCommandNames.UnhideColumnLeft) {
//     //     newColIndex = colIndex - 1;
//     //   }
//     //   else {
//     //     newColIndex = colIndex + 1;
//     //   }

//     //   return newColIndex >= 0 && newColIndex < this.estimateColumns.length && this.estimateColumns[newColIndex].hidden;
//     // }
//     // else 

//     if (item.name === EstimateItemsCommandNames.HideColumn || item.name === EstimateItemsCommandNames.RemoveColumn) {
//       return this.estimateColumns && (this.estimateColumns.filter(column => !column.hidden).length > 2);
//     }
//     // TODO: dont remove the code. will need in future. 
//     // else if (item.name === EstimateItemsCommandNames.InsertColumnLeft || item.name === EstimateItemsCommandNames.InsertColumnRight) {
//     //   return this.insertColumns && (this.insertColumns.filter(ic => !ic.isAdded).length > 0);
//     // }

   //  return true;
   //}



  //   private getColumnByWbsType(wbsType: EstimateWbsType): InsertEstimateItemColumn {
  //     let bindingPrefix: string = 'wbsType';
  //     let category: string = KnownCategory.wbsType().title;
  //     let icon: string = KnownCategory.wbsType().icon;

  //     return new InsertEstimateItemColumn({ binding: `${bindingPrefix}.title.${wbsType.id}`, bindingObject: wbsType, headerName: wbsType.name, cellTextAlign: 'left', category: category, icon: icon })
  //   }

  //   private getColumnFieldByCostCategory(costType: EstimateCostType): InsertEstimateItemColumn[] {
  //     let columns: InsertEstimateItemColumn[] = [];
  //     let bindingPrefix: string = 'costType';
  //     let suffixCategory: string = 'Fields'
  //     let bindingObject: any = costType.id;
  //     let icon: string = `ticons ticons-${costType.costTypeTemplate.iconName}`;
  //     let category: string = `${costType.name} ${suffixCategory}`

  //     if (costType.costTypeTemplate) {
  //       switch (costType.costTypeTemplate.id) {
  //         case "1":
  //           columns = [
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.conversion.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameConversion}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unit.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnit}`, category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.rate.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameRate}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unitCost.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnitCost}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon })
  //           ]
  //           break;
  //         case "2":
  //           columns = [
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.conversion.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameConversion}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unit.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnit}`, category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.rate.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameRate}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unitCost.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnitCost}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon })
  //           ]
  //           break;
  //         case "3":
  //           columns = [
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.rate.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameRate}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.conversion.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameConversion}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unit.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnit}`, category: category }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.quantityAdjustment.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameQuantityAdjustment}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon }),
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unitCost.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnitCost}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon })
  //           ]
  //           break;
  //         case "4":
  //           columns = [
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unitCost.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnitCost}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon })
  //           ]
  //           break;
  //         case "5":
  //           columns = [
  //             new InsertEstimateItemColumn({ binding: `${bindingPrefix}.unitCost.${costType.id}`, bindingObject: bindingObject, headerName: `${costType.name} ${costType.costTypeTemplate.displayNameUnitCost}`, inputType: 'number', cellTextAlign: 'right', category: category, icon: icon })
  //           ]
  //           break;
  //       }
  //     }

  //     return columns;
  //   }

//   insertColumn(_colIndex: number, _type: string = 'left') {
//     if (this.showInsertColumnModal) {
//       let colIndex = _colIndex;

//       if (_type === 'right') {
//         colIndex = colIndex + 1;
//       }

//       this.insertColumnIndex = colIndex;
//       this.showInsertColumnModal();
//     }
//   }

//   onInsertColumn(...insertColumns: InsertEstimateItemColumn[]) {
//     if (this.insertColumnIndex > -1 && this.estimateColumns) {
//       insertColumns.forEach(column => { column.disabledColumn = false; });
//       if (this.insertColumnIndex < this.estimateColumns.length) {
//         this.estimateColumns.splice(this.insertColumnIndex, 0, ...insertColumns);
//       }
//       else {
//         this.estimateColumns = [...this.estimateColumns, ...insertColumns]
//       }

//       //this.data = this.setUpGridData();
//     }
//   }

//   // Blank rows
//   static maxBlankRows: number = 100;


  // DVR==================================================================
  //
  //  most of the functionality here has been replaced by pre-mep view stuff
  //

  //addBlankRows(numItems: number) {
  // const diff = ViewState.maxBlankRows - numItems;
  // if (diff > 0) {
  //   const blanks: EstimateItem[] = [];
  //   for (let i = 0; i < diff; i++) {
  //     const ei = new EstimateItem();
  //     // Blanks have empty id
  //     ei.id = '';
  //     blanks.push(ei);
  //   }
  //   this.addData(blanks);
  // }
  //}

  //We will add more functionality in upcoming. Example: Each item cost value changes
  // updateRow(rowIndex: number, colIndex: number) {
  //   let rows = this._gridWrapper.grid.rows;
  //   let row = rows[rowIndex];
  //   let dataItem = row.dataItem;
  //   let column = this._gridWrapper.grid.columns[colIndex].binding;
  //   // let estimateItem = this.estimates.find(e => e.id === dataItem.id);

  //   // if (estimateItem) {
  //   //   estimateItem[column] = dataItem[column];
  //   //   let updatedRow = this.setUpGridRow(estimateItem);
  //   //   row.dataItem = updatedRow;
  //   //   rows.splice(rowIndex, 1, row);
  //   // }

  //   //return estimateItem;
  //   }

//   getFormattedGridText(row: { dataItem: object }, column: { binding: string, dataType: DataType, format: string }) {
//     let text = "";
//     try {
//       if (row != undefined && column != undefined) {
//         text = this.viewStatePreMep.getFormattedGridText(row.dataItem, column.binding, column.dataType, column.format);
//       }
//       else {
//         if (row == undefined && column == undefined)
//           console.log("getFormattedGridText had undefined row and column");
//         else if (row == undefined)
//           console.log("getFormattedGridText had undefined row");
//         else if (column == undefined)
//           console.log("getFormattedGridText had undefined column");
//       }
//     } catch {
//       alert("getFormattedGridText")
//     }

//     return text;
//   }

//}