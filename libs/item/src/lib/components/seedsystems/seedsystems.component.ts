import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Material, Joint, ConfigureItemView, ConfigureMaterialView } from '@hcworkspace/persist';
import { SystemCategory } from '../../models/systemcategory.model';
import { confirm } from 'devextreme/ui/dialog';
 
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
    useSubmitBehavior: true
  };
  defaultColor: "#ffc0cb";
  selectedSystemMaterialId: string = null;
  alive: boolean;

  constructor() {
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
  }

  ngOnInit() {
  }


  onCreateSystem() {   
    this.popupVisible = true;
  }

  onShown(e) {
    const tbElement = e.component.content().parentNode.querySelector(".dx-textbox");
    
    if (tbElement) {
        const tbInstance = this.tbSystemName.instance.focus();//TextBox.getInstance(tbElement);
          tbInstance.focus();
    }
}



  onFormSubmit() {
    const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    sysCat.configurematerialview = this.newSystemMaterial;
    sysCat.configureitemview = null;
    this.saveSystemMaterial.emit(sysCat);
    this.popupVisible = false;
  }

  //todo..have this change based on emit from seedsystemfocus
  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
  }

  onSelectItem(id: string) {
      this.systemSelected.emit(id);
    }

    removeSystemMaterial() {
      const result = confirm('Are you sure you want to delete this System and Categories?', 'Delete System');
      result.then((dialogResult: any) => {
        if (dialogResult) {
          this.deleteSystem.emit(this.newSystemMaterial.id);
        }
      });
    }

    validateCallBackSystemNotTaken(e) {
      const result = this.onBeforeSavingSystem(e.value, this.newSystemMaterial.id);
      e.isValid = result;
      return e.isValid;
    }


  }
