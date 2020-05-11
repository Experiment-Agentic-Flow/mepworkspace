import { Cost as CostVM } from "./cost";
import { Wbs as WbsVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { ItemDto } from "../../../../../twine-persist/src/lib/costlibraries/models/dto/item";
import { WbsType as WbsTypeVM } from "../../../../../work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { CostType as CostTypeVM } from "./costtype";
import { CostCenter as CostCenterVM } from "./costcenter";
import { LibraryData as LibraryDataVM } from "./librarydata"

export class Item {
    static readonly KeyCostCenterId = "costs.costCenterId";
    
    id: string;
    libraryId: string;
    library: LibraryDataVM;
    code: string;
    description: string;
    takeOffUnit: string;
    partNumber: string;
    priceCode: string;
    note: string;
    isAssemblyHeader: boolean;
    formulaId: string;
    costs: { [costTypeCode: string] : CostVM; };
    wbses: { [wbsTypeCode: string] : WbsVM; };
    
    // New/duplicated ones have id but no code
    get isNewRow() {
        return this.code == undefined;
    }
    // Newly added (true right after receiving ID)
    isNewlyAdded = false;

    pendingDelete = false;
    
    static fromDto(
        dto: ItemDto,
        systemWbsTypes: WbsTypeVM[],
        systemWbses: WbsVM[],
        systemCostTypes: CostTypeVM[],
        costCenters: CostCenterVM[]): Item {
            
        const vm = new Item();
        
        vm.code = dto.code;
        vm.description = dto.description;
        vm.formulaId = dto.formulaId;
        vm.id = dto.id;
        vm.isAssemblyHeader = dto.isAssemblyHeader;
        vm.libraryId = dto.libraryId;
        vm.note = dto.note;
        vm.partNumber = dto.partNumber;
        vm.priceCode = dto.priceCode;
        vm.takeOffUnit = dto.takeOffUnit;

        vm.costs = {};
        if (dto.costs) {
            Object.keys(dto.costs).forEach(costTypeCode => {
                const costDto = dto.costs[costTypeCode];
                //if (costDto) { 
                if (costDto && costDto.costTypeId) { // ideally there would just be no record here but for now we have a hack where we staore a record with "' as the costTypeId,pending fix to patch/remove
                    let cost = CostVM.fromDto(costDto, systemWbsTypes, systemCostTypes, costCenters);
                    if ( ! cost.costType) {
                        console.log("Cost Item for '" + costTypeCode + "' has no costType.  costTypeId is:" + costDto.costTypeId);
                        cost.costType = systemCostTypes.firstOrDefault(ct => ct.code == costTypeCode);
                        if ( cost.costType)
                            console.log("Cost Item '" + costTypeCode + "' has been reconnected with its costType.  costTypeId is:" + cost.costType);
                    }

                    vm.costs[costTypeCode] = cost;
                }
            });
        }

        //map the item's wbs assignments
        vm.wbses = {};
        if (dto.workBreakDownIds){
            Object.keys(dto.workBreakDownIds).forEach( key => {
                let wbsid = dto.workBreakDownIds[key];
                if (wbsid) { // ideally wbsid only be undefined and never "" but until we are able to patch/remove, we are stuck with this test. 
                  let wbsvm = systemWbses.find(w => w.id == wbsid);
                  vm.wbses[key] = wbsvm;
                }
            });
        }

        return vm;
    }
}