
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
  @Input() selectedSystemMaterial: ConfigureMaterialView;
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
    configureItem.systemMaterialId = this.selectedSystemMaterial.id;

    const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    sysCat.configurematerialview = this.selectedSystemMaterial;
    sysCat.configureitemview = configureItem;
    this.saveSystemMaterial.emit(sysCat);
  }

  addMaterialClick() {
    this.addMaterial.emit(this.selectedSystemMaterial.materialJointList);
  }

  onMaterialSelected(material: Material, i) {
    this.selectedSystemMaterial.materialJointList[i].materialId = material.materialId;
    this.selectedSystemMaterial.materialJointList[i].materialName = material.materialName;
    this.selectedSystemMaterial.materialJointList[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, i) {
    this.selectedSystemMaterial.materialJointList[i].jointId = joint.jointId;
    this.selectedSystemMaterial.materialJointList[i].jointName = joint.jointName;
  }

  onRemoveMaterialJointSelected(index) {
    this.selectedSystemMaterial.materialJointList.splice(index, 1);
  }

  onColorChange(color: string) {
    this.selectedSystemMaterial.systemColor = color;
  }

  onCancel(e) {
    e.event.stopPropagation();
    this.selectedConfigureItem.fittingView = this.selectedConfigureItem.fittingView.filter(function (obj) {
      return obj.id !== null;
    });
    this.cancelUpdate.emit(this.selectedSystemMaterial.id);
  }

  addFittingClick() {
    this.addFitting.emit(this.selectedConfigureItem);
  }

  validateCallBackSystemNotTakenFocusedSystem(e) {
    const result = this.onBeforeSavingSystemFocused(e.value, this.selectedSystemMaterial.id);
    e.isValid = result;
    return e.isValid;
  }

}
