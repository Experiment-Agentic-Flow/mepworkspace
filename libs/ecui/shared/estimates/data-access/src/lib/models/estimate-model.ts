import { Subject } from 'rxjs';
import { WbsDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostDto, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ElementRef } from '@angular/core';
import { Guid } from 'guid-typescript';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import * as cloneDeep from 'lodash/cloneDeep';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentHeader } from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem';
import { CostItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/CostItem';

// this is an item  that lives in the left panel of the Add Items To Estimate browser dialog and it 
// contains a WbsItem

export class BrowserListWbsItem  {
  static wbsItemClicked$ = new Subject<BrowserListWbsItem>();
  
  public static compare(wbsItem1: {code: string; name: string}, wbsItem2: {code: string; name: string}): number {
    let cmp = FieldUtils.compareStrings(wbsItem1.code, wbsItem2.code);
    if (cmp === 0) 
      cmp = FieldUtils.compareStrings(wbsItem1.name, wbsItem2.name);

    return cmp;
  }  

  wbsDto: WbsDto;

  constructor(init?: WbsDto) {

    if (init) {
      this.wbsDto = init;
    } else {
      this.wbsDto = new WbsDto();
    }
  }

  get code(): string { return this.wbsDto.code;}
  get name(): string { return this.wbsDto.name;}
  get id(): string { return this.wbsDto.id;}
  get parentWorkBreakDownId(): string { return this.wbsDto.parentWorkBreakDownId;}
  get workBreakDownTypeId(): string { return this.wbsDto.workBreakDownTypeId;}
  
  //
  // I would prefer to not have these, but there are unit test that expect these
  //
  set code(value: string) { this.wbsDto.code = value;}
  set name(value: string) { this.wbsDto.name = value;}
  set id(value: string) { this.wbsDto.id = value;}
  set parentWorkBreakDownId(value: string) { this.wbsDto.parentWorkBreakDownId = value;}
  set workBreakDownTypeId(value: string) { this.wbsDto.workBreakDownTypeId = value;}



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

  levelNumber: number;
  isExpanded = false;
  isSelected = false;
  children: BrowserListWbsItem[] = [];
}

// this is an item that lives in the center panel of the Add Items To Estimate browser dialog - it
// contains a cost library assembly or a cost library item

export class BrowserListItem {
  constructor() {
  }

  protected dto: ItemDto | AssemblyDto = {} as ItemDto;

  isAssembly: boolean = false;

  costLibraryId = '';

  divElement: ElementRef;
  isRowSelected = false;
  costCenterId = '';

  static createFromItemDto(itemDto: ItemDto, costCenterId: string): BrowserListItem {
    const estimateTakeoffItem = new BrowserListItem();
    if (itemDto)
      estimateTakeoffItem.dto = itemDto;

    estimateTakeoffItem.costCenterId = costCenterId;
    estimateTakeoffItem.isAssembly = false;

    return estimateTakeoffItem;
  }

  static createFromAssemblyDto(assemblyDto: AssemblyDto, costCenterId: string): BrowserListItem {
    const estimateTakeoffItem = new BrowserListItem();
    if (assemblyDto)
      estimateTakeoffItem.dto = assemblyDto;
      
    estimateTakeoffItem.costCenterId = costCenterId;
    estimateTakeoffItem.isAssembly = true;

    return estimateTakeoffItem;
  }

  toAddEstimateTakeoffItem(): AddEstimateTakeoffItem {
    const item = new AddEstimateTakeoffItem();
    Object.assign(item, this);
    return item; 
  }

  get description(): string {
    return this.dto.description ?? "";
  }

  set description(value: string) {
    this.dto.description = value;
  }

  get unit(): string {
    let unit: string
    if (this.isAssembly) 
      unit = ((this.dto) as AssemblyDto).unit;
    else
      unit = ((this.dto) as ItemDto).takeoffUnit;

    return unit ?? "";
  }

  get id(): string {
    return this.dto.id ?? "";
  }

  set id(value: string) {
    this.dto.id = value;
  }

  get code(): string {
    return this.dto.code ?? ""; 
  }

  set code(value: string) {
    this.dto.code = value;
  }
  
  get keyFieldDisplayValue(): string {
    let value = "";
    // if we someday support compound keys, add code here
    value += this.dto.code ?? "";

    return value;
  }

  get descValue(): string {
    let value = "";

    value += this.dto.description;

    return value;
  }

  get workBreakDownIds(): { [wbsTypeCode: string]: string } {
    return this.dto.workBreakDownIds ?? {};
  }

  set workBreakDownIds(value: { [wbsTypeCode: string]: string }) {
    this.dto.workBreakDownIds = value;
  }

  get costs(): { [costTypeCode: string]: CostDto } {
    if ( ! this.isAssembly) 
      return ((this.dto) as ItemDto).costs ?? {};

    return {};
  }

  set costs(value: { [costTypeCode: string]: CostDto }) {
    if ( ! this.isAssembly) 
      ((this.dto) as ItemDto).costs = value;
  }
}

// this is an item that lives in the upper right panel of the Add Items To Estimate browser dialog - it
// is contains cost library assembly or a cost library item with the ability to change the description
//
export class AddEstimateTakeoffItem extends BrowserListItem {
  constructor() {
    super();
    this.descriptionLogic = new TextInputLogic();
  }

  assemblyMembersResolved: ItemDto[] = [];
  descriptionLogic: TextInputLogic;
  onEditDesc = false;


  toEstimateItem(estimate: Estimate): EstimateItem {
    let estimateItem: EstimateItem;
    const createdDate = new Date();

    if (this.isAssembly) {
      const assemblyDto = this.dto as AssemblyDto;
      estimateItem = new EstimateItemParentHeader(estimate, '');
      estimateItem.fromDto(this.dto);

      estimateItem.estimateId = estimate.id;
      estimateItem.id = Guid.create().toString();
      estimateItem.takeoffId = ""; // we should create this only when an item gets linked  Guid.create().toString();
      estimateItem.assemblyHeaderId = this.id;
      estimateItem.description = this.description;
      estimateItem.takeoffUnit = this.unit;
      estimateItem.formulaId = '';

      for (let index = 0; index < assemblyDto.members.length; ++index) {
        const assemblyMember = assemblyDto.members[index];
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
      estimateItem.fromDto(this.dto);
      estimateItem.estimateId = estimate.id;
      estimateItem.id = Guid.create().toString();
      estimateItem.takeoffId = ""; // we should create this only when an item gets linked  Guid.create().toString();
      estimateItem.costLibraryItemId = this.id;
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
        let costType = estimate.costTypes?.getById(cost.costTypeId);
        if ( ! costType) {
            costType = estimate.costTypes?.firstOrDefault(ct => ct.code == costTypeCode);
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

    estimateItem.afterIdsLoaded();
  }


  static createFromBrowserListItem(
    browserListItem: BrowserListItem,
    costLibraryId: string,
    costLibraryItemLookup: (id: string, itemGotDeleted?: boolean) => ItemDto
  ): AddEstimateTakeoffItem {
    let takeoffItem = browserListItem.toAddEstimateTakeoffItem();

    //deep clone the Takeoff item
    let estimateTakeoffItem = cloneDeep(takeoffItem);

    // Object.assign(estimateTakeoffItem, TakeoffItemToDuplicate);

    estimateTakeoffItem.costLibraryId = costLibraryId;
    if (browserListItem.isAssembly) {
      const assemblyDto = takeoffItem.dto as AssemblyDto;
      assemblyDto.members.forEach(member => {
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
    if (browserListItem.workBreakDownIds)
      Object.assign(estimateTakeoffItem.workBreakDownIds, browserListItem.workBreakDownIds);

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
}


// export class AddEstimateItemUserAppData implements AddItemsToEstimateBrowser {
//   constructor(init?: Partial<AddEstimateItemUserAppData>) {
//     if (init) {
//       Object.assign(this, init);
//     }
//   }
//   selectedCostCenterId: string;
//   selectedCostLibraryId: string;
//   selectedWbsHierarchyId: string;

//   get selectedCostLibraryIdWithCostCenter(): string {
//     let result = this.selectedCostLibraryId;

//     if (this.selectedCostCenterId) {
//       result += '@' + this.selectedCostCenterId;
//     }

//     return result;
//   }
// }