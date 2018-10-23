//import {MaterialList} from './materiallist.model';
//import {JointList} from './jointList.model';
import { Material } from './material.model';
import { Joint } from './joint.model';

export class CompleteMaterial {
    selectedMaterial: number;
    selectedJoint: number;
    materials: Material[];
    joints: Joint[];
    
}