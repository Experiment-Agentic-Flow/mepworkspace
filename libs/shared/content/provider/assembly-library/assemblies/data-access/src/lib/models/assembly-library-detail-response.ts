import { AssemblyCategory } from "@hcworkspace/data-models/estimate-models";

export interface AssemblyLibraryDetailResponse {
    id: string;
    description: string;
    listId: string;
    created: Date;
    modified: Date;
    assemblyType?: string;
    assemblyCategory?: AssemblyCategory
}