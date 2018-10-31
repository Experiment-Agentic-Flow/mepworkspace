import { Material } from './material.model';
import { Joint } from './joint.model';

export class CompleteMaterial {
    selectedMaterial: number;
    selectedJoint: number;
    materials: Material[];
    joints: Joint[];
    
}