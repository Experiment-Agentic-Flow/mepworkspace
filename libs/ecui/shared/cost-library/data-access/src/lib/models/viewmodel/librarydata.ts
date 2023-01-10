// TODO: Rename file to reflect VM
import {
  WbsType as WbsTypeVM,
  WbsHierarchy,
  Wbs as WbsVM
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostCenter as CostCenterVM} from './costcenter';
import { Item as ItemVM } from './item';
import { CostType as CostTypeVM, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { LibraryDataDto } from '../dto/costlibraries/librarydata';
import { UnitWithCode } from "@hcworkspace/ecui/shared/units/data-access";
import { Formula } from 'libs/ecui/shared/formulas/feature/src/lib/dto/formula';
import { FlagField, RepositoryById } from '@hcworkspace/ecui/utils-common';
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";
import { ItemDto } from '../dto/costlibraries/item';
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

export class LibraryData {
  id: string;
  name: string;
  notes: string;
  items: ItemVM[];
  keyQuantityTypes: KeyQuantityType[];
  labEqDbs: LabEqDbDto[];
  labEqCrews: LabEqCrewDto[];
  labEqFleets: LabEqCrewDto[];
  labEqLaborRateTables: LabEqRateTableDto[];
  labEqEquipmentRateTables: LabEqRateTableDto[];

  // These are the available wbsTypes for this cost library, and do not include 
  // any isJobCostCategory wbsTypes (so we can stop filtering them everywhere).  Note that these
  // are proper WbsTypes and not the wbsHierarchy.  So these would be things like BNi Level 1, BNi Level 2, Uniformat Level 1, etc.
  wbsTypes: WbsTypeVM[]; 

  // These are the available wbsHierarchies for this cost library, and do not include 
  // any isJobCostCategory (so we can stop filtering them everywhere).  Note that these
  // are proper WbsHierarchies and not the WbsTypes.  So these would be things like BNi, Masterformat, etc.
  // The property wbsTypes[] of these WbsHierarchy objects will be populated with all the levels of the hierarchy, so you no longer have
  // worry about root ids and parentIds and such.  You can do things like wbsHierachy.wbsTypes.forEach() to go through
  // the level WbsTypes of that WbsHierachy.
  wbsHierarchies: WbsHierarchy[];
  
  // these are the wbsTypes that are isJobCostCatagory - which we do not support yet anyway
  jobCostCategoryWbsTypes: WbsTypeVM[];

  // these are the wbsHierarchiesthat are isJobCostCatagory - which we do not support yet anyway
  jobCostCategoryWbsHierarchies: WbsHierarchy[]; 
  
  // This is all the (non-jobcostcategory) hierarchies that *can* be assigned to this cost library - so all the system hierachies.
  // This is needed when allowing the user to add a new WbsHierachy to a cost library 
  allSelectableWbsHierarchies: WbsHierarchy[]; 
  
  costCenters: CostCenterVM[];
  systemWbses: WbsVM[];
  systemCostTypes: CostTypeVM[];
  formulas: Formula[]; // not sure it this will live here or not!
  units: UnitWithCode[];
  isOnline: boolean;
  private itemCostTypes: CostTypeDto[] = [];

  lastModified: Date;
  lastModifiedBy: string;
  created: Date;
  createdBy: string;

  static fromDto(
    dto: LibraryDataDto,
    systemWbsTypes: WbsTypeVM[],
    systemWbses: WbsVM[],
    systemCostTypes: CostTypeVM[],
    keyQuantityTypes: KeyQuantityType[],
    labEqDbs: LabEqDbDto[],
    labEqCrews: LabEqCrewDto[],
    labEqLaborRateTables: LabEqRateTableDto[],
    labEqEquipmentRateTables: LabEqRateTableDto[],
    formulas: Formula[],
    units: UnitWithCode[]
  ): LibraryData {
    const vm = new LibraryData();
    vm.formulas = formulas;
    vm.units = units;

    vm.id = dto.id;
    vm.name = dto.name;
    vm.notes = dto.notes;
    vm.isOnline = dto.isOnline;

    vm.lastModified = dto.lastModified;
    vm.lastModifiedBy = dto.lastModifiedBy;
    vm.created = dto.created;
    vm.createdBy = dto.createdBy;

    if (!dto.costCenters) 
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
    if (dto.costCenters.length > 0) {
      dto.costCenters.forEach(cc => {
        vm.costCenters.push(CostCenterVM.fromDto(cc));
      });
    }
    vm.resetCostCenterOrders();

    const wbsRepository = new RepositoryById<WbsVM>();
    if (systemWbses)
      systemWbses.forEach(wi => wbsRepository.add(wi));
    const wbsTypeRepository = new RepositoryById<WbsTypeVM>();
    if (systemWbsTypes)
      systemWbsTypes.forEach(wt => wbsTypeRepository.add(wt));

    vm.items = [];
    if (dto.items) {
      dto.items.forEach(itemdto => {
        const item = ItemVM.fromDto(itemdto, wbsTypeRepository, wbsRepository, systemCostTypes, vm.costCenters);
        //item.library = vm;
        vm.items.push(item);
      });
    }

    vm.systemWbses = systemWbses ?? [];
    vm.systemCostTypes = systemCostTypes ?? [];
    vm.keyQuantityTypes = keyQuantityTypes ?? [];
    vm.labEqCrews = labEqCrews ?? [];
    vm.labEqDbs = labEqDbs ?? [];
    vm.labEqCrews = labEqCrews ?? [];
    vm.labEqLaborRateTables = labEqLaborRateTables ?? [];
    vm.labEqEquipmentRateTables = labEqEquipmentRateTables ?? [];

    // TODO: remove this temp code when we have displayNameConversionUnit established
    vm.systemCostTypes.forEach(ct => {
        if (ct.costCategory === "labor" || ct.costCategory === "equipment" || ct.costCategory === "subcontractor")
            ct.displayNameConversionUnit = "Productivity Unit";
    })

    vm.wbsTypes = dto.workBreakdownTypeIds
      ? systemWbsTypes.filter(swt => dto.workBreakdownTypeIds.includes(swt.id)).sort(wt => wt.order)
      : [];

    vm.jobCostCategoryWbsTypes = vm.wbsTypes.filter(wt => wt.isJobCostCategory);
    vm.wbsTypes = vm.wbsTypes.filter(wt => ! wt.isJobCostCategory);
  
    vm.wbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypes(systemWbsTypes, dto.workBreakdownTypeIds);
    vm.jobCostCategoryWbsHierarchies = vm.wbsHierarchies.filter(wh => wh.isJobCostCategory);
    if (vm.jobCostCategoryWbsHierarchies.length)
        vm.wbsHierarchies = vm.wbsHierarchies.filter(wh => ! wh.isJobCostCategory);

    vm.allSelectableWbsHierarchies = WbsHierarchy.getHierarchiesFromWbsTypes(systemWbsTypes).filter(wh => ! wh.isJobCostCategory);

    return vm;
  }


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

  addWbsHierarchy(wbsHierarchy: WbsHierarchy) {
    // NOTE: Because of the way the ChipPanel handles binding, we need to replace
    // the array in order for it to update.  Should probably fix the ChipPanel to
    // handle it better at a later date.
    let duplicate: WbsHierarchy[];
    if (this.wbsHierarchies) {
        duplicate = this.wbsHierarchies.slice();
        duplicate.push(wbsHierarchy);
        this.wbsHierarchies = duplicate.sort(wh => wh.order);
    }
    
    if (this.allSelectableWbsHierarchies) {
        duplicate = this.allSelectableWbsHierarchies.slice();
        duplicate.push(wbsHierarchy);
        this.allSelectableWbsHierarchies = duplicate.sort(wh => wh.order);
    }
    if (this.wbsTypes) {
        const duplicateWbsTypes = this.wbsTypes.slice();
        wbsHierarchy.wbsTypes.forEach(wt => {
            duplicateWbsTypes.push(wt);
        });

        this.wbsTypes = duplicateWbsTypes.sort(wt => wt.order);
    }
  }

  // Keep them just in case
  updateItemCostTypes() {
    this.itemCostTypes = [];

    this.items.forEach(item => {
      if (item.costs) {
        for (const key in item.costs) {
          if(key) {
          const ctCode = ItemDto.removeCostCenterFromCostKey(key);
          if (!this.itemCostTypes.any(ict => ict.code === ctCode)) {
            const ct = this.systemCostTypes.firstOrDefault(sct => sct.code === ctCode);
            if (ct) {
              this.itemCostTypes.push(ct);
            }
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
}
