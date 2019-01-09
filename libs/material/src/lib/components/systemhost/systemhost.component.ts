import { ConfigureMaterialView, EnvironmentEnum } from '@hcworkspace/persist';
import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { RestSystemService } from '@hcworkspace/persist';
import { System } from '@hcworkspace/persist';
import { Joint } from '@hcworkspace/persist';
import { Material } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';

import { MaterialJointView } from '@hcworkspace/persist';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;

  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveConfiguredMaterial: EventEmitter<ConfigureMaterialView> = new EventEmitter();

  configuredMaterialSystem: ConfigureMaterialView;
  systemSelected = false;

  material: Material[];
  joint: Joint[];
  context: string = EnvironmentEnum.estimate;
  constructor(private restSystemService: RestSystemService) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.configuredMaterialSystem = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      context: null,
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
    this.configuredMaterialSystem.id = system.id;//this is the TENANT id
    this.configuredMaterialSystem.systemName = system.name;
    this.configuredMaterialSystem.systemColor = "#ff0000";//a default color
    this.configuredMaterialSystem.context = this.context;
    const target = this.restSystemService.ConfigureMaterialList.find(x => x.id === system.id);
    if (target !== undefined) {
      this.configuredMaterialSystem.systemColor = system.color;
      this.configuredMaterialSystem.materialJointList = target.materialJointList;
      this.configuredMaterialSystem.materialJointList.forEach(x => {
        x.base64ImageMaterial = this.restSystemService.Materials[x.materialId].base64ImageMaterial;
      })
    }
    else {
      this.configuredMaterialSystem.materialJointList = new Array<MaterialJointView>();
    }
    this.systemSelected = true;
  }

  onMaterialSelected(material: Material, index) {
    this.configuredMaterialSystem.materialJointList[index].materialId = material.materialId;
    this.configuredMaterialSystem.materialJointList[index].materialName = material.materialName;
    this.configuredMaterialSystem.materialJointList[index].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, index) {
    this.configuredMaterialSystem.materialJointList[index].jointId = joint.jointId;
    this.configuredMaterialSystem.materialJointList[index].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.configuredMaterialSystem.systemColor = color;
  }

  addMaterial() {
    this.configuredMaterialSystem.materialJointList.push({ materialId: 0, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.cancelSystemEdit.emit(null);
      }
    });
  }

  onRemoveMaterialJointSelected(index) {
    //devnote: it's not persisted to state yet, so
    //can just take it out of list
    this.configuredMaterialSystem.materialJointList.splice(index, 1);
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.configuredMaterialSystem.id);
    e.isValid = result;
    return e.isValid;
  }

  onFormSubmit(e) {
    this.saveConfiguredMaterial.emit(this.configuredMaterialSystem);
  }
}
