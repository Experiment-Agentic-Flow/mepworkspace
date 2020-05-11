import { CostCenterDto } from "../../../../../twine-persist/src/lib/costcenters/models/dto/costcenter";

export class CostCenter {
    id: string;
    libraryId: string;
    name: string;    
    order: number;

    static fromDto(dto: CostCenterDto): CostCenter {
        const vm = new CostCenter();
        vm.id = dto.id;
        vm.name = dto.name;
        vm.libraryId = dto.libraryId;

        return vm;
    }
}