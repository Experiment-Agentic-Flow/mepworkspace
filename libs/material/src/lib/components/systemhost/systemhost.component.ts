import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { Joint } from '../../models/joint.model';
import { Material } from '../../models/material.model';
import { confirm } from 'devextreme/ui/dialog';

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

  material: Material[];
  joint: Joint[];

  constructor(private restSystemService: RestSystemService) {
    this.selectedSystemMaterial = new SystemMaterial();
     
  }

  ngOnInit() {
    this.loadMaterials();
    this.loadJoints();
  }

  loadMaterials() {
    this.material = this.restSystemService.Materials;
  }

  loadJoints() {
    this.joint = this.restSystemService.Joints;
  }

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  // onSave() {
  //   this.saveSystemMaterial.emit(this.selectedSystemMaterial);
  // }

  onSystemSelected(system: System) {
    const target = this.restSystemService.SystemMaterialList.find(x => x.systemId === system.id);
    if (target !== undefined) {
      // it'll be undefined on a new system
      this.selectedSystemMaterial = target;
    }
    else {
      this.selectedSystemMaterial = new SystemMaterial();

      const nextId = Math.max.apply(Math, this.restSystemService.SystemMaterialList.map(function (c) { return c.id; })) + 1;
      this.selectedSystemMaterial.id = nextId;
      this.selectedSystemMaterial.systemColor= "red";
      this.selectedSystemMaterial.systemName = system.name;
    }
    this.systemSelected = true;

  }

  onMaterialSelected(material: Material, index) {
    this.selectedSystemMaterial.materialJointView[index].materialId = material.materialId;
    this.selectedSystemMaterial.materialJointView[index].materialName = material.materialName;
    this.selectedSystemMaterial.materialJointView[index].base64ImageMaterial = material.base64ImageMaterial;
  }

  onJointSelected(joint: Joint, index) {
    this.selectedSystemMaterial.materialJointView[index].jointId = joint.jointId;
    this.selectedSystemMaterial.materialJointView[index].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.selectedSystemMaterial.systemColor = color;
  }

  addMaterial() {
    const singleMaterialJoint = { materialId: null, materialName: null, jointId: null, jointName: null, base64ImageMaterial: null };
    this.selectedSystemMaterial.materialJointView.push(singleMaterialJoint);
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.cancelSystemEdit.emit(null);
      }
    })
  }

  onRemoveMaterialJointSelected(selectedMaterialJointIndex){
    this.selectedSystemMaterial.materialJointView.splice(selectedMaterialJointIndex, 1);
  }

  editSystemMaterial() {

  }

  onFormSubmit(e){
    this.saveSystemMaterial.emit(this.selectedSystemMaterial);
  }
}
