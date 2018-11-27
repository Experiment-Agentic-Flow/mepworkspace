import { RestSystemService } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemMaterialView, Material, Joint } from '@hcworkspace/persist';

@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.scss']
})
export class SeedsystemsComponent implements OnInit {
  @Input() systems: SystemMaterialView[];
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Output() saveSystemMaterial: EventEmitter<SystemMaterialView> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
  showDetail = false;
  newSystemMaterial: SystemMaterialView = {
    id: null,
    systemId: 20,
    systemName: null,
    systemColor: "#ffc0cb",
    sort: 0,
    materialJointView: null
  }
  focusedSystemMaterial: SystemMaterialView;

  popupVisible = false;
  buttonOptions: any = {
    text: 'Save',
    type: 'success',
    useSubmitBehavior: true
  };
  defaultColor: "#ffc0cb";
  selectedSystemMaterialId: string;
  constructor(private restSystemService: RestSystemService) { }

  ngOnInit() {
   
  }

  //devnote...come back to this notion of defauling the first item in the systems list to selected
  //so the material/joint/material category div panel renders w/o having to click an item in the systems list
  // ngAfterViewChecked(){
  //   const selectedSystem = this.systems[0];
  //   this.selectedSystemMaterialId = selectedSystem.id;
  //   this.showDetail = true;
  //   this.focusedSystemMaterial = this.systems.find(x => x.id === this.selectedSystemMaterialId);
  // }
  onCreateSystem() {
    this.popupVisible = true;
  }

  //not sure we'll wire this
  // removeSystemMaterial() {
  // }

  onFormSubmit() {
    const systemLength = this.systems.length;//hack to bump the counter on systemid and sort cols
    this.newSystemMaterial.sort = systemLength;
    this.newSystemMaterial.systemId = systemLength;
    this.saveSystemMaterial.emit(this.newSystemMaterial);
    this.popupVisible = false;
  }

  onFormSubmitFocused() {
    const systemLength = this.systems.length;//hack to bump the counter on systemid and sort cols
    this.focusedSystemMaterial.sort = systemLength;
    this.focusedSystemMaterial.systemId = systemLength;
    this.saveSystemMaterial.emit(this.focusedSystemMaterial);
  }

  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
  }

  onSelectItem(id: string) {
    this.selectedSystemMaterialId = id;
    this.showDetail = true;
    this.focusedSystemMaterial = this.systems.find(x => x.id === id);

  }

  addMaterial() {
    this.focusedSystemMaterial.materialJointView.push({ materialId: 0, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }


  onMaterialSelected(material: Material, i) {
    this.focusedSystemMaterial.materialJointView[i].materialId = material.materialId;
    this.focusedSystemMaterial.materialJointView[i].materialName = material.materialName;
    this.focusedSystemMaterial.materialJointView[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }


  onJointSelected(joint: Joint, i) {
    this.focusedSystemMaterial.materialJointView[i].jointId = joint.jointId;
    this.focusedSystemMaterial.materialJointView[i].jointName = joint.jointName;
  }


  onRemoveMaterialJointSelected(index) {
    this.focusedSystemMaterial.materialJointView.splice(index, 1);
  }

  onCancel(e, i) {
    e.event.stopPropagation();
    const savedSystemMaterials$ = this.restSystemService.getSystemMaterials();
    savedSystemMaterials$.subscribe(data => {
      const viewData = data.find(rec => rec.id === this.selectedSystemMaterialId);
      this.focusedSystemMaterial.materialJointView = viewData.materialJointView;
    });

  }
}
