import { CostCenterDto } from "../dto/costcenter";

export class CostCenterVM {
    id: string;
    libraryId: string;
    name: string;    
    order: number;
    selected: boolean = false;

    static fromDto(dto: CostCenterDto): CostCenterVM {
        const vm = new CostCenterVM();
        vm.id = dto.id;
        vm.name = dto.name;
        vm.libraryId = dto.libraryId;
        vm.selected = true;

        return vm;
    }
}