import { CostCenterDto } from "../dto/costcenter";

export class CostCenterVM {
    id: string;
    libraryId: string;
    name: string;    
    order: number;
    isSelected: boolean = true;

    static fromDto(dto: CostCenterDto): CostCenterVM {
        const vm = new CostCenterVM();
        vm.id = dto.id;
        vm.name = dto.name;
        vm.libraryId = dto.libraryId;

        return vm;
    }
}