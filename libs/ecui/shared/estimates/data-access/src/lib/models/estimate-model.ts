import { AssemblyMemberDto, AssemblyMemberType, BrowserListItem, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Guid } from 'guid-typescript';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { cloneDeep } from 'lodash';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentHeader,
} from 'libs/ecui/shared/estimates/feature/src/lib/data/estimate-item';
import { CostItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/cost-item';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';

// NOTE:
// The name for this file, estimate-model.ts, is confusing.
// These classes were created for the "Add Items and Assemblies to an Estimate" component


// this is an item that lives in the upper right panel of the Add Items To Estimate browser dialog - it
// is contains cost library assembly or a cost library item with the ability to change the description
//
export class AddEstimateTakeoffItem extends BrowserListItem {
  constructor(dto = new ItemDto()) {
    super();
    this.descriptionLogic = new TextInputLogic();
    this.dto = dto;
  }

  assemblySpecVariablesResolved: number[] = [];
  assemblyMembersResolved: ItemDto[] = [];
  descriptionLogic: TextInputLogic;
  onEditDesc = false;

  loadFromBrowserListItem(browserListItem: BrowserListItem) {
    Object.assign(this, browserListItem);
  }

  get assemblyMembers(): AssemblyMemberDto[] {
    let members: AssemblyMemberDto[] = [];
    if (this.isAssembly) {
      const assemblyDto = this.dto as AssemblyDto;
      members = assemblyDto.members ?? [];       
    }

    return members;
  }

  get assemblySpecVariables(): Variable[] {
    let specVariables: Variable[] = [];

    if (this.isAssembly) {
      const assemblyDto = this.dto as AssemblyDto;
      const variables = assemblyDto.variables ?? [];       
      const usedVariableNames: string[] = [];
      
      (assemblyDto.members ?? []).forEach((member) => {
        if (member.memberType === AssemblyMemberType.Lookup) {
          (member.lookupVariables ?? []).forEach((variableName) => {
            if (!usedVariableNames.includes(variableName)) {
              usedVariableNames.push(variableName);
            }
          });
        }
      });
  
      variables.forEach((variable) => {
        if (usedVariableNames.includes(variable.name)) {
          specVariables.push(variable);
        }
      });
    }

    return specVariables;
  }

  get assemblyHasPickMembers(): boolean {
    return this.assemblyMembers.some(member => member.memberType === AssemblyMemberType.PickItem || member.memberType === AssemblyMemberType.PickList);     
  }

  get assemblyHasPickItemMembers(): boolean {
    return this.assemblyMembers.some(member => member.memberType === AssemblyMemberType.PickItem);     
  }

  get assemblyHasPickListMembers(): boolean {
    return this.assemblyMembers.some(member => member.memberType === AssemblyMemberType.PickList);     
  } 

  get assemblyHasLookupMembers(): boolean {
    return this.assemblyMembers.some(member => member.memberType === AssemblyMemberType.Lookup);     
  }  

  toEstimateItem(estimate: Estimate): EstimateItem {
    let estimateItem: EstimateItem;
    const createdDate = new Date();

    if (this.isAssembly) {
      const assemblyDto = this.dto as AssemblyDto;
      const members = assemblyDto.members ?? [];

      estimateItem = new EstimateItemParentHeader(estimate, '');
      estimateItem.fromDto(this.dto);

      estimateItem.estimateId = estimate.id;
      estimateItem.id = Guid.create().toString();
      estimateItem.takeoffId = ""; // we should create this only when an item gets linked  Guid.create().toString();
      estimateItem.assemblyHeaderId = this.id;
      estimateItem.description = this.description;
      estimateItem.takeoffUnit = this.unit;
      estimateItem.formulaId = '';

      for (let index = 0; index < members.length; ++index) {
        const assemblyMember = members[index];
        const memberItemDto = this.assemblyMembersResolved[index];

        // TODO: Find out why memberItemDto can be undefined
        if (memberItemDto) {
          const estimateItemMember = new EstimateItem(estimate, '');
          estimateItemMember.fromDto(memberItemDto);
          
          if (assemblyMember.memberType === AssemblyMemberType.Item) {
          //rewriting member description, since assemblyMember.description contains the updated value
          estimateItemMember.description = assemblyMember.description;
          }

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
          costType = estimate.costTypes?.find(ct => ct.code == costTypeCode);
        }

        const costTypeFlags = costType ? costType.costTypeFlags : CostItem.defaultCostCategoryFlags(cost.costCategory);

        // cost.costCenterId = this.costCenterId;
        if (!this.costCenterId || cost.costCenterId === this.costCenterId) {
          const parts = CostType.decomposeCostKey(costTypeCode);
          const costTypeCodeWithoutCostCenter = parts[0];
          estimateItem.costs[costTypeCodeWithoutCostCenter] = cost;
          const isGroupRow =
            estimateItem instanceof EstimateItemGroupRow || estimateItem instanceof EstimateItemParentHeader;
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
    let takeoffItem = new AddEstimateTakeoffItem();
    takeoffItem.loadFromBrowserListItem(browserListItem);

    //deep clone the Takeoff item
    let estimateTakeoffItem = cloneDeep(takeoffItem);

    estimateTakeoffItem.costLibraryId = costLibraryId;
    if (browserListItem.isAssembly) {
      const assemblyDto = takeoffItem.dto as AssemblyDto;
      const members = assemblyDto.members ?? [];
      members.forEach((member) => {
        if (member.items && member.items.length > 0) {
          const itemDto = costLibraryItemLookup(member.items[0].itemId);
          if (itemDto) {
            estimateTakeoffItem.assemblyMembersResolved.push(itemDto);
          } else {
            const itemDto = costLibraryItemLookup(member.items[0].itemId, true); // true - cost library item got deleted in CL items page (source)
            estimateTakeoffItem.assemblyMembersResolved.push(itemDto);
          }
        }
      });
    }

    if (browserListItem.workBreakDownIds) {
      Object.assign(estimateTakeoffItem.workBreakDownIds, browserListItem.workBreakDownIds);
    }

    return estimateTakeoffItem;
  }

  static duplicate(TakeoffItemToDuplicate: AddEstimateTakeoffItem): AddEstimateTakeoffItem {
    let estimateTakeoffItem = new AddEstimateTakeoffItem();

    estimateTakeoffItem = cloneDeep(TakeoffItemToDuplicate);

    if (TakeoffItemToDuplicate.workBreakDownIds) {
      Object.assign(estimateTakeoffItem.workBreakDownIds, TakeoffItemToDuplicate.workBreakDownIds);
    }

    return estimateTakeoffItem;
  }
}
