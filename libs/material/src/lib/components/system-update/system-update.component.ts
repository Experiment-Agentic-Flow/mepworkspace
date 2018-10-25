import { ToastService } from '@hcworkspace/toast';
import { RestConfigureService } from './../../services/rest-configure.service';
import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';
//import { MaterialList } from '../../models/materiallist.model';
//import { JointList } from '../../models/jointList.model';
import { DomSanitizer } from '@angular/platform-browser';
import { Configure } from '../../models/configure.model';
import { confirm } from 'devextreme/ui/dialog';


@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {

  @Input() isUpdate: boolean;
  @Input() systemMaterial: SystemMaterial;
  @Output() saveChanges: EventEmitter<SystemMaterial> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();

  materialList: Material[];
  jointList: Joint[];
  
  newConfigure: Configure = {
    id: null,
    systemId: -1,
    systemName: '',
    systemColor: '',
    sort: -1,
    materialJointView: null,
    createdDate: null,
    modifiedDate: null,
    estimateId: ''
  }; //todo: this will come from reducer definition
  constructor(private restSystemService: RestSystemService, private sanitizer: DomSanitizer,
    private configureService: RestConfigureService, private toastService: ToastService) {
  }

  ngOnInit() {
    this.materialList = this.restSystemService.Materials;
    this.jointList = this.restSystemService.Joints;
  }

  onSave(e) {
    e.event.stopPropagation();
    this.saveChanges.emit(this.systemMaterial);
  }


  // saveConfigure(configure: Configure) {
  //   // container is fetching all reference data for the components
  //   this.configureService.addConfigure(configure).subscribe(data => {
  //     if(data){ 
  //       this.configureService.initSaveConfigure(data);
  //       this.isUpdate = false;
  //       return this.toastService.success("System Configuration Saved");
  //     }
  //     return this.toastService.error("Error Saving System Configuration");
  //   });
  // }

  onCancel(e) {
    e.event.stopPropagation();
    this.cancelUpdate.emit(null);
  }

  addMaterial() {
    const singleMaterialJoint = { materialId: -1, materialName: '', jointId: -1, jointName: '', base64ImageMaterial: '' };
    this.systemMaterial.materialJointView.push(singleMaterialJoint);
  }

  onMaterialSelected(material: Material, i) {
    this.systemMaterial.materialJointView[i].materialId = material.materialId;
    this.systemMaterial.materialJointView[i].materialName = material.materialName;
    this.systemMaterial.materialJointView[i].base64ImageMaterial = material.base64ImageMaterial
  }

  onJointSelected(joint: Joint, i) {
    this.systemMaterial.materialJointView[i].jointId = joint.jointId;
    this.systemMaterial.materialJointView[i].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.systemMaterial.systemColor = color;
  }

  onRemoveMaterialJointSelected(selectedMaterialJointIndex){
    this.systemMaterial.materialJointView.splice(selectedMaterialJointIndex, 1);
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.systemMaterial.id);
      }
    })
  }
}
