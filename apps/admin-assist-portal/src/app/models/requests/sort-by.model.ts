import { SortDirectionEnum } from "../enums/sort-direction.enum";

export interface SortBy {
    property: string;
    direction: SortDirectionEnum;
}