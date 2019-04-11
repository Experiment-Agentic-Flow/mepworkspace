import { DivisionDto } from "../common/dto/Division";

export interface DivisionPartUpdator {
    update: () => void;
}

export class Division {

    isLocked: boolean;
    constructor(source?: DivisionDto) {

        if (source)
            Object.assign(this, source);
    }

    id: number;
    name: string;
    sortOrder: number;
    streetAddress: string;
    locality: string;
    region: string;
    postalCode: string;
    country: string;
    email: string;
    isDefault?: boolean;

    pendingDelete?: boolean = false;
    pendingDuplicate?: boolean = false;
    queuedChanges: DivisionPartUpdator[] = [];

    get isNewDivision(): boolean {
        return this.id == undefined;
    }

    // TODO: Might be able to just make this an extension method. Object.To<T>();
    toDto(): DivisionDto {
        let dto = new DivisionDto();
        dto.id = this.id;
        dto.name = this.name;
        dto.email = this.email;
        dto.region = this.region;
        dto.locality = this.locality;

        return dto;
    }


}
