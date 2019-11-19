import { CostVM } from "./cost";
import { WbsVM } from "./wbs";
import { ItemDto } from "../dto/item";
import { WbsTypeVM } from "./wbstype";
import { CostTypeVM } from "./costtype";
import { CostCenterVM } from "./costcenter";
import { LibraryDataVM } from "./librarydata"

export class ItemVM {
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

    pendingDelete = false;

    static fromDto(
        dto: ItemDto,
        systemWbsTypes: WbsTypeVM[],
        systemWbses: WbsVM[],
        systemCostTypes: CostTypeVM[],
        costCenters: CostCenterVM[]): ItemVM {
            
        const vm = new ItemVM();
        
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
                if (costDto) {
                    vm.costs[costTypeCode] = CostVM.fromDto(costDto, systemWbsTypes, systemCostTypes, costCenters);
                }
            });
        }

        //map the item's wbs assignments
        vm.wbses = {};
        if (dto.workBreakDownIds){
            Object.keys(dto.workBreakDownIds).forEach( key => {
                let wbsid = dto.workBreakDownIds[key];
                let wbsvm = systemWbses.find(w => w.id == wbsid);
                vm.wbses[key] = wbsvm;
            });
        }

        return vm;
    }
}