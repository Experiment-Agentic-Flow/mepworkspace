import { Guid } from "guid-typescript";

// TODO: Move them to persist/vm?
// Estimate View/input
export class EstimateDto {
    static constraints = {
        // TODO: Confirm
        name: { minLength: 3, maxLength: 150 }
    };

    id: string;
    name: string;
    lastModified: Date;
    lastModifiedBy: string;
    created: Date;

    // These are for w/o real client
    // TODO: Remove when ready
    isDeleted?: boolean = false;
    constructor(name: string, lastModifiedBy: string, lastModified: Date) {
        this.id = Guid.create().toString();
        this.name = name;
        this.lastModifiedBy = lastModifiedBy;
        this.lastModified = lastModified;
    }
}

export class CreateEstimateDto {
    constructor(public name: string, 
        // TODO: number when TIL is ready to parse float
        public size: string,
        // TODO: Rename to unit since it's DTO's unit, not id
        public unitId: string) {}
}