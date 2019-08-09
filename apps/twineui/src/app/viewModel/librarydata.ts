// TODO: Rename file to reflect VM
import { ItemVM } from "./item";
import { WbsTypeVM } from "./wbstype";
import { CostCenterVM } from "./costcenter";
import { CostTypeVM } from "./costtype";
import { WbsVM } from "./wbs";
import { LibraryDataDto } from "../dto/librarydata";

export class LibraryDataVM {
    id: string;
    name: string;
    notes: string;
    items: ItemVM[];
    wbsTypes: WbsTypeVM[];
    costCenters: CostCenterVM[];
    systemWbsTypes: WbsTypeVM[];
    systemWbses: WbsVM[];
    systemCostTypes: CostTypeVM[];
    formulas: {id: string, name: string}[]; // not sure it this will live here or not!
    enablePricing: boolean;
    isOnline: boolean;

    lastModified: Date;
    lastModifiedBy: string;
    created: Date;

    // TODO: Remove when done sample lib
    static sampleId = "12345";
    get isSampleLib(){return this.id == LibraryDataVM.sampleId}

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
        systemCostTypes: CostTypeVM[]): LibraryDataVM {
        
        const vm = new LibraryDataVM();

        vm.id = dto.id;
        vm.name = dto.name;
        vm.notes = dto.notes;
        vm.enablePricing = dto.enablePricing;
        vm.isOnline = dto.isOnline;

        vm.lastModified = dto.lastModified;
        vm.lastModifiedBy = dto.lastModifiedBy;
        vm.created = dto.created;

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
        if (dto.enablePricing && dto.costCenters && dto.costCenters.length > 0){
            dto.costCenters.forEach(cc => {
                vm.costCenters.push(CostCenterVM.fromDto(cc));
            });
        }

        vm.items = [];
        if (dto.items){
            dto.items.forEach(itemdto => {
                vm.items.push(ItemVM.fromDto(itemdto, systemWbsTypes, systemWbses, systemCostTypes, vm.costCenters));
            });
        }

        vm.systemWbsTypes = systemWbsTypes;
        vm.systemWbses = systemWbses;
        vm.systemCostTypes = systemCostTypes;

        // sort these now so all places where a sorted set is assumed will be happy
        vm.systemCostTypes.sort((ct1, ct2) => ct1.order - ct2.order);

        vm.wbsTypes = dto.workBreakdownTypeIds 
            ? vm.systemWbsTypes.filter(swt => dto.workBreakdownTypeIds.includes(swt.id)).sort(wt => wt.order)
            : [];

        return vm;
    }
}