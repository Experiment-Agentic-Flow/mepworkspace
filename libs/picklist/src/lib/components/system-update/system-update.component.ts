
import { InstallType, SystemSetupViewModel } from '@hcworkspace/persist';
import { RestSystemService } from '@hcworkspace/persist';
import { Component, Input, EventEmitter, Output, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { confirm } from 'devextreme/ui/dialog';
import { MaterialViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {

  //@Input() materialInstallList: MaterialViewModel[];
  @Input() isUpdate: boolean;
  @Input() systemForEstimate: SystemSetupViewModel;
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() saveChanges: EventEmitter<SystemSetupViewModel> = new EventEmitter();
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
    const varsystemForEstimate = this.systemForEstimate;
    this.determineSystemUsed();
    // deep copy
    //this.configuredSystemCopy = JSON.parse(JSON.stringify(this.configuredSystem));
  }

  determineSystemUsed() {
    // if any of the materials are used then the system is used
    const found = this.systemForEstimate.pickLists.find(x => x.used);
    if (found !== undefined) {
      this.systemUsed = true;
    }
  }

  onFormSubmit(e) {
    this.saveChanges.emit(this.systemForEstimate);  
  }

  onCancel(e) {
    e.event.stopPropagation(); 
    this.isHovering = false;
    //  original values were getting lost on successive edits
    //  this.configuredSystem = this.configuredSystemCopy;
    this.cancelUpdate.emit(null);
  }

  addPicklist() {
    this.systemForEstimate.pickLists.push({ id: null,
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      createdDate: null,
      modifiedDate: null})
  }

  onMaterialSelected(material: MaterialViewModel, i) {
   // this.configuredMaterial.materialJointList[i].materialId = material.materialID;
   // this.configuredMaterial.materialJointList[i].materialName = material.materialName;
    //devnote..will come from BD endpoint once provided
    //this.configuredMaterial.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }


  onColorChange(color: string) {
    this.systemForEstimate.color = color;
  }

  removePicklist(index) {
    this.systemForEstimate.pickLists.splice(index, 1);
  }

  removeSystemForEstimate() {
    const result = confirm('Are you sure you want to delete this system?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteSystem.emit(this.systemForEstimate.id);
      }
    });
  }

  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.systemForEstimate.id);
    e.isValid = result;
    return e.isValid;
  }
}
