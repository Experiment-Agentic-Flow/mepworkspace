import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';
import { DomSanitizer } from '@angular/platform-browser';
import { Configure } from '../../models/configure.model';
import { confirm } from 'devextreme/ui/dialog';
import { RestConfigureService } from '../../services/rest-configure.service';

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
  systemUsed = false;
  existingConfigures: Configure[];

  constructor(private restSystemService: RestSystemService, private configureService: RestConfigureService,
    public sanitizer: DomSanitizer) {
    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.configuredSystem = new Configure();
    this.existingConfigures = new Array<Configure>();
    this.configureService.getConfigures().subscribe(loaded => {
      if (loaded) {
        this.existingConfigures = loaded;
      }
    });
  }

  ngOnInit() {
    this.material = this.restSystemService.Materials;
    this.joint = this.restSystemService.Joints;
    this.determineSystemUsed();
  }

  determineSystemUsed( ) {
    // if any of the materials are used then the system is used
    const found = this.configuredSystem.materialJointList.find( x => x.used);
    if (found !== undefined)  {
      this.systemUsed = true;
    }
  }

  onFormSubmit(e) {
    this.saveChanges.emit(this.configuredSystem);
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.configureService.getConfigures().subscribe(loaded => {
      if (loaded) {

        loaded.forEach(element => {

          if(element.id === this.configuredSystem.id){
            this.configuredSystem.id = element.id;
            this.configuredSystem.systemName = element.systemName;
            this.configuredSystem.estimateid = element.estimateid;
            this.configuredSystem.systemColor = element.systemColor;
            this.configuredSystem.materialJointList = element.materialJointList;
          }
          });
      }
    });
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
    e.isValid = true;
    const selectedSystemIndex = this.existingConfigures.findIndex(p => p.systemName === e.value && p.id !== this.configuredSystem.id);
    if ((selectedSystemIndex !== -1) && (e.value !== null)) {
      e.isValid = false;
    }
    else e.isValid = true;
    return e.isValid
  }
}
