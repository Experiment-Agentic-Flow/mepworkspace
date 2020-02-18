// TODO: Move them to persist/vm?
// Estimate View/input
export class EstimateDto {
    static constraints = {
        name: { minLength: 1, maxLength: 256 }
    };

    id: string;
    name: string;
    lastModified: Date;
    lastModifiedBy: string;
    created: Date;

    isDeleted: boolean = false;
}

export class CreateEstimateDto {
    constructor(public name: string, 
        // TODO: number when TIL is ready to parse float
        public size: string,
        // TODO: Rename to unit since it's DTO's unit, not id
        public unitId: string) {}
}