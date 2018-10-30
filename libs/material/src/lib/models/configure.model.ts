import { MaterialJointView } from "./materialJoint.model";

export interface ConfigureView
{
    id: string;
    systemName: string;
    systemColor: string;
    materialJointList: MaterialJointView[]; 
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    estimateid: string;
}

export class Configure implements ConfigureView {
    id: string;
    systemName: string;
    systemColor: string;
    materialJointList: MaterialJointView[];
    createdDate: string | Date;
    modifiedDate: string | Date;
    estimateid: string;
    update: boolean; // used in app to indicate if this object is in update mode

}


