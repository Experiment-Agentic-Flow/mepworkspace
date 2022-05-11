import { Subject } from 'rxjs';
import { WbsDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { CostDto, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ElementRef } from '@angular/core';
import { Guid } from 'guid-typescript';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import * as cloneDeep from 'lodash/cloneDeep';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Estimate } from 'libs/ecui/twineui/estimates/feature/src/lib/data/Estimate';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentHeader } from 'libs/ecui/twineui/estimates/feature/src/lib/data/EstimateItem';
import { CostItem } from 'libs/ecui/twineui/estimates/feature/src/lib/data/CostItem';
import { EstimateTakeoffItemsPickWindow } from '@hcworkspace/ecui/shared/components';

export class EstimateWbsItem extends WbsDto {
  constructor(init?: Partial<EstimateWbsItem>) {
    super();

    if (init) {
      Object.assign(this, init);
    }
  }
  // Required by EstimateWbsItemRowComponent
  // Dan, did you comment it out by mistake?
  get title(): string {
    let title: string;

    if (this.code && this.code.trim().length > 0) {
      title = this.code.trim();
    }

    if (this.name && this.name.trim().length > 0) {
      if (title && title.trim().length > 0) {
        title += ' - ';
      } else {
        title = '';
      }

      title += this.name.trim();
    }

    return title ? title.trim() : '';
  }

  public static compare(wbsItem1: WbsDto, wbsItem2: WbsDto): number {
    let cmp = FieldUtils.compareStrings(wbsItem1.code, wbsItem2.code);
    if (cmp === 0) cmp = FieldUtils.compareStrings(wbsItem1.name, wbsItem2.name);

    return cmp;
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
  static wbsItem = new Subject<AddEstimateWbsItem>();

  constructor(init?: Partial<AddEstimateWbsItem>) {
    super();

    if (init) {
      Object.assign(this, init);
    }
  }

  levelNo: number;
  isExpanded = false;
  isSelected = false;
  children: AddEstimateWbsItem[] = [];
}

export class AddEstimateTakeoffItem {
  constructor() {
    //this.itemDto = new ItemDto();
    this.descriptionLogic = new TextInputLogic();
  }

  itemDto: ItemDto;
  assemblyDto: AssemblyDto;
  assemblyMembersResolved: ItemDto[] = [];

  costLibraryId = '';

  divElement: ElementRef;
  descriptionLogic: TextInputLogic;
  isRowSelected = false;
  onEditDesc = false;
  costCenterId = '';
  //takeoffCode: string;

  static duplicateForAddList(
    takeoffItemToDuplicate: AddEstimateTakeoffItem,
    costLibraryId: string,
    costLibraryItemLookup: (id: string, itemGotDeleted?: boolean) => ItemDto
  ): AddEstimateTakeoffItem {
    let estimateTakeoffItem = new AddEstimateTakeoffItem();

    //deep clone the Takeoff item
    estimateTakeoffItem = cloneDeep(takeoffItemToDuplicate);

    // Object.assign(estimateTakeoffItem, TakeoffItemToDuplicate);

    estimateTakeoffItem.costLibraryId = costLibraryId;
    if (takeoffItemToDuplicate.assemblyDto) {
      takeoffItemToDuplicate.assemblyDto.members.forEach(member => {
        if (member.items && member.items.length > 0) {
          const itemDto = costLibraryItemLookup(member.items[0].itemId);
          if (itemDto) {
            estimateTakeoffItem.assemblyMembersResolved.push(itemDto);
          } else {
            const itemDto = costLibraryItemLookup(member.items[0].itemId, true);  // true - cost library item got deleted in CL items page (source)
            estimateTakeoffItem.assemblyMembersResolved.push(itemDto);
          }
        }
      });
    } else {
      //estimateTakeoffItem.itemFormula = formulaLookup(estimateTakeoffItem.itemDto.formulaId);
    }

    // clone the wbsItemIds
    // estimateTakeoffItem.workBreakDownIds = {};
    if (takeoffItemToDuplicate.workBreakDownIds)
      Object.assign(estimateTakeoffItem.workBreakDownIds, takeoffItemToDuplicate.workBreakDownIds);

    return estimateTakeoffItem;
  }

  static duplicate(TakeoffItemToDuplicate: AddEstimateTakeoffItem): AddEstimateTakeoffItem {
    let estimateTakeoffItem = new AddEstimateTakeoffItem();

    // Object.assign(estimateTakeoffItem, TakeoffItemToDuplicate);
    estimateTakeoffItem = cloneDeep(TakeoffItemToDuplicate);

    // clone the wbsItemIds
    // estimateTakeoffItem.workBreakDownIds = {};
    if (TakeoffItemToDuplicate.workBreakDownIds)
      Object.assign(estimateTakeoffItem.workBreakDownIds, TakeoffItemToDuplicate.workBreakDownIds);

    return estimateTakeoffItem;
  }

  static createFromItemDto(itemDto: ItemDto, costCenterId: string): AddEstimateTakeoffItem {
    const estimateTakeoffItem = new AddEstimateTakeoffItem();
    estimateTakeoffItem.itemDto = itemDto;
    estimateTakeoffItem.costCenterId = costCenterId;

    return estimateTakeoffItem;
  }

  static createFromAssemblyDto(assemblyDto: AssemblyDto, costCenterId: string): AddEstimateTakeoffItem {
    const estimateTakeoffItem = new AddEstimateTakeoffItem();
    estimateTakeoffItem.assemblyDto = assemblyDto;
    estimateTakeoffItem.costCenterId = costCenterId;

    return estimateTakeoffItem;
  }

  toEstimateItem(estimate: Estimate): EstimateItem {
    let estimateItem: EstimateItem;
    const createdDate = new Date();

    if (this.isAssembly) {
      estimateItem = new EstimateItemParentHeader(estimate, '');
      estimateItem.fromDto(this.assemblyDto);

      estimateItem.estimateId = estimate.id;
      estimateItem.id = Guid.create().toString();
      estimateItem.assemblyHeaderId = this.id;
      estimateItem.description = this.description;
      estimateItem.takeoffUnit = this.unit;
      estimateItem.formulaId = '';

      for (let index = 0; index < this.assemblyDto.members.length; ++index) {
        const assemblyMember = this.assemblyDto.members[index];
        const memberItemDto = this.assemblyMembersResolved[index];

        // TODO: Find out why memberItemDto can be undefined
        if (memberItemDto) {
          const estimateItemMember = new EstimateItem(estimate, '');
          estimateItemMember.fromDto(memberItemDto);
          //rewriting member description, since assemblyMember.description contains the updated value
          estimateItemMember.description = assemblyMember.description;
          estimateItemMember.estimateId = estimate.id;
          estimateItemMember.id = Guid.create().toString();
          estimateItemMember.parentItemId = estimateItem.id;
          estimateItemMember.costLibraryItemId = memberItemDto.id;
          estimateItemMember.assemblyHeaderId = estimateItem.assemblyHeaderId;
          estimateItemMember.assemblyMemberId = assemblyMember.id;
          this.initializeEstimateItem(estimateItemMember, estimate, createdDate);

          // members do not use the formula from the item
          estimateItemMember.formulaId = '';

          estimateItem.childItems.push(estimateItemMember);
        }
      }
    } else {
      estimateItem = new EstimateItem(estimate, '');
      estimateItem.fromDto(this.itemDto);
      estimateItem.estimateId = estimate.id;
      estimateItem.id = Guid.create().toString();
      estimateItem.costLibraryItemId = this.itemDto.id;
    }

    this.initializeEstimateItem(estimateItem, estimate, createdDate);

    return estimateItem;
  }

  private initializeEstimateItem(estimateItem: EstimateItem, estimate: Estimate, createdDate: Date) {
    EstimateItem.initializeCalculationValues(estimateItem);

    // The cost fields column from the db are not fully populated and calculated.  Do that now
    estimateItem.totalUnitCost = 0;
    estimateItem.total = 0;

    // Save a copy of the items costs and then clear out the costs.
    // We will then add back the costs, skipping any empty costs.  
    // We will also skip costs that don't match the current costCenter, if present
    const costs = estimateItem.costs;
    estimateItem.costs = {};    

    Object.keys(costs).forEach(costTypeCode => {
      const cost = costs[costTypeCode];

      // skip empty items, they should not be there, but sometimes they are
      if (!CostItem.isCostItemEmpty(cost)) {
        let costType = estimate.costTypes.getById(cost.costTypeId);
        if ( ! costType) {
            costType = estimate.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
        }

        const costTypeFlags = costType ? costType.costTypeFlags : CostItem.defaultCostCategoryFlags(cost.costCategory);

        // cost.costCenterId = this.costCenterId;
        if (!this.costCenterId || cost.costCenterId === this.costCenterId) {
          const parts = CostType.decomposeCostKey(costTypeCode);
          const costTypeCodeWithoutCostCenter = parts[0];
          estimateItem.costs[costTypeCodeWithoutCostCenter] = cost;
          const isGroupRow = estimateItem instanceof EstimateItemGroupRow  || estimateItem instanceof EstimateItemParentHeader; 
          CostItem.initializeFromCostType(cost, costType, isGroupRow, estimateItem.takeoffQuantityAdjusted);
          CostItem.initializeCalculationValues(cost, costTypeFlags, estimateItem.takeoffQuantityAdjusted);
          estimateItem.totalUnitCost += cost.unitCostAdjusted;
          estimateItem.total += cost.totalAdjusted;
        }
      }
    });

    // estimateItem.fromDto cleared out the estimate, so fix
    estimateItem.estimateId = estimate.id;

    // set remaining fields that did not come from costLibrary
    estimateItem.costLibraryId = this.costLibraryId;
    estimateItem.createdOn = createdDate;
    /*
    return estimateItem;
*/
  }

  get isAssembly(): boolean {
    return this.assemblyDto !== undefined;
  }

  get description(): string {
    if (this.assemblyDto) 
      return this.assemblyDto.description;

    if (this.itemDto) 
      return this.itemDto.description;

    return '';
  }

  set description(value: string) {
    if (this.assemblyDto) 
      this.assemblyDto.description = value;
    else if (this.itemDto) 
      this.itemDto.description = value;
  }

  get unit(): string {
    if (this.assemblyDto) 
      return this.assemblyDto.unit;

    if (this.itemDto) 
      return this.itemDto.takeoffUnit;

    return '';
  }

  get id(): string {
    if (this.assemblyDto) 
      return this.assemblyDto.id;

    if (this.itemDto) 
      return this.itemDto.id;

    return '';
  }

  set id(value: string) {
    if (this.assemblyDto) 
      this.assemblyDto.id = value;
    else if (this.itemDto) 
      this.itemDto.id = value;
  }

  get code(): string {
    if (this.assemblyDto) 
      return this.assemblyDto.code ?? "";

    if (this.itemDto) 
      return this.itemDto.code ?? "";

    return "";
  }

  set code(value: string) {
    if (this.assemblyDto) 
      this.assemblyDto.code = value ?? "";
    else if (this.itemDto) 
      this.itemDto.code = value ?? "";
  }
  
  get keyFieldDisplayValue(): string {
    let value = "";
    
    if (this.assemblyDto) {
      // if we someday support compound keys, add code here
      value += this.assemblyDto.code ?? "";
    }
    else if (this.itemDto) {
      // if we someday support compound keys, add code here
      value += this.itemDto.code ?? "";
    }

    return value;
  }

  get descValue(): string {
    let value = "";
    
    if (this.assemblyDto) {
      // if we someday support compound keys, add code here
      value += this.assemblyDto.description ?? "";
    }
    else if (this.itemDto) {
      // if we someday support compound keys, add code here
      value += this.itemDto.description ?? "";
    }

    return value;
  }

  get workBreakDownIds(): { [wbsTypeCode: string]: string } {
    if (this.assemblyDto) 
      return this.assemblyDto.workBreakDownIds;

    if (this.itemDto) 
      return this.itemDto.workBreakDownIds;

    return {};
  }

  set workBreakDownIds(value: { [wbsTypeCode: string]: string }) {
    if (this.assemblyDto) 
      this.assemblyDto.workBreakDownIds = value;
    else if (this.itemDto) 
      this.itemDto.workBreakDownIds = value;
  }

  get costs(): { [costTypeCode: string]: CostDto } {
    if (this.itemDto) 
      return this.itemDto.costs;

    return {};
  }

  set costs(value: { [costTypeCode: string]: CostDto }) {
    if (this.itemDto) 
      this.itemDto.costs = value;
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
//   TakeoffQuantity: number = 0;
//   unit: string;
//   createdDate: Date;
//   workBreakDownIds: { [wbsTypeCode: string]: string };
//   costs: EstimateItemCost[];
//   get laborHours(): number {
//     return this.unitCostByCostCategory('1') || 0;
//   }

//   get laborTotal(): number {
//     return this.laborHours * this.TakeoffQuantity;
//   }

//   get materialPrice(): number {
//     return this.unitCostByCostCategory('3') || 0;
//   }

//   get materialTotal(): number {
//     return this.materialPrice * this.TakeoffQuantity;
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

//   static fromTakeoffVM(vm: EstimateItemVM): EstimateItem {
//     let estimateItem = new EstimateItem();
//     estimateItem.id = vm.itemId;
//     estimateItem.clItemId = vm.clItemId;
//     estimateItem.itemDescription = vm.clItemDescription;
//     estimateItem.unit = vm.clItemUnit;
//     estimateItem.TakeoffQuantity = vm.itemTakeoffQuantity;
//     estimateItem.createdDate = vm.createdDate;
//     estimateItem.costs = vm.costs.map(c => EstimateItemCost.fromEstimateItemCostVM(c));
//     estimateItem.workBreakDownIds = vm.workBreakdownIds;
//     return estimateItem;
//   }

//   toTakeoffVM(estimateId: string): EstimateItemVM {
//     let vm = new EstimateItemVM();
//     vm.groupId = estimateId;
//     vm.itemId = this.id;
//     vm.clItemId = this.clItemId;
//     vm.clItemDescription = this.itemDescription;
//     vm.clItemUnit = this.unit;
//     vm.itemTakeoffQuantity = this.TakeoffQuantity;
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
  TakeoffView = 1,
  AllDetailsView = 2,
  LaborView = 3
}
*/

// May use ViewInfo instead
//Not in Use- Uncomment when needed and cover unit test as well
// export class EstimateView {
//   constructor(public viewType: string, public viewName: string, public viewId: string) {
//   }
// }

/*
export class KnownCategory {
  static visibleColumns(): { title: string, icon: string } { return { title: 'Default Columns', icon: 'ticons ticons-view_column' } };
  static wbsType(): { title: string, icon: string } { return { title: 'Work Breakdown Structures(WBS)', icon: 'ticons ticons-wbs_type' } };
}
*/

export class AddEstimateItemUserAppData implements EstimateTakeoffItemsPickWindow {
  constructor(init?: Partial<AddEstimateItemUserAppData>) {
    if (init) {
      Object.assign(this, init);
    }
  }
  selectedCostCenterId: string;
  selectedCostLibraryId: string;
  selectedWbsTypeId: string;

  get selectedCostLibraryIdWithCostCenter(): string {
    let result = this.selectedCostLibraryId;

    if (this.selectedCostCenterId) {
      result += '@' + this.selectedCostCenterId;
    }

    return result;
  }
}