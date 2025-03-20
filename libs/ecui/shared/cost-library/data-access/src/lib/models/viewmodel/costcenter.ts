import { CostCenterDto } from "@hcworkspace/ecui/shared/cost-library/data-access";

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

    static removeCostCenterFromCostKey(key: string): string {
        const tokens = key.split('@');
        return tokens[0];
    }    
}
