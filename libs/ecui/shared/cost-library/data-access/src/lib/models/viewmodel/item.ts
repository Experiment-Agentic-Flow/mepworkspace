import { ItemDto } from '../dto/costlibraries/item';
import { CostCenter as CostCenterVM } from './costcenter';
//TODO: Import should start with @hcworkspace/ecui/
import { WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostType as CostTypeVM } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { Cost as CostVM } from './cost';
import { FlagField, RepositoryById } from '@hcworkspace/ecui/utils-common';

export class Item {
  static readonly KeyCostCenterId = 'costs.costCenterId';
  static nameof = <T>(name: keyof T) => name;    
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
  wbsItemsByCode: { [wbsTypeCode: string]: WbsItem };
  isDeleted: boolean;
  isTaxable: boolean;

  // make it easier to code against both estmateItems and CL Items
  get costItemsByCode(): { [costTypeCode: string]: CostVM } { return this.costs};
  set costItemsByCode(value: { [costTypeCode: string]: CostVM }) {this.costs = value};

  static fromDto(
    dto: ItemDto,
    systemWbsTypes: WbsType[] | RepositoryById<WbsType>,
    systemWbses: WbsItem[] | RepositoryById<WbsItem>,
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

    vm.costItemsByCode = {};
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
              vm.costItemsByCode[costTypeCode] = cost;
          } else {
            // is the cost type refernce incorrect?  If so, fix it.
            // MEPTW-3427: costTypeCode may be Equipment@East, w/ cost center name, so use below instead of just !==
            if (cost.costType && !costTypeCode.startsWith(cost.costType.code)) {
              costTypeCode = cost.costType.code;
            }

            vm.costItemsByCode[costTypeCode] = cost;
          }
        }
      });
    }

    //map the item's wbs assignments.  Clean up any old style keys first, then do new keys.  This will ensure we overwrite new data if there is some stray old data 
    vm.wbsItemsByCode = {};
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
          const wbsItem = Array.isArray(systemWbses) ? systemWbses.firstOrDefault(w => w.id === wbsid) : systemWbses.getById(wbsid);
          if (wbsItem && wbsItem.wbsType) {
            const wbsType = Array.isArray(systemWbsTypes) ? systemWbsTypes.firstOrDefault(wt => wt.id === wbsItem.wbsType.id) : systemWbsTypes.getById(wbsItem.wbsType.id);
            if (wbsType) {
              if (key != wbsType.code) {
                deleteKeys.push(key);
              }

              key = wbsType.code;
            }
          }

          vm.wbsItemsByCode[key] = wbsItem;
        }
      });

      newKeys.forEach(key => {
        const wbsid = dto.workBreakDownIds[key];
        if (wbsid) {
          const wbsItem = Array.isArray(systemWbses) ? systemWbses.firstOrDefault(w => w.id === wbsid) : systemWbses.getById(wbsid);
          if (wbsItem) {
            vm.wbsItemsByCode[key] = wbsItem;
          }
        }
      });

      deleteKeys.forEach(key => {
        delete dto.workBreakDownIds[key];
      });      
    }

    return vm;
  }

  toDto(): ItemDto {
    const dto = new ItemDto();

    dto.code = this.code;
    dto.description = this.description;
    dto.formulaId = this.formulaId;
    dto.id = this.id;
    dto.isAssemblyHeader = this.isAssemblyHeader;
    dto.libraryId = this.libraryId;
    dto.note = this.note;
    dto.memo = this.memo;
    dto.imageId = this.imageId;
    dto.imageName = this.imageName;
    dto.partNumber = this.partNumber;
    dto.keyQuantityType = this.keyQuantityType;
    dto.priceCode = this.priceCode;
    dto.takeoffUnit = this.takeoffUnit;
    dto.isDeleted = this.isDeleted;
    dto.isTaxable = this.isTaxable;
    dto.costs = {};

    this.costItemsByCode = {};
    if (this.costs) {
      Object.keys(this.costs).forEach(costTypeCode => {
        dto.costs[costTypeCode] = this.costs[costTypeCode].toDto();
      });
    }
    
    dto.workBreakDownIds = {};
    if (this.wbsItemsByCode)
      Object.keys(this.wbsItemsByCode).forEach((key) => {
        const wbsItem = this.wbsItemsByCode[key];
        if (wbsItem?.id)
          dto.workBreakDownIds[key] = wbsItem.id;
    })

    return dto;
  }


  // New/duplicated ones have id but no code
  get isNewRow() {
    return this.code === undefined;
  }
  // Newly added (true right after receiving ID)
  //isNewlyAdded = false;

  //pendingDelete = false;

  assignWbsItemByWbsTypeCode(wbsTypeCode: string, wbs: WbsItem) {
    if (wbs) 
      this.wbsItemsByCode[wbsTypeCode] = wbs;
    else 
      delete this.wbsItemsByCode[wbsTypeCode];
  }

  getWbsItemByWbsTypeCode(wbsTypeCode: string): WbsItem {
    return this.wbsItemsByCode ? this.wbsItemsByCode[wbsTypeCode] : undefined;
  }

  hasWbsItemByWbsTypeCode(wbsTypeCode: string): boolean {
    const wbsItem = this.wbsItemsByCode ? this.wbsItemsByCode[wbsTypeCode] : undefined;

    return wbsItem !== undefined;
  }
}
