import { RestConfigureService } from './../../services/rest-configure.service';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { Joint } from '../../models/joint.model';
import { Material } from '../../models/material.model';
import { confirm } from 'devextreme/ui/dialog';
import { Configure } from '../../models/configure.model';
import { MaterialJointView } from '../../models/materialJoint.model';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit {

  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output() saveConfiguredSystem: EventEmitter<Configure> = new EventEmitter();

  configuredSystem: Configure;
  systemSelected = false;

  material: Material[];
  joint: Joint[];
  existingConfigures: Configure[];
  constructor(private restSystemService: RestSystemService, private configureService: RestConfigureService) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.configuredSystem = new Configure();
    this.existingConfigures = new Array<Configure>();
    this.configureService.getConfigures().subscribe(loaded =>
      { if (loaded){
        this.existingConfigures = loaded;
      }
      });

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
    this.configuredSystem.materialJointList.splice(index, 1);
  }

  editSystemMaterial() {
  }

  validateCallBackSystemNotTaken(e) {
    e.isValid = true;
        const selectedSystemIndex = this.existingConfigures.findIndex(p => p.systemName === e.value);
        if ((selectedSystemIndex !== -1) && (e.value !== null)) {
            e.isValid = false;
        }
        else e.isValid = true;
    return e.isValid
  }

  onFormSubmit(e) {
    this.saveConfiguredSystem.emit(this.configuredSystem);
  }
}
