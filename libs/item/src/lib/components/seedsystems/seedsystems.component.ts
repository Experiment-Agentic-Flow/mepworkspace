import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Material, Joint, ConfigureItemView, ConfigureMaterialView, TextProperties } from '@hcworkspace/persist';
import { SystemCategory } from '../../models/systemcategory.model';
import { DxFormComponent } from 'devextreme-angular';
 
@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.scss']
})
export class SeedsystemsComponent implements OnInit {
  @Input() systems: ConfigureMaterialView[];
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  @Output() systemSelected: EventEmitter<string> = new EventEmitter();
  @ViewChild('tbSystemName') tbSystemName;
  @ViewChild(DxFormComponent) newSystemForm: DxFormComponent;

  newSystemMaterial: ConfigureMaterialView = {
    id: null,
    estimateid: null,
    context:null,
    update: null,
    systemName: null,
    systemColor: "#ffc0cb",
    materialJointList: null,
    createdDate: null,
    modifiedDate: null,

  }
  focusedSystemMaterial: ConfigureMaterialView;
  focusedConfigureItem: ConfigureItemView;

  popupVisible = false;
  buttonOptions: any = {
    text: 'Save',
    type: 'success',
    useSubmitBehavior: true,
    elementAttr: { id: "btnAddNewSystem" }
  };
  defaultColor: "#ffc0cb";
  selectedSystemMaterialId: string = null;
  alive: boolean;
  buttonOptionsCreateNewSystem: any = {
    text: 'Save',
    type: 'success',
    useSubmitBehavior: true,
    elementAttr: { id: "btnSaveNewSystem" }
  };

  constructor() {
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
  }

  ngOnInit() {
   this.newSystemMaterial.systemName = null;
  }


  onCreateSystem() {   
    this.popupVisible = true;
  }

  onShown() {
      this.tbSystemName.instance.focus(); 
}
 
 
  onFormSubmit() {
    const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    sysCat.configurematerialview = this.newSystemMaterial;
    sysCat.configureitemview = null;
    this.saveSystemMaterial.emit(sysCat);
    this.newSystemForm.instance.resetValues();
    this.popupVisible = false;
  }

  //todo..have this change based on emit from seedsystemfocus
  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
  }

  onSelectItem(id: string) {
      this.systemSelected.emit(id);
    }

    removeConfigureMaterial(configureMaterialId: string) {
      this.deleteSystem.emit(configureMaterialId);
    }

    validateCallBackSystemNotTaken(e) {
      const result = this.onBeforeSavingSystem(e.value, this.newSystemMaterial.id);
      e.isValid = result;
      return e.isValid;
    }


  }
