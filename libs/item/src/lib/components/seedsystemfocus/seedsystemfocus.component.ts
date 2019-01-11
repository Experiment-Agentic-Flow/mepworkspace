
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { Material, Joint, ConfigureItemView, RestSystemService, FittingView, ConfigureMaterialView, MaterialJointView } from '@hcworkspace/persist';

import { SystemCategory } from '../../models/systemcategory.model';
@Component({
  selector: 'mep-seedsystemfocus',
  templateUrl: './seedsystemfocus.component.html',
  styleUrls: ['./seedsystemfocus.component.scss']
})
export class SeedsystemfocusComponent implements OnInit {
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Input() selectedConfigureMaterial: ConfigureMaterialView;
  @Input() selectedConfigureItem: ConfigureItemView;
  @Input() onBeforeSavingSystemFocused: (systemName: string, id: string) => boolean;
  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<string> = new EventEmitter();
  @Output() addMaterial: EventEmitter<MaterialJointView[]> = new EventEmitter();
  @Output() addFitting: EventEmitter<ConfigureItemView> = new EventEmitter();
 
  constructor(private restSystemService: RestSystemService) {
    this.validateCallBackSystemNotTakenFocusedSystem = this.validateCallBackSystemNotTakenFocusedSystem.bind(this);

  
  }

  ngOnInit() {
  }

  onFormSubmitFocused(e) {
    const configureItem = this.selectedConfigureItem;
    configureItem.configureMaterialId = this.selectedConfigureMaterial.id;

    const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    sysCat.configurematerialview = this.selectedConfigureMaterial;
    sysCat.configureitemview = configureItem;
    this.saveSystemMaterial.emit(sysCat);
  }

  addMaterialClick() {
    this.addMaterial.emit(this.selectedConfigureMaterial.materialJointList);
  }

  onMaterialSelected(material: Material, i) {
    this.selectedConfigureMaterial.materialJointList[i].materialId = material.materialId;
    this.selectedConfigureMaterial.materialJointList[i].materialName = material.materialName;
    this.selectedConfigureMaterial.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, i) {
    this.selectedConfigureMaterial.materialJointList[i].jointId = joint.jointId;
    this.selectedConfigureMaterial.materialJointList[i].jointName = joint.jointName;
  }

  onRemoveMaterialJointSelected(index) {
    this.selectedConfigureMaterial.materialJointList.splice(index, 1);
  }

  onColorChange(color: string) {
    this.selectedConfigureMaterial.systemColor = color;
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.cancelUpdate.emit(this.selectedConfigureMaterial.id);
  }

  addFittingClick() {
    this.addFitting.emit(this.selectedConfigureItem);
  }

  validateCallBackSystemNotTakenFocusedSystem(e) {
    const result = this.onBeforeSavingSystemFocused(e.value, this.selectedConfigureMaterial.id);
    e.isValid = result;
    return e.isValid;
  }

}
