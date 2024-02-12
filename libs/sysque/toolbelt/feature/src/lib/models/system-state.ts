
import { CheckBoxConfig } from "libs/sysque/shared/ui/src/lib/models/check-box-config";

export class SystemState{
    systemType: SystemType
    showCategoryList=false;
    isHangerNeeded=false;
    isCableTrayClearanceNeeded = false;
    showAddFittingBtn=false;
    selectedCategory:string;
    selectedSystem:string;
    selectedPanelName:string;
    ProjectName:string;
    selectedWireFillSpecification:string;
    iscableTrayClearance=false;
    rotationRight:number;
    rotationLeft:number;
    rotationTop:number;
    rotationBottom:number;  
    checkBoxConfigs: CheckBoxConfig[]=[]  
    manageMode:boolean;
    addFittingMode:boolean;
    processFitting:boolean;
    processingEnabled:boolean;
    showNonStandard:boolean;
}

export enum SystemType{
    Panel,
    CableTray
}
