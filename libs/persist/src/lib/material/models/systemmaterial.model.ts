import { MaterialJointView } from "./materialjoint.model";


export interface SystemMaterialView
{
    id: string;
    systemId: number;
    systemName: string;
    systemColor: string;
    sort: number;
    materialJointView: MaterialJointView[];
}
