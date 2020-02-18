// TODO: Move them to persist/vm?
// Estimate View/input
export class EstimateDto {
    static constraints = {
        name: { minLength: 1, maxLength: 256 }
    };

    id: string;
    name: string;
    createdDate: Date;
    modifiedDate: Date;

    isDeleted: boolean = false;
    // Stores lastModifiedBy for now since TruEst doesn't have it
    estimatorName: string;
    // TODO: Ask TruEst to add it?
    //lastModifiedBy: string;

    customPayload: string;
}

export class CreateEstimateDto {
    constructor(
        public userName: string,
        public name: string, 
        // TODO: number when TIL is ready to parse float
        public size: string,
        // TODO: Rename to unit since it's DTO's unit, not id
        public unitId: string) {}
}