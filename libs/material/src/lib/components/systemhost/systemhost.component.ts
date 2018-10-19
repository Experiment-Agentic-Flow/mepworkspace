import { MaterialList } from './../../models/materiallist.model';
import { MaterialJoint } from './../../models/materialjoint.model';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { JointList } from '../../models/jointList.model';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {

  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<SystemMaterial> = new EventEmitter();

  selectedSystemMaterial: SystemMaterial;
  systemSelected = false;

  materialList: MaterialList[];
  jointList: JointList[];

  // materialsJoints: Array<MaterialJoint>;

  constructor(private restSystemService: RestSystemService) {
    this.selectedSystemMaterial = new SystemMaterial();
  }

  ngOnInit() {
    this.loadMaterials();
    this.loadJoints();
  }

  loadMaterials() {
    this.materialList = this.restSystemService.Materials;
  }

  loadJoints() {
    this.jointList = this.restSystemService.Joints;
  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSave() {
    this.saveSystemMaterial.emit(this.selectedSystemMaterial);
  }

  onSystemSelected(system: System) {
    const target = this.restSystemService.SystemMaterialList.find(x => x.systemId === system.id);
    this.selectedSystemMaterial = target;
    this.systemSelected = true;

  }

  onMaterialSelected(material: MaterialList, index) {
    this.selectedSystemMaterial.materialJointView[index].materialId = material.materialId;
    this.selectedSystemMaterial.materialJointView[index].materialName = material.materialName;
  }

  onJointSelected(joint: JointList, index) {
    this.selectedSystemMaterial.materialJointView[index].jointId = joint.jointId;
    this.selectedSystemMaterial.materialJointView[index].jointName = joint.jointName;
  }

  addMaterial() {

  }

  removeSystemMaterial() {

  }

  editSystemMaterial() {

  }
}
