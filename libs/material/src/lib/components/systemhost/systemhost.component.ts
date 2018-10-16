import { Component, OnInit } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { RestSystemService } from '../../services/rest-system.service';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  //newSystemAddVisible: boolean;
  systemMaterialList: Array<SystemMaterial>;
  //public isEdit = true;

  constructor(private restSystemService: RestSystemService) {
    this.systemMaterialList = new Array<SystemMaterial>();
  }

  ngOnInit() {
  }

  seedNewSystemMaterial() {
   // this.newSystemAddVisible=true;
    const newSystemMaterial: SystemMaterial = {
      color: '',
      selectedSystem: -1,
      materialJoint: [{ materialId: -1, materialName: '', jointId: -1, jointName: '' },
      { materialId: -1, materialName: '', jointId: -1, jointName: '' }]
    };

    const sysMat: SystemMaterial = { selectedSystem: null, color: null, materialJoint: newSystemMaterial.materialJoint };
    this.systemMaterialList.push(sysMat);
  }
}
