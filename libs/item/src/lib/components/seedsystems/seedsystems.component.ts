import { RestSystemService } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { SystemMaterialView, Material, Joint, ConfigureItemView, FittingView } from '@hcworkspace/persist';
import { SystemCategory } from '../../models/systemcategory.model';
import { confirm } from 'devextreme/ui/dialog';
@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.scss']
})
export class SeedsystemsComponent implements OnInit {
  @Input() systems: SystemMaterialView[];
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  @Output() systemSelected: EventEmitter<string> = new EventEmitter();

  newSystemMaterial: SystemMaterialView = {
    id: null,
    systemId: 20,
    systemName: null,
    systemColor: "#ffc0cb",
    sort: 0,
    materialJointView: null
  }
  focusedSystemMaterial: SystemMaterialView;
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

  //not sure we'll wire this
  // removeSystemMaterial() {
  // }

  onFormSubmit(e) {
    const systemLength = this.systems.length;//hack to bump the counter on systemid and sort cols
    this.newSystemMaterial.sort = systemLength;
    this.newSystemMaterial.systemId = systemLength;
    const sysCat: SystemCategory = { systemmaterialview: null, configureitemview: null };
    sysCat.systemmaterialview = this.newSystemMaterial;
    sysCat.configureitemview = null;
    this.saveSystemMaterial.emit(sysCat);
    this.popupVisible = false;
  }

  //todo..have this change based on emit from seedsystemfocus
  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
    //this.focusedSystemMaterial.systemColor = color;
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
