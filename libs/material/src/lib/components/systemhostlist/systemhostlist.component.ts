import { RestSystemService } from '../../services/rest-system.service';
import { Component, OnInit, Input } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
 

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit {
 systemMaterialList: Array<SystemMaterial>;
  //materialsList: Material[];
  //jointsList: Joint[];
  //materialJoint:  [{ materialId:  -1, materialName: '',  jointId: -1, jointName: ''},
  //{ materialId:  -1, materialName: '',jointId: -1, jointName:''  } ]

  constructor(private restSystemService: RestSystemService) { 
    //this.materialsList = this.restSystemService.getMaterials();
    //this.jointsList = this.restSystemService.getJoints(); 
    this.systemMaterialList = new Array<SystemMaterial>();
    const newSystemMaterial: SystemMaterial = {
      color: '',
      selectedSystem: -1,
      materialJoint: [{ materialId: -1, materialName: '', jointId: -1, jointName: '' },
      { materialId: -1, materialName: '', jointId: -1, jointName: '' }]
    };

    const sysMat: SystemMaterial = { selectedSystem: null, color: null, materialJoint: newSystemMaterial.materialJoint };
    this.systemMaterialList.push(sysMat);
    
  }

  ngOnInit() {
  }

}
