import { Configure } from '@hcworkspace/persist';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { System } from '../../../../../persist/src/lib/material/models/system.model';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { confirm } from 'devextreme/ui/dialog';

import { MaterialJointView } from '../../../../../persist/src/lib/material/models/materialjoint.model';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;

  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveConfiguredSystem: EventEmitter<Configure> = new EventEmitter();

  configuredSystem: Configure;
  systemSelected = false;

  material: Material[];
  joint: Joint[];
  constructor(private restSystemService: RestSystemService) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.configuredSystem = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: false // used in app to indicate if this object is in update mode
    }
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

  onSystemSelected(system: System) {

    this.configuredSystem.systemName = system.name;
    this.configuredSystem.systemColor = "red";

    const target = this.restSystemService.SystemMaterialList.find(x => x.systemId === system.id);
    if (target !== undefined) {
      this.configuredSystem.systemColor = system.color;
      this.configuredSystem.materialJointList = target.materialJointView;
      this.configuredSystem.materialJointList.forEach(x => {
        x.base64ImageMaterial = this.restSystemService.Materials[x.materialId].base64ImageMaterial;
      })
    }
    else {
      this.configuredSystem.materialJointList = new Array<MaterialJointView>();
    }
    this.systemSelected = true;
  }

  onMaterialSelected(material: Material, index) {
    this.configuredSystem.materialJointList[index].materialId = material.materialId;
    this.configuredSystem.materialJointList[index].materialName = material.materialName;
    this.configuredSystem.materialJointList[index].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, index) {
    this.configuredSystem.materialJointList[index].jointId = joint.jointId;
    this.configuredSystem.materialJointList[index].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.configuredSystem.systemColor = color;
  }

  addMaterial() {
    this.configuredSystem.materialJointList.push({ materialId: null, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.cancelSystemEdit.emit(null);
      }
    })
  }

  onRemoveMaterialJointSelected(index) {
    //devnote: it's not persisted to state yet, so
    //can just take it out of list
    this.configuredSystem.materialJointList.splice(index, 1);
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.configuredSystem.id);
    e.isValid = result;
    return e.isValid;
  }

  onFormSubmit(e) {
    this.saveConfiguredSystem.emit(this.configuredSystem);
  }
}
