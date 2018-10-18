import {MaterialJoint} from './materialJoint.model'
export class SystemMaterial {
    selectedSystemId: number;
    selectedSystemName: string;
    color: string;
    materialJoint: MaterialJoint[];
    showBanner: boolean;
}