import { MaterialJoint } from './../../models/materialjoint.model';
import { Joint } from './../../models/joint.model';
import { Material } from './../../models/material.model';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {

  systemSelected = false;

      

  @Input()
  isEdit: boolean;

  @Output()
  cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  
  materialList: Material[];
  jointList: Joint[];

  materialsJoints: Array<MaterialJoint>;

  //newSystemAddVisible: boolean;
  // systemMaterialList: Array<SystemMaterial>;
  // public isEdit = true;

  constructor(private restSystemService: RestSystemService) {
    // this.systemMaterialList = new Array<SystemMaterial>();
  }

  ngOnInit() {
    this.materialList = this.restSystemService.getMaterials();
    this.jointList = this.restSystemService.getJoints();
  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSystemSelected(event) {
    this.systemSelected = true;
    const selectedId = (event as System).id;
    console.log('selected Id: ' + selectedId);
    console.log('system selected -- load materials and JOINTS');

    this.materialsJoints = new Array<MaterialJoint>();

    const mj1: MaterialJoint = new MaterialJoint();
    mj1.jointId = 1;
    mj1.materialId = 1;
    this.materialsJoints.push(mj1);

    const mj2: MaterialJoint = new MaterialJoint();
    mj2.jointId = 2;
    mj2.materialId = 2;
    this.materialsJoints.push(mj2);
  }

  addMaterial() {

  }

  removeSystemMaterial() {

  }

  editSystemMaterial() {

  }

  seedNewSystemMaterial() {
   // this.newSystemAddVisible=true;
    const newSystemMaterial: SystemMaterial = {
      color: '',
      selectedSystem: -1,
      materialJoint: [{ materialId: -1, materialName: '', jointId: -1, jointName: '' },
      { materialId: -1, materialName: '', jointId: -1, jointName: '' }]
    };

    // const sysMat: SystemMaterial = { selectedSystem: null, color: null, materialJoint: newSystemMaterial.materialJoint };
    // this.systemMaterialList.push(sysMat);
  }
}
