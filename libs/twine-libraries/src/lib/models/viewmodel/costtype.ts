import { CostTypeDto } from "@hcworkspace/twine-persist"
import { DefaultRouterStateSerializer } from "@ngrx/router-store";

export class CostType {
    // Must match server's
    static iconNames = {
        Labor: "user",
        Equipment: "equipment_cost",
        Material: "material_cost",
        Subcontractor: "hard_hat",
        Other: "other_cost"
    };

    id: string;
    code: string;
    name: string;
    order: number;
    costCategory: string;      
    iconName: string;
    lastModified: Date;
    quantityAdjustmentMethod: number;
    costAdjustmentMethod: number;
    conversionFlags: number;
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
  
    loadFromDto(dto: CostTypeDto) {
        this.id = dto.id;
        this.code = dto.code;
        this.name = dto.name;
        this.order = dto.order;
        this.iconName = dto.iconName;
        this.costCategory = dto.costCategory;      
        this.lastModified = dto.lastModified;
        this.quantityAdjustmentMethod = dto.quantityAdjustmentMethod;
        this.costAdjustmentMethod = dto.costAdjustmentMethod;
        this.conversionFlags = dto.conversionFlags;
        if (this.conversionFlags == undefined)
            this.conversionFlags = 0;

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
        dto.costCategory = this.costCategory;
        dto.lastModified = this.lastModified;
        dto.quantityAdjustmentMethod = this.quantityAdjustmentMethod;
        dto.costAdjustmentMethod = this.costAdjustmentMethod;
        dto.conversionFlags = this.conversionFlags;
        if (dto.conversionFlags == undefined)
            dto.conversionFlags = 0;
            
        Object.keys(this).forEach(key => {
             if (key.startsWith("displayName")) 
             dto[key] = this[key];
        });

        return dto;
    }

    static fromDto(dto: CostTypeDto): CostType {
        const vm = new CostType();
        vm.loadFromDto(dto);
        return vm;
    }
}
