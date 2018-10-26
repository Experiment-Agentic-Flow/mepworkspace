import { RestConfigureService } from './../../services/rest-configure.service';
import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';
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
  @Input() configuredSystem: Configure;

  @Output() saveChanges: EventEmitter<Configure> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();

  material: Material[];
  joint: Joint[];
  
  constructor(private restSystemService: RestSystemService, public sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.material = this.restSystemService.Materials;
    this.joint = this.restSystemService.Joints;
  }

  // onSave(e) {
  //   e.event.stopPropagation();
  //   this.saveChanges.emit(this.systemMaterial);
  // }

  onFormSubmit(e){
    this.saveChanges.emit(this.configuredSystem);
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.cancelUpdate.emit(null);
  }

  addMaterial() {
    this.configuredSystem.materialJointList.push( { materialId: -1, jointId: -1, id: '', materialName: '', base64ImageMaterial: '', jointName: ''});
  }

  onMaterialSelected(material: Material, i) {
    this.configuredSystem.materialJointList[i].materialId = material.materialId;
    this.configuredSystem.materialJointList[i].materialName = material.materialName;
    this.configuredSystem.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, i) {
    this.configuredSystem.materialJointList[i].jointId = joint.jointId;
    this.configuredSystem.materialJointList[i].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.configuredSystem.systemColor = color;
  }

  onRemoveMaterialJointSelected(index){
    this.configuredSystem.materialJointList.splice(index, 1);
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.configuredSystem.id);
      }
    })
  }
}
