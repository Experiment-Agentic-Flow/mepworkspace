// TODO: Rename file to reflect DTO
import { WbsDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { CostCenterDto } from "./costcenter";
import { ItemDto } from "./item";

export class LibraryDataDto {
    id: string;
    name: string;
    notes: string;
    workBreakdownTypeIds: string[];
    items: ItemDto[];
    wbs: WbsDto[];
    costCenters: CostCenterDto[];
    isOnline: boolean;

    lastModified: Date;
    lastModifiedBy: string;
    created: Date;
    createdBy: string;
}