import { Pagination } from "./pagination.model";
import { SortBy } from "./sort-by.model";
import { TextFilterReferences } from "./text-filter-references.model";

export interface SearchDistributorBranches {
    pagination: Pagination;
    sortBy: SortBy;
    companyType: string;
    companyStatus: string;
    companyHierarchyLevel: string;
    textFilterReferences: Array<TextFilterReferences>;
}