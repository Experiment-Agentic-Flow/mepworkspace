import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemMaterialView, Material, Joint } from '@hcworkspace/persist';

@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.css']
})
export class SeedsystemsComponent implements OnInit {
  @Input() systems: SystemMaterialView[];
  @Output() saveSystemMaterial: EventEmitter<SystemMaterialView> = new EventEmitter();
  //systemMaterial: SystemMaterialView;
  showDetail = false;
  newSystemMaterial: SystemMaterialView = {
    id: null,
    systemId: 20,
    systemName: null,
    systemColor: "#ffc0cb",
    sort: 0,
    materialJointView: null
  } // used in app to indicate if this object is in update mode
  focusedSystemMaterial: SystemMaterialView;
  @Input() material: Material[];
  @Input() joint: Joint[];
  popupVisible = false;
  buttonOptions: any = {
    text: 'Save',
    type: 'success',
    useSubmitBehavior: true
  };
  defaultColor: "#ffc0cb";
  constructor() { }

  ngOnInit() {
   
  }

  

  onCreateSystem() {
    this.popupVisible = true;
  }

  removeSystemMaterial() {

  }

  onFormSubmit() {
    const systemLength =  this.systems.length;//hack to bump the counter on systemid and sort cols
    this.newSystemMaterial.sort = systemLength;
    this.newSystemMaterial.systemId = systemLength;
    this.saveSystemMaterial.emit(this.newSystemMaterial);
  }

  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
  }

  onSelectItem(id: string) {
    this.showDetail = true;
    this.focusedSystemMaterial = this.systems.find(x => x.id === id);
  }

 //TODO: wire
  onMaterialSelected(material: Material, i) {
    // this.configuredSystem.materialJointList[i].materialId = material.materialId;
    // this.configuredSystem.materialJointList[i].materialName = material.materialName;
    // this.configuredSystem.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

//TODO: wire
  onJointSelected(joint: Joint, i) {
    // this.configuredSystem.materialJointList[i].jointId = joint.jointId;
    // this.configuredSystem.materialJointList[i].jointName = joint.jointName;
  }

//TODO: wire
  onRemoveMaterialJointSelected(index) {
    //sthis.configuredSystem.materialJointList.splice(index, 1);
  }
}
