// TODO: Rename file to reflect VM
import { ItemVM } from "./item";
import { WbsTypeVM } from "./wbstype";
import { WbsHierarchyVM as WbsHierarchy } from "./wbshierarchy";
import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";
import { LibraryDataDto } from "../dto/librarydata";
import { ItemDto } from "../dto/item";
import { CostTypeDto } from "../dto/costtype";
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";

export class LibraryDataVM {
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
        units: UnitDto[]): LibraryDataVM {
        
        const vm = new LibraryDataVM();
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

export const staticData: any[] = [{
  id:1,
  icon: "gfgfdgd",
  code: 123,
  name: "Raj",
  unit: "sqft"
},{
  id:2,
  icon: "gfgfdgd",
  code: 124,
  name: "Sathya",
  unit: "each"
},{
  id:3,
  icon: "gfgfdgd",
  code: 125,
  name: "Dinesh",
  unit: "m"
},{
  id:4,
  icon: "gfgfdgd",
  code: 126,
  name: "Vijay",
  unit: "sqft"
},{
  id:5,
  icon: "gfgfdgd",
  code: 127,
  name: "Vasi",
  unit: "cm"
}];