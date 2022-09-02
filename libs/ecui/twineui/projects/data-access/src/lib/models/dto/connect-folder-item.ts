import { ProjectItemTypes } from './project-item-types';

export class ConnectFolderItem
{
    id: string;
    name: string;
    // Optional; stored in DB since TC doesn't store
    description: string;
    itemType: ProjectItemTypes;

    modifiedBy: string;
    modifiedById: string;
    modifiedOn: Date;

    createdBy: string;
    createdOn: Date;
    
    // For EstimateFolder only
    //public int EstimateId { get; set; }
    //public string EstimateName { get; set; }
}