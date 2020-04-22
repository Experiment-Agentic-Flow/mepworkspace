import { Subject } from "rxjs";
import { WbsDto } from "apps/twineui/src/app/dto/wbs";
import { ItemDto } from "apps/twineui/src/app/dto/item";
import { ElementRef } from "@angular/core";
import { TextInputLogic } from "libs/twine-libraries/src/lib/common/textinput/TextInputLogic";
import { EstimateItemVM, EstimateItemCostVM } from "libs/twine-estimate/src/lib/models/viewmodel/estimate-item";
import { CostTypeDto } from "apps/twineui/src/app/dto/costtype";
import { CostTypeTemplates, CostTypeTemplate } from "@hcworkspace/twine-libraries";
import { WbsTypeDto } from "apps/twineui/src/app/dto/wbstype";
import { EstimateTakeOffItemsPickWindow } from "@hcworkspace/twine-persist";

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

export class EstimateWbsType extends WbsTypeDto {
  constructor(init?: Partial<EstimateWbsType>) {
    super();

    if (init) {
      Object.assign(this, init);
    }
  }
}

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

  toEstimateItem(costTypes: EstimateCostType[] = []): EstimateItem {
    let estimateItem = new EstimateItem();
    estimateItem.clItemId = this.id;
    estimateItem.id = uuidv4();
    estimateItem.itemDescription = this.description;
    estimateItem.takeoffQuantity = 1;
    estimateItem.unit = this.takeOffUnit;
    estimateItem.createdDate = new Date();
    estimateItem.workBreakDownIds = this.workBreakDownIds;

    if (this.costs && Object.keys(this.costs).length > 0) {
      let costs = Object.keys(this.costs);

      if (this.costCenterId && this.costCenterId.trim() !== '') {
        costs = costs.filter(key => this.costs[key].costCenterId === this.costCenterId)
      }

      estimateItem.costs = costs.map(key => {
        let estimateItemCost = new EstimateItemCost();
        estimateItemCost.code = this.costs[key].code;
        estimateItemCost.conversion = this.costs[key].conversion;
        estimateItemCost.costCenterId = this.costs[key].costCenterId;
        estimateItemCost.costTypeId = this.costs[key].costTypeId;
        estimateItemCost.costType = costTypes.firstOrDefault(ct => ct.id === estimateItemCost.costTypeId);
        estimateItemCost.jobCostCategoryId = this.costs[key].jobCostCategoryId;
        estimateItemCost.quantityAdjustment = this.costs[key].quantityAdjustment;
        estimateItemCost.rate = this.costs[key].rate;
        estimateItemCost.unit = this.costs[key].unit;
        estimateItemCost.unitCost = this.costs[key].unitCost;

        return estimateItemCost;
      })
    }
    else {
      estimateItem.costs = [];
    }

    return estimateItem;
  }
}

//Estimate

export class EstimateCostType extends CostTypeDto {
  static fromDto(costType: CostTypeDto) {
    let estimateCostType = new EstimateCostType();
    estimateCostType =
      {
        ...costType,
        costTypeTemplate: CostTypeTemplates.matchTemplate(costType)
      } as EstimateCostType

    return estimateCostType;
  }

  costTypeTemplate: CostTypeTemplate;
}

export class EstimateItemCost extends EstimateItemCostVM {
  constructor(init?: Partial<EstimateItemCost>) {
    super();
    if (init) {
      Object.assign(this, init);
    }
  }

  costType: EstimateCostType;

  getCostType(costTypes: EstimateCostType[]) {
    if (costTypes && costTypes.length > 0) {
      this.costType = costTypes.firstOrDefault(ct => ct.id === this.costTypeId);
    }
    else {
      this.costType = undefined;
    }
  }

  static fromEstimateItemCostVM(vm: EstimateItemCostVM, costTypes: EstimateCostType[] = []): EstimateItemCost {
    let estimateItemCost = new EstimateItemCost
      ({
        ...vm
      });

    if (costTypes.length > 0) {
      estimateItemCost.getCostType(costTypes);
    }

    return estimateItemCost;
  }
}

export class EstimateItem {
  id: string;
  clItemId: string;
  itemDescription: string;
  takeoffQuantity: number = 0;
  unit: string;
  createdDate: Date;
  workBreakDownIds: { [wbsTypeCode: string]: string };
  costs: EstimateItemCost[];
  get laborHours(): number {
    return this.unitCostByCostCategory('1') || 0;
  }

  get laborTotal(): number {
    return this.laborHours * this.takeoffQuantity;
  }

  get materialPrice(): number {
    return this.unitCostByCostCategory('3') || 0;
  }

  get materialTotal(): number {
    return this.materialPrice * this.takeoffQuantity;
  }

  unitCostByCostCategory(costCategory: string): number {
    if (this.costs) {
      let laborCosts = this.costs.filter(c => c.costType && c.costType.costTypeTemplate && c.costType.costTypeTemplate.id === costCategory);
      if (laborCosts.length > 0) {
        return laborCosts.map(c => c.unitCost).reduce((c1, c2) => c1 + c2);
      }
    }

    return 0;
  }

  static fromTakeOffVM(vm: EstimateItemVM): EstimateItem {
    let estimateItem = new EstimateItem();
    estimateItem.id = vm.itemId;
    estimateItem.clItemId = vm.clItemId;
    estimateItem.itemDescription = vm.clItemDescription;
    estimateItem.unit = vm.clItemUnit;
    estimateItem.takeoffQuantity = vm.itemTakeoffQuantity;
    estimateItem.createdDate = vm.createdDate;
    estimateItem.costs = (vm.costs ? vm.costs.map(c => EstimateItemCost.fromEstimateItemCostVM(c)) : undefined);
    estimateItem.workBreakDownIds = vm.workBreakdownIds;
    return estimateItem;
  }

  toTakeOffVM(estimateId: string): EstimateItemVM {
    let vm = new EstimateItemVM();
    vm.groupId = estimateId;
    vm.itemId = this.id;
    vm.clItemId = this.clItemId;
    vm.clItemDescription = this.itemDescription;
    vm.clItemUnit = this.unit;
    vm.itemTakeoffQuantity = this.takeoffQuantity;
    vm.createdDate = this.createdDate;
    vm.costs = this.costs;
    vm.workBreakdownIds = this.workBreakDownIds;
    return vm;
  }
}

export class EstimateItemColumn {
  headerName: string;
  binding: string;
  width: number;
  maxWidth: number = 300;
  headerTextAlign: string = 'center';
  cellTextAlign: string = 'center';
  readonly: boolean = true;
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
  constructor(init?: Partial<EstimateItemColumn>) {
    if (init) {
      Object.assign(this, init);
    }
  }
}

export class InsertEstimateItemColumn extends EstimateItemColumn {
  constructor(init?: Partial<InsertEstimateItemColumn>, isAdded = false) {
    super();
    if (init) {
      Object.assign(this, init, { isAdded: isAdded });
    }
  }

  isAdded: boolean = false;
  isChecked: boolean = false;
  category: string = '';
  icon: string = KnownCategory.visibleColumns().icon;
}

export class InsertColumnCategory {
  constructor(public category: string, public icon: string) {

  }

  isExpanded: boolean = false;
  focused: boolean = false;
}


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


export enum Views {
  TakeOffView = 1,
  AllDetailsView = 2
}

export class EstimateView {
  viewName: string;
  viewId: Views;

  constructor(_viewId: Views, _viewName: string) {
    this.viewId = _viewId;
    this.viewName = _viewName;
  }
}

export class KnownCategory {
  static visibleColumns(): { title: string, icon: string } { return { title: 'Visible Columns', icon: 'ticons ticons-view_column' } };
  static wbsType(): { title: string, icon: string } { return { title: 'Work Breakdown Structures(WBS)', icon: 'ticons ticons-wbs_type' } };
}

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