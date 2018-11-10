import { Component, Input, EventEmitter, Output, OnInit, ViewChild } from '@angular/core';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';
import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { DomSanitizer } from '@angular/platform-browser';
//import { Configure } from '../../models/configure.model';
//import { Configure } from '../../+state/configure.reducer'
import { Configure } from '@hcworkspace/persist'
import { confirm } from 'devextreme/ui/dialog';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {

  @Input() isUpdate: boolean;
  @Input() configuredSystem: Configure;
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() saveChanges: EventEmitter<Configure> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  isHovering: boolean;
  material: Material[];
  joint: Joint[];
  systemUsed = false;
  //configuredSystemCopy: Configure;
  constructor(private restSystemService: RestSystemService, public sanitizer: DomSanitizer) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.isHovering = false;

  }

  ngOnInit() {
    // if the data isn't there go get it
    if (this.restSystemService.Materials === undefined) {
      this.material = this.restSystemService.Materials;
    }
    else {
      this.restSystemService.getMaterials().subscribe(data => {
        this.material = data;
      });
    }
    if (this.restSystemService.Joints === undefined) {
      this.joint = this.restSystemService.Joints;
    }
    else {
      this.restSystemService.getJoints().subscribe(data => {
        this.joint = data;
      })
    }

    this.determineSystemUsed();
    // deep copy
    //this.configuredSystemCopy = JSON.parse(JSON.stringify(this.configuredSystem));
  }

  determineSystemUsed() {
    // if any of the materials are used then the system is used
    const found = this.configuredSystem.materialJointList.find(x => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onFormSubmit(e) {
    this.saveChanges.emit(this.configuredSystem);
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.isHovering = false;
  //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(null);
  }

  addMaterial() {
    this.configuredSystem.materialJointList.push({ materialId: null, jointId: null, id: '', materialName: null, base64ImageMaterial: null, jointName: null, used: false });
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

  onRemoveMaterialJointSelected(index) {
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

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.configuredSystem.id);
    e.isValid = result;
    return e.isValid;
  }
}
