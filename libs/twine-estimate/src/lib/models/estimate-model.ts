import { Subject } from "rxjs";
import { WbsDto } from "@hcworkspace/twine-persist";
import { ItemDto } from "@hcworkspace/twine-persist";
import { ElementRef } from "@angular/core";
import { TextInputLogic } from "@hcworkspace/twine-libraries";
import { EstimateTakeOffItemsPickWindow } from "@hcworkspace/twine-persist";
import { EstimateItem  } from "../components/estimate/spreadsheet/data/EstimateItem";
import { CostItem  } from "../components/estimate/spreadsheet/data/CostItem";
import { Guid } from "../components/estimate/spreadsheet/util/guid";
import { DataType } from "../components/estimate/spreadsheet/field/DataType";


export class EstimateWbsItem extends WbsDto {
  constructor(init?: Partial<EstimateWbsItem>) {
    super();

    if (init) {
      Object.assign(this, init);
    }
  }

  get title(): string {
    let title: string;

    if (this.code && this.code.trim().length > 0) {
      title = this.code.trim();
    }

    if (this.name && this.name.trim().length > 0) {
      if (title && title.trim().length > 0) {
        title += ' - ';
      }
      else {
        title = '';
      }

      title += this.name.trim();
    }

    return title ? title.trim() : '';
  }
}


// DVR==================================================================
//
//  this class is replaced by existing classes in pre-mep/spreadsheet/data
//

// export class EstimateWbsType extends WbsTypeDto {
//   constructor(init?: Partial<EstimateWbsType>) {
//     super();

//     if (init) {
//       Object.assign(this, init);
//     }
//   }
// }

export class AddEstimateWbsItem extends EstimateWbsItem {
  constructor(init?: Partial<AddEstimateWbsItem>) {
    super();

    if (init) {
      Object.assign(this, init);
    }
  }

  levelNo: number;
  isExpanded: boolean = false;
  isSelected: boolean = false;
  children: AddEstimateWbsItem[] = [];

  static wbsItem = new Subject<AddEstimateWbsItem>();
}

export class AddEstimateTakeOffItem extends ItemDto {
  constructor(init?: Partial<AddEstimateTakeOffItem>) {
    super();
    if (init) {
      Object.assign(this, init);
    }
  }

  costLibraryId: string = "";

  divElement: ElementRef;
  descriptionLogic: TextInputLogic = new TextInputLogic();
  isRowSelected: boolean = false;
  costCenterId: string = '';
  static fromItemDto(item: ItemDto, costCenterId: string = ''): AddEstimateTakeOffItem {
    let estimateTakeOffItem = new AddEstimateTakeOffItem({
      ...item,
      costCenterId: costCenterId
    });
    return estimateTakeOffItem;
  }

  toEstimateItem(estimateId: string /*, costTypes: EstimateCostType[] = []*/): EstimateItem {
    let costLibraryItemId = this.id;
    let estimateItem = new EstimateItem(estimateId, Guid.createAsString());
    
      estimateItem.fromDto(this);
      
      EstimateItem.initializeCalculationValues(estimateItem);

    // The cost fields column from the db are not fully populated and calculated.  Do that now  
      estimateItem.totalUnitCost = 0;
      estimateItem.total = 0;
      if (estimateItem.costs) {
        Object.keys(estimateItem.costs).forEach(costTypeCode => {
            let cost = estimateItem.costs[costTypeCode];
            CostItem.initializeCalculationValues(cost, estimateItem.takeoffQuantityAdjusted);
            estimateItem.totalUnitCost += cost.unitCostAdjusted;
            estimateItem.total += cost.totalAdjusted;          
        });
      }

    // estimateItem.fromDto cleared out the estimate, so fix
    estimateItem.estimateId = estimateId;

    // set remaining fields that did not come from costLibrary
    estimateItem.costLibraryItemId = costLibraryItemId;
    estimateItem.costLibraryId = this.costLibraryId;
    estimateItem.createdDate = new Date();

    return estimateItem;
  }
}

// DVR==================================================================
//
//  these classes are replaced by existing classes in pre-mep/spreadsheet/data
//


//Estimate


// export class EstimateCostType extends CostTypeDto {
//   static fromDto(costType: CostTypeDto) {
//     let estimateCostType = new EstimateCostType();
//     estimateCostType =
//       {
//         ...costType,
//         costTypeTemplate: CostTypeTemplates.matchTemplate(costType)
//       } as EstimateCostType

//     return estimateCostType;
//   }

//   costTypeTemplate: CostTypeTemplate;
// }

// export class EstimateItemCost extends EstimateItemCostVM {
//   constructor(init?: Partial<EstimateItemCost>) {
//     super();
//     if (init) {
//       Object.assign(this, init);
//     }
//   }

//   costType: EstimateCostType;

//   getCostType(costTypes: EstimateCostType[]) {
//     if (costTypes && costTypes.length > 0) {
//       this.costType = costTypes.firstOrDefault(ct => ct.id === this.costTypeId);
//     }
//     else {
//       this.costType = undefined;
//     }
//   }

//   static fromEstimateItemCostVM(vm: EstimateItemCostVM, costTypes: EstimateCostType[] = []): EstimateItemCost {
//     let estimateItemCost = new EstimateItemCost
//       ({
//         ...vm
//       });

//     if (costTypes.length > 0) {
//       estimateItemCost.getCostType(costTypes);
//     }

//     return estimateItemCost;
//   }
// }

// export class EstimateItem {
//   id: string;
//   clItemId: string;
//   itemDescription: string;
//   takeoffQuantity: number = 0;
//   unit: string;
//   createdDate: Date;
//   workBreakDownIds: { [wbsTypeCode: string]: string };
//   costs: EstimateItemCost[];
//   get laborHours(): number {
//     return this.unitCostByCostCategory('1') || 0;
//   }

//   get laborTotal(): number {
//     return this.laborHours * this.takeoffQuantity;
//   }

//   get materialPrice(): number {
//     return this.unitCostByCostCategory('3') || 0;
//   }

//   get materialTotal(): number {
//     return this.materialPrice * this.takeoffQuantity;
//   }

//   unitCostByCostCategory(costCategory: string): number {
//     if (this.costs) {
//       let laborCosts = this.costs.filter(c => c.costType && c.costType.costTypeTemplate && c.costType.costTypeTemplate.id === costCategory);
//       if (laborCosts.length > 0) {
//         return laborCosts.map(c => c.unitCost).reduce((c1, c2) => c1 + c2);
//       }
//     }

//     return 0;
//   }

//   static fromTakeOffVM(vm: EstimateItemVM): EstimateItem {
//     let estimateItem = new EstimateItem();
//     estimateItem.id = vm.itemId;
//     estimateItem.clItemId = vm.clItemId;
//     estimateItem.itemDescription = vm.clItemDescription;
//     estimateItem.unit = vm.clItemUnit;
//     estimateItem.takeoffQuantity = vm.itemTakeoffQuantity;
//     estimateItem.createdDate = vm.createdDate;
//     estimateItem.costs = vm.costs.map(c => EstimateItemCost.fromEstimateItemCostVM(c));
//     estimateItem.workBreakDownIds = vm.workBreakdownIds;
//     return estimateItem;
//   }

//   toTakeOffVM(estimateId: string): EstimateItemVM {
//     let vm = new EstimateItemVM();
//     vm.groupId = estimateId;
//     vm.itemId = this.id;
//     vm.clItemId = this.clItemId;
//     vm.clItemDescription = this.itemDescription;
//     vm.clItemUnit = this.unit;
//     vm.itemTakeoffQuantity = this.takeoffQuantity;
//     vm.createdDate = this.createdDate;
//     vm.costs = this.costs;
//     vm.workBreakdownIds = this.workBreakDownIds;
//     return vm;
//   }
// }


  // DVR==================================================================
  //
  //  this class will be replaced by the more generic existing classes in pre-mep/spreadsheet/view and pre-mep/spreadsheet/field
  //
/*
export class EstimateItemColumn {
  headerName: string;
  binding: string;
  width: number;
  maxWidth: number = 300;
  headerTextAlign: string = 'center';
  cellTextAlign: string = 'center';
  readonly: boolean = false;
  footer: EstimateItemColumnFooter = new EstimateItemColumnFooter();
  hovering: boolean;
  allowContextMenu: boolean = true;
  allowSorting: boolean = false;
  disabledColumn: boolean = false;
  maxLength: number;
  inputType: string = 'text';
  hidden: boolean = false;
  allowDragging: boolean = true;
  isRequired: boolean = true;
  bindingObject: any;
  
  dataType: DataType;
  format: string;

  constructor(init?: Partial<EstimateItemColumn>) {
    if (init) {
      Object.assign(this, init);
    }
  }

  // DVR==================================================================
  //
  //  temp transition stuff
  //


  loadFromPreMepColumns(column: {fieldName: string, fieldDisplayName: string, width: number | string, dataType: DataType, align: string, format: string}) {
      let width: number;
      let align: string;
    
      if (typeof column.width == "number")
          width = column.width;
      else if (typeof column.width == "string") 
          width = parseInt(column.width);
    
      if (width == undefined || isNaN(width))
          width = 40;
    
      if (column.align == "right")
          align = "right"
      else if (column.align == "center")
          align = "center"
      else if (column.align == "left")
          align = "left"

      if (align == undefined)
          align = column.dataType == DataType.Number ? "right" : "left";

      this.headerName = column.fieldDisplayName;
      this.binding = column.fieldName;
      this.width = width;
      this.format = column.format;    
      this.cellTextAlign = align;
      this.dataType = column.dataType;
  }
}
*/
/*
export class InsertEstimateItemColumn extends EstimateItemColumn {
  constructor(init?: Partial<InsertEstimateItemColumn>, isAdded = false) {
    super();
    if (init) {
      Object.assign(this, init, { isAdded: isAdded });
    }
  }

  isAdded: boolean = false;
  isChecked: boolean = false;
  category: string = KnownCategory.visibleColumns().title;
  icon: string = KnownCategory.visibleColumns().icon;
}

export class InsertColumnCategory {
  constructor(public category: string, public icon: string) {

  }

  isExpanded: boolean = false;
  focused: boolean = false;
}
*/
/*
export class EstimateItemColumnFooter {
  constructor(public type: string = 'empty', public label?: string, public value?: EstimateItemColumnFooterValue) { }
}

export class EstimateItemColumnFooterValue {
  constructor(public text: string, public style?: object) { }
}

export function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
*/

// DVR==================================================================
//
//  we will have a new string-based view-naming system
//

/*
export enum Views {
  TakeOffView = 1,
  AllDetailsView = 2,
  LaborView = 3
}
*/
export class EstimateView {
  static viewIdSep = ".";

  // These three aren't properties, so html and specs must use _viewId and _viewName or hasOwnProperty will return false
  get viewId() { return this._viewId; }

  get viewName() { return this._viewName; }
  set viewName(value: string) { 
    this._viewName = value;
    this._viewId = EstimateView.makeViewId(this.viewType, value);
  }

  constructor(public viewType: string, viewName: string) {
    this._viewName = viewName;
    this._viewId = EstimateView.makeViewId(this.viewType, viewName);
  }

  static makeViewId(type: string, name: string): string {
    return type + EstimateView.viewIdSep + name;
  }

  private _viewName: string;
  private _viewId: string;
}

export class ViewOperationData {
  constructor(public operation: string) {}
  oldView: EstimateView;
  newView: EstimateView;
}
/*
export class KnownCategory {
  static visibleColumns(): { title: string, icon: string } { return { title: 'Default Columns', icon: 'ticons ticons-view_column' } };
  static wbsType(): { title: string, icon: string } { return { title: 'Work Breakdown Structures(WBS)', icon: 'ticons ticons-wbs_type' } };
}
*/

export class AddEstimateItemUserAppData implements EstimateTakeOffItemsPickWindow {
  constructor(init?: Partial<AddEstimateItemUserAppData>) {
    if (init) {
      Object.assign(this, init);
    }
  }
  selectedCostCenterId: string;
  selectedCostLibraryId: string;
  selectedWbsTypeId: string;

  get selectedCostLibraryIdWithCostCenter(): string{
    let result = this.selectedCostLibraryId;

    if(this.selectedCostCenterId){
      result += '@' + this.selectedCostCenterId;
    }

    return result;
  }
}

export const SEARCH_TEXT_MIN_LENGTH = 1;