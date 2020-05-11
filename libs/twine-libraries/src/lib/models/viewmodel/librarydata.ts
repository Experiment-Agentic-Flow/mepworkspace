// TODO: Rename file to reflect VM
import { Item as ItemVM } from "./item";
import { WbsType as WbsTypeVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { WbsHierarchy } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbshierarchy";
import { CostCenter as CostCenterVM } from "./costcenter";
import { CostType as CostTypeVM } from "./costtype";
import { Wbs as WbsVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { LibraryDataDto } from "../../../../../twine-persist/src/lib/costlibraries/models/dto/librarydata";
import { ItemDto } from "../../../../../twine-persist/src/lib/costlibraries/models/dto/item";
import { CostTypeDto } from "../../../../../twine-persist/src/lib/costtypes/models/dto/costtype";
import { UnitDto } from "libs/twine-persist/src/lib/units/models/dto/unit-dto";

export class LibraryData {
  id: string;
  name: string;
  notes: string;
  items: ItemVM[];
  wbsTypes: WbsTypeVM[];
  costCenters: CostCenterVM[];
  systemWbsTypes: WbsTypeVM[];
  systemWbsHierarchies: WbsHierarchy[];
  systemWbses: WbsVM[];
  systemCostTypes: CostTypeVM[];
  formulas: {id: string, name: string}[]; // not sure it this will live here or not!
  units: UnitDto[];
  isOnline: boolean;

  lastModified: Date;
  lastModifiedBy: string;
  created: Date;
  createdBy: string;

  addCostCenter(center: CostCenterVM) {
    this.costCenters.push(center);
    center.order = this.costCenters.length - 1;
  }

  removeCostCenter(center: CostCenterVM) {
    this.costCenters.remove(center);
    if (this.costCenters.length > 0) {
      this.resetCostCenterOrders();
    }
  }

  // For ItemRow to sort cost/grand items by CC order
  private resetCostCenterOrders() {
    for (let i = 0; i < this.costCenters.length; i++) {
      this.costCenters[i].order = i;
    }
  }

  addWbsType(wbsType: WbsTypeVM) {
    // NOTE: Because of the way the ChipPanel handles binding, we need to replace
    // the array in order for it to update.  Should probably fix the ChipPanel to
    // handle it better at a later date.
    var duplicate = this.wbsTypes.slice();
    duplicate.push(wbsType);
    this.wbsTypes = duplicate.sort(wt => wt.order);
  }

  static fromDto(
    dto: LibraryDataDto,
    systemWbsTypes: WbsTypeVM[],
    systemWbses: WbsVM[],
    systemCostTypes: CostTypeVM[],
    units: UnitDto[]): LibraryData {

    const vm = new LibraryData();
    vm.units = units;

    vm.id = dto.id;
    vm.name = dto.name;
    vm.notes = dto.notes;
    vm.isOnline = dto.isOnline;

    vm.lastModified = dto.lastModified;
    vm.lastModifiedBy = dto.lastModifiedBy;
    vm.created = dto.created;
    vm.createdBy = dto.createdBy;

    if ( ! dto.costCenters)
        dto.costCenters = [];

    /* Remove test cost centers
    // temp code
    let mockcc = dto.costCenters.length == 0;
    if (mockcc) {
        let cc = new CostCenterDto()
        cc.name = "East";
        cc.id = "ccid_1";
        cc.libraryId = dto.id;
        dto.costCenters.push(cc);

        cc = new CostCenterDto()
        cc.name = "Central";
        cc.id = "ccid_2";
        cc.libraryId = dto.id;
        dto.costCenters.push(cc);
    }
    */
    vm.costCenters = [];
    if (dto.costCenters.length > 0){
        dto.costCenters.forEach(cc => {
            vm.costCenters.push(CostCenterVM.fromDto(cc));
        });
    }
    vm.resetCostCenterOrders();

    vm.items = [];
    if (dto.items){
        dto.items.forEach(itemdto => {
          const item = ItemVM.fromDto(itemdto, systemWbsTypes, systemWbses, systemCostTypes, vm.costCenters);
          item.library = vm;
          vm.items.push(item);
        });
    }

    vm.systemWbsTypes = systemWbsTypes;
    vm.systemWbses = systemWbses;
    vm.systemCostTypes = systemCostTypes;

    vm.wbsTypes = dto.workBreakdownTypeIds
        ? vm.systemWbsTypes.filter(swt => dto.workBreakdownTypeIds.includes(swt.id)).sort(wt => wt.order)
        : [];


    vm.systemWbsHierarchies =  WbsHierarchy.getHierarchiesFromWbsTypes(systemWbsTypes);

    return vm;
  }

  // Keep them just in case
  updateItemCostTypes() {
    this.itemCostTypes = [];

    this.items.forEach(item => {
      if (item.costs) {
        for (let key in item.costs) {
          const ctCode = ItemDto.removeCostCenterFromCostKey(key);
          if (!this.itemCostTypes.any(ict => ict.code === ctCode)) {
            const ct = this.systemCostTypes.firstOrDefault(sct => sct.code === ctCode);
            if (ct) {
              this.itemCostTypes.push(ct);
            }
          }
        }
      }
    });
  }

  itemUsesCostTypeById(id: string): boolean {
    return this.itemCostTypes.any(ict => ict.id === id);
  }

  itemUsesCostTypeByCode(code: string): boolean {
    return this.itemCostTypes.any(ict => ict.code === code);
  }

  private itemCostTypes: CostTypeDto[] = [];
}
