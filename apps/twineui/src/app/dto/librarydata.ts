// TODO: Rename file to reflect DTO
import { ItemDto } from "./item";
import { WbsDto } from "./wbs";
import { CostCenterDto } from "./costcenter";

export class LibraryDataDto {
    id: string;
    name: string;
    notes: string;
    workBreakdownTypeIds: string[];
    items: ItemDto[];
    wbs: WbsDto[];
    costCenters: CostCenterDto[];
    enablePricing: boolean;
    isOnline: boolean;

    lastModified: Date;
    lastModifiedBy: string;
    // TODO: createdOn?
    createdBy: string;
}