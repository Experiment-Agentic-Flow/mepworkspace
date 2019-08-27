import { Guid } from "guid-typescript";

// TODO: Move them to persist/vm?
// Estimate View/input
export class EstimateDto {
    // Still right?
    static constraints = {
        name: {minLength: 3, maxLength: 100}
    };
    id: string;

    // These are for w/o real client
    isDeleted?: boolean = false;
    constructor(public name: string,
        public owner: string,
        // TODO: Date
        public lastModified: string) {
        this.id = Guid.create().toString();
    }
}

export class CreateEstimateDto {
    constructor(public name: string, 
        public size: string, // TODO: number
        public unitId: string) {}
}