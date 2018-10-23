import {MaterialJoint} from './materialJoint.model'
export class SystemMaterial {
    id: string;
    systemId: number;
    systemName: string;
    systemColor: string;
    materialJointView: MaterialJoint[];  
    update: boolean;

    constructor() {
        this.materialJointView = new Array<MaterialJoint>();
    }
}