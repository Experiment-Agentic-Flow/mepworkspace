// TODO: Move them to persist/vm?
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
        // TODO: Use number when TIL is ready to parse float
        size: string,
        // TODO: Rename to unit since it's DTO's unit, not id
        unitId: string) {
            this.customPayload = JSON.stringify({projectSize: size, unitId: unitId});
        }
}