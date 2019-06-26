import { CostVM } from "./cost";
import { WbsVM } from "./wbs";
import { ItemDto } from "../dto/item";
import { WbsTypeVM } from "./wbstype";
import { CostTypeVM } from "./costtype";
import { CostCenterVM } from "./costcenter";

export class ItemVM {
    id: string;
    libraryId: string;
    code: string;
    description: string;
    takeoffUnit: string;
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
        vm.takeoffUnit = dto.takeoffUnit;

        vm.costs = {};
        if (dto.costs) {
            Object.keys(dto.costs).forEach(costTypeCode => {
                const costDto = dto.costs[costTypeCode];
                if (costDto) {
                    vm.costs[costTypeCode] = CostVM.fromDto(costDto, systemWbsTypes, systemCostTypes, costCenters);
                }
            });
        }

        //TODO: map these also
        vm.wbses = {};

        return vm;
    }
}