import { takeWhile } from 'rxjs/operators';

import { Material, ConfigureMaterialFacade } from '@hcworkspace/persist';
import { Joint } from '@hcworkspace/persist';
import { RestSystemService } from '@hcworkspace/persist';
import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ConfigureMaterialView } from '@hcworkspace/persist'
import { confirm } from 'devextreme/ui/dialog';


@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {

  @Input() isUpdate: boolean;
  @Input() configuredMaterial: ConfigureMaterialView;
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() saveChanges: EventEmitter<ConfigureMaterialView> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  isHovering: boolean;
  material: Material[];
  joint: Joint[];
  systemUsed = false;
  alive = true;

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
    const found = this.configuredMaterial.materialJointList.find(x => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onFormSubmit(e) {
    this.saveChanges.emit(this.configuredMaterial);
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.isHovering = false;
    //  original values were getting lost on successive edits
    //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(null);
  }

  addMaterial() {
    this.configuredMaterial.materialJointList.push({ materialId: 0, jointId: null, id: '', materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  onMaterialSelected(material: Material, i) {
    this.configuredMaterial.materialJointList[i].materialId = material.materialId;
    this.configuredMaterial.materialJointList[i].materialName = material.materialName;
    this.configuredMaterial.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, i) {
    this.configuredMaterial.materialJointList[i].jointId = joint.jointId;
    this.configuredMaterial.materialJointList[i].jointName = joint.jointName;
  }

  onColorChange(color: string) {
    this.configuredMaterial.systemColor = color;
  }

  onRemoveMaterialJointSelected(index) {
    this.configuredMaterial.materialJointList.splice(index, 1);
  }

  removeSystemMaterial() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.configuredMaterial.id);
      }
    });
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.configuredMaterial.id);
    e.isValid = result;
    return e.isValid;
  }
}
