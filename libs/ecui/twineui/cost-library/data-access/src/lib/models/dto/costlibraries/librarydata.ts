// TODO: Rename file to reflect DTO
import { ItemDto, CostCenterDto } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { WbsDto } from "@hcworkspace/ecui/work-breakdown-structures/data-access";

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