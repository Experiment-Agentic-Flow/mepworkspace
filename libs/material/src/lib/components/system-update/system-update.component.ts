
import { Material, InstallType } from '@hcworkspace/persist';
import { Joint } from '@hcworkspace/persist';
import { RestSystemService } from '@hcworkspace/persist';
import { Component, Input, EventEmitter, Output, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ConfigureMaterialView } from '@hcworkspace/persist'
import { confirm } from 'devextreme/ui/dialog';
import { MaterialViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {

  @Input() materialInstallList: MaterialViewModel[];
  @Input() isUpdate: boolean;
  @Input() configuredMaterial: ConfigureMaterialView;
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() saveChanges: EventEmitter<ConfigureMaterialView> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  isHovering: boolean; 
  systemUsed = false;
  alive = true;
  constructor(private restSystemService: RestSystemService, public sanitizer: DomSanitizer) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.isHovering = false;

  }

  ngOnInit() {

    const varconfiguredMaterial = this.configuredMaterial;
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
    this.configuredMaterial.materialJointList.push({ materialId: null, jointId: null, id: '', materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  onMaterialSelected(material: MaterialViewModel, i) {
    this.configuredMaterial.materialJointList[i].materialId = material.materialID;
    this.configuredMaterial.materialJointList[i].materialName = material.materialName;
    //devnote..will come from BD endpoint once provided
    //this.configuredMaterial.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: InstallType, i) {
    this.configuredMaterial.materialJointList[i].jointId = joint.installTypeID;
    this.configuredMaterial.materialJointList[i].jointName = joint.installType;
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
