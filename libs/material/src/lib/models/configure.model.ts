import {MaterialJoint} from './materialJoint.model'
export class Configure {
    id: string;
    systemId: number;
    systemName: string;
    systemColor: string;
    sort: number;
    materialJointView: MaterialJoint[];  
    createdDate: Date;
    modifiedDate: Date;
    estimateId: string;
    //update: boolean;

}
/*
public string Id { get; set; }
public int SystemId { get; set; }
public string SystemName { get; set; }
public string SystemColor { get; set; }
public int Sort { get; set; }
public List<MaterialJointView> MaterialJointView { get; set; } = new List<MaterialJointView>();
public DateTime? CreatedDate { get; set; }
public DateTime? ModifiedDate { get; set; }
public string Estimateid { get; set; }
*/