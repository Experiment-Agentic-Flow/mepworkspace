import { Part } from "../../material/models/configureitem.model";


// export class PartView {
//     id: string;
//     partName: string;  
// }


// export class PickListView {
//     id: string;
//     picklistName: string;
//     partview: PartView[];
//     createdDate: Date | string | null;
//     modifiedDate: Date | string | null; 
//     update: boolean; // used in app to indicate if this object is in update mode
// }


// export class SystemView {
//     id: string;
//     systemName: string;  
//     systemColor: string;
//     UOM: string;
//     picklist: PickListView[];
//     estimateid: string;
//     context: string;
//     createdDate: Date | string | null;
//     modifiedDate: Date | string | null;   
// }

export interface SystemViewModel
{
    id: string;
    context: string;
    publish: boolean;
    estimateId: string;
    name: string;
    color: string;
    uom: string;
    pickLists: PickListViewModel[];
    createdDate: Date | string | null;
}


export interface PickListViewModel
{
    id: string;
    context: string;
    name: string;
    used: boolean;
    imageBase64: string;
    estimateId: string;
    parts: Part[];
    //update: boolean; // used in app to indicate if this object is in update mode
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
}

// export interface Part //partviewmodel matches up to hardware domain object
// {
//     id: string;
//     fittingDetail: FittingDetail;
//     fittingMetaData: Fitting;
// }	