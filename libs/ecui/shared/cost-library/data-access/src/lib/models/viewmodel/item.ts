import { ItemDto } from '../dto/costlibraries/item';
import { CostCenter as CostCenterVM } from './costcenter';
//import { LibraryData as LibraryDataVM } from '@hcworkspace/ecui/twineui/cost-library/data-access';
//TODO: Import should start with @hcworkspace/ecui/
import { Wbs as WbsVM, WbsType as WbsTypeVM } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { Cost as CostVM } from './cost';

export class Item {
  static readonly KeyCostCenterId = 'costs.costCenterId';
  static readonly updateableFieldNames = ["code", "description", "takeoffUnit", "partNumber", "priceCode", "note", "memo", "imageName", "formulaName", "isTaxable"];

  id: string;
  libraryId: string;
  //library: LibraryDataVM;
  code: string;
  description: string;
  takeoffUnit: string;
  partNumber: string;
  priceCode: string;
  note: string;
  memo: string;
  imageId: string;
  imageName: string;
  isAssemblyHeader: boolean;
  formulaId: string;
  costs: { [costTypeCode: string]: CostVM };
  wbses: { [wbsTypeCode: string]: WbsVM };
  isDeleted: boolean;
  isTaxable: boolean;

  // make it easier to code against both estmateItems and CL Items
  get costItemsByCode(): { [costTypeCode: string]: CostVM } { return this.costs};
  get wbsItemsByCode(): { [wbsTypeCode: string]: WbsVM } { return this.wbses};

  static fromDto(
    dto: ItemDto,
    systemWbsTypes: WbsTypeVM[],
    systemWbses: WbsVM[],
    systemCostTypes: CostTypeVM[],
    costCenters: CostCenterVM[]
  ): Item {
    const vm = new Item();

    vm.code = dto.code;
    vm.description = dto.description;
    vm.formulaId = dto.formulaId;
    vm.id = dto.id;
    vm.isAssemblyHeader = dto.isAssemblyHeader;
    vm.libraryId = dto.libraryId;
    vm.note = dto.note;
    vm.memo = dto.memo;
    vm.imageId = dto.imageId;
    vm.imageName = dto.imageName;
    vm.partNumber = dto.partNumber;
    vm.priceCode = dto.priceCode;
    vm.takeoffUnit = dto.takeoffUnit;
    vm.isDeleted = dto.isDeleted;
    vm.isTaxable = dto.isTaxable;

    vm.costs = {};
    if (dto.costs) {
      Object.keys(dto.costs).forEach(costTypeCode => {
        const costDto = dto.costs[costTypeCode];
        //if (costDto) {
        if (costDto && costDto.costTypeId) {
          // ideally there would just be no record here but for now we have a hack where we store a record with "' as the costTypeId,pending fix to patch/remove
          const cost = CostVM.fromDto(costDto, systemWbsTypes, systemCostTypes, costCenters);

          // Absense of a costType on a costItem is very bad, so we will only add the cost Item to this item if it has a cost type.
          if ( ! cost.costType) {
            // We can try to try to fix the reference and carron if we do
            cost.costType = systemCostTypes.firstOrDefault(ct => ct.code == costTypeCode);
            if (cost.costType)
              vm.costs[costTypeCode] = cost;
          } else {
            // is the cost type refernce incorrect?  If so, fix it.
            // MEPTW-3427: costTypeCode may be Equipment@East, w/ cost center name, so use below instead of just !==
            if (cost.costType && !costTypeCode.startsWith(cost.costType.code)) {
              costTypeCode = cost.costType.code;
            }

            vm.costs[costTypeCode] = cost;
          }
        }
      });
    }

    //map the item's wbs assignments
    vm.wbses = {};
    if (dto.workBreakDownIds) {
      Object.keys(dto.workBreakDownIds).forEach(key => {
        const wbsid = dto.workBreakDownIds[key];
        if (wbsid) {
          // ideally wbsid only be undefined and never "" but until we are able to patch/remove, we are stuck with this test.
          const wbsvm = systemWbses.find(w => w.id === wbsid);
          vm.wbses[key] = wbsvm;
        }
      });
    }

    return vm;
  }

  // New/duplicated ones have id but no code
  get isNewRow() {
    return this.code === undefined;
  }
  // Newly added (true right after receiving ID)
  //isNewlyAdded = false;

  //pendingDelete = false;

  assignWbsItemByWbsTypeCode(wbsTypeCode: string, wbs: WbsVM) {
    if (wbs) 
      this.wbses[wbsTypeCode] = wbs;
    else 
      delete this.wbses[wbsTypeCode];
  }

  getWbsItemByWbsTypeCode(wbsTypeCode: string): WbsVM {
    return this.wbses ? this.wbses[wbsTypeCode] : undefined;
  }

  hasWbsItemByWbsTypeCode(wbsTypeCode: string): boolean {
    const wbsItem = this.wbses ? this.wbses[wbsTypeCode] : undefined;

    return wbsItem !== undefined;
  }
}
