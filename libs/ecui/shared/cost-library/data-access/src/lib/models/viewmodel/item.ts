import { ItemDto } from '../dto/costlibraries/item';
import { CostCenter as CostCenterVM } from './costcenter';
//TODO: Import should start with @hcworkspace/ecui/
import { Wbs as WbsVM, WbsType as WbsTypeVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { Cost as CostVM } from './cost';
import { FlagField, RepositoryById } from '@hcworkspace/ecui/utils-common';

export class Item {
  static nameof = <T>(name: keyof T) => name;  
  static readonly KeyCostCenterId = 'costs.costCenterId';
  static readonly updateableFieldNames: string[] = [
      Item.nameof<Item>("code"), 
      Item.nameof<Item>("description"), 
      Item.nameof<Item>("takeoffUnit"), 
      Item.nameof<Item>("keyQuantityType"), 
      Item.nameof<Item>("partNumber"), 
      Item.nameof<Item>("priceCode"),
      Item.nameof<Item>("note"), 
      Item.nameof<Item>("memo"), 
      Item.nameof<Item>("imageName"), 
      //Item.nameof<Item>("formulaId"),
      "formulaName",  // TODO: figure out formulaName
      Item.nameof<Item>("isTaxable")];

  static readonly importableFieldNames: string[] = [
    Item.nameof<Item>("code"), 
    Item.nameof<Item>("description"), 
    Item.nameof<Item>("takeoffUnit"), 
    Item.nameof<Item>("keyQuantityType"), 
    Item.nameof<Item>("partNumber"), 
    Item.nameof<Item>("priceCode"),
    Item.nameof<Item>("note"), 
    Item.nameof<Item>("memo"), 
    Item.nameof<Item>("imageName"), 
    //Item.nameof<Item>("formulaId"), 
    "formulaName",  // TODO: figure out formulaName
    Item.nameof<Item>("isTaxable")];

  id: string;
  libraryId: string;
  //library: LibraryDataVM;
  code: string;
  description: string;
  takeoffUnit: string;
  keyQuantityType: string;  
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
    systemWbsTypes: WbsTypeVM[] | RepositoryById<WbsTypeVM>,
    systemWbses: WbsVM[] | RepositoryById<WbsVM>,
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
    vm.keyQuantityType = dto.keyQuantityType;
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
          // ideally there would just be no record here but for now we have a hack where we store a record with """ as the costTypeId,pending fix to patch/remove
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

    //map the item's wbs assignments.  Clean up any old style keys first, then do new keys.  This will ensure we overwrite new data if there is some stray old data 
    vm.wbses = {};
    if (dto.workBreakDownIds) {
      const allKeys = Object.keys(dto.workBreakDownIds);
      const oldKeys = [];
      const newKeys = [];
      allKeys.forEach(key => { 
        if ( ! key.includes("#")) 
          oldKeys.push(key); 
        else 
          newKeys.push(key);
      });

      const deleteKeys = [];      
      oldKeys.forEach(key => {
        const wbsid = dto.workBreakDownIds[key];
        if (wbsid) {
          const wbsvm = Array.isArray(systemWbses) ? systemWbses.firstOrDefault(w => w.id === wbsid) : systemWbses.getById(wbsid);
          if (wbsvm && wbsvm.workBreakDownTypeId) {
            const wbsType = Array.isArray(systemWbsTypes) ? systemWbsTypes.firstOrDefault(wt => wt.id === wbsvm.workBreakDownTypeId) : systemWbsTypes.getById(wbsvm.workBreakDownTypeId);
            if (wbsType) {
              if (key != wbsType.code) {
                deleteKeys.push(key);
              }

              key = wbsType.code;
            }
          }

          vm.wbses[key] = wbsvm;
        }
      });

      newKeys.forEach(key => {
        const wbsid = dto.workBreakDownIds[key];
        if (wbsid) {
          const wbsvm = Array.isArray(systemWbses) ? systemWbses.firstOrDefault(w => w.id === wbsid) : systemWbses.getById(wbsid);
          if (wbsvm && wbsvm.workBreakDownTypeId) {
            vm.wbses[key] = wbsvm;
          }
        }
      });

      deleteKeys.forEach(key => {
        delete dto.workBreakDownIds[key];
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
