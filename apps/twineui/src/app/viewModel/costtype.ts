import { CostTypeDto } from "../dto/costtype"

export class CostTypeVM {
    // Must match server's
    static iconNames = {
        Labor: "labor",
        Equipment: "equipment_cost",
		Material: "material_cost",
		Subcontractor: "subcontractor",
		Other: "other_cost"
    };

    id: string;
    code: string;
    name: string;
    order: number;
    iconName: string;
    lastModified: Date;
    quantityAdjustmentMethod: number;
    costAdjustmentMethod: number;
    displayNameCode: string;
    displayNameConversion: string;
    displayNameConversionAdjusted: string;
    displayNameQuantity: string;
    displayNameQuantityAdjustment: string;
    displayNameQuantityAdjustmentMethod: string;
    displayNameQuantityAdjusted: string;
    displayNameUnit: string;
    displayNameRate: string;
    displayNameCostAdjustment: string;
    displayNameCostAdjustmentMethod: string;
    displayNameRateAdjusted: string;
    displayNameUnitCost: string;
    displayNameUnitCostAdjusted: string;
    displayNameTotal: string;
    displayNameTotalAdjusted: string;
    displayNameGrossUnitCost: string;
    displayNameGrossTotal: string;
    isDeleted?: boolean;

    isLocked?: boolean;
    pendingDelete?: boolean = false;
    pendingDuplicate?: boolean = false;

    get isNewCostType(): boolean {
        return this.id == undefined;
    }

    loadFromDto(dto: CostTypeDto) {
        this.id = dto.id;
        this.code = dto.code;
        this.name = dto.name;
        this.order = dto.order;
        this.iconName = dto.iconName;
        this.lastModified = dto.lastModified;
        this.quantityAdjustmentMethod = dto.quantityAdjustmentMethod;
        this.costAdjustmentMethod = dto.costAdjustmentMethod;
        Object.keys(dto).forEach(key => {
             if (key.startsWith("displayName")) 
                this[key] = dto[key];
        });
        this.isDeleted = dto.isDeleted;
    }

    toDto(): CostTypeDto {
        const dto = new CostTypeDto();
        dto.id = this.id;
        dto.code = this.code;
        dto.name = this.name;
        dto.order = this.order;
        dto.iconName = this.iconName;
        dto.lastModified = this.lastModified;
        dto.quantityAdjustmentMethod = this.quantityAdjustmentMethod;
        dto.costAdjustmentMethod = this.costAdjustmentMethod;
        Object.keys(this).forEach(key => {
             if (key.startsWith("displayName")) 
             dto[key] = this[key];
        });

        return dto;
    }
    
    static fromDto(dto: CostTypeDto): CostTypeVM {
        const vm = new CostTypeVM();
        vm.loadFromDto(dto);
        return vm;
    }
}