// TODO: Rename file to reflect DTO
import { CostCenterDto } from "./costcenter";
import { ItemDto } from "./item";

export class LibraryDataDto {
    id: string;
    name: string;
    notes: string;
    workBreakdownTypeIds: string[];
    items: ItemDto[];
    costCenters: CostCenterDto[];
    isOnline: boolean;

    lastModified: Date;
    lastModifiedBy: string;
    created: Date;
    createdBy: string;
}