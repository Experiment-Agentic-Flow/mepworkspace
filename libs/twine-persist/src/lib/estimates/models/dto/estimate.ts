// Estimate View/input
export class MEPEstimateDto {
    static constraints = {
        name: { minLength: 1, maxLength: 256 },
        size: { maxLength: 18 }
    };

    id: string;
    name: string;
    createdDate: Date;
    modifiedDate: Date;

    isDeleted: boolean = false;
    // Stores lastModifiedBy for now since Manta's doesn't have it
    estimatorName: string;
    // TODO: Ask them to add it?
    //lastModifiedBy: string;

    customPayload: string;
    // TODO: Project size and unit for above?
}

export class CreateMEPEstimateDto {
    customPayload: string;

    constructor(
        public estimatorName: string,
        public name: string, 
        size: number,
        // It's DTO's unit
        unit: string) {
        
        const payload = new MEPEstimateCustomPayload(size, unit);
        this.customPayload = payload.toString();
    }
}

export class MEPEstimateCustomPayload {
    attributeWbsTypeIds: string[];
    
    constructor(public projectSize: number = 0, public projectUnit: string = "") {
        
    }

    static fromString(payloadString: string): MEPEstimateCustomPayload {
        const json = JSON.parse(payloadString);
        const payload = new MEPEstimateCustomPayload();
        if (typeof json.projectSize === "number") {
            payload.projectSize = json.projectSize
        } else if (typeof json.projectSize === "string") {
            // fix wrong type 
            payload.projectSize = parseFloat(json.projectSize);
        }

        if (typeof json.projectUnit === "string") {
            payload.projectUnit = json.projectUnit
        } else if (typeof json.unitId === "string") { 
            // fix wrong name 
            payload.projectUnit = json.unitId
        }

        if (json.attributeWbsTypeIds) {
            payload.attributeWbsTypeIds = json.attributeWbsTypeIds;
        }

        return payload;
    }

    toString(): string {
        return JSON.stringify({projectSize: this.projectSize, projectUnit: this.projectUnit, attributeWbsTypeIds: this.attributeWbsTypeIds})
    }
}