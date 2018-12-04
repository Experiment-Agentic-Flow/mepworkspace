import { RestSystemService } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit, AfterViewChecked} from '@angular/core';
import { SystemMaterialView, Material, Joint, ConfigureItemView, FittingView, ConfigureItemTenantView } from '@hcworkspace/persist';
import { SystemCategory } from '../../models/systemcategory.model';
import { confirm } from 'devextreme/ui/dialog';
@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.scss']
})
export class SeedsystemsComponent implements OnInit, AfterViewChecked {
  @Input() systems: SystemMaterialView[];
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Input() configureItemsTenant: ConfigureItemTenantView[];

  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() deleteSystem: EventEmitter<string> = new EventEmitter();
  @Output() focusedConfigureItemOut:  EventEmitter<ConfigureItemTenantView> = new EventEmitter();
  @Output() focusedSystemMaterialOut:  EventEmitter<SystemMaterialView> = new EventEmitter();
  
  @Output() systemSelected: EventEmitter<string> = new EventEmitter();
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
  focusedConfigureItem: ConfigureItemTenantView;
  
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


  //devnote...come back to this notion of defauling the first item in the systems list to selected
  //so the material/joint/material category div panel renders w/o having to click an item in the systems list
  ngAfterViewChecked(){
    if(!this.selectedSystemMaterialId){
    const selectedSystem = this.systems[0];
    this.selectedSystemMaterialId = selectedSystem.id;
    this.showDetail = true;
    this.focusedSystemMaterialOut.emit( this.systems.find(x => x.id === this.selectedSystemMaterialId));
  }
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
    this.selectedSystemMaterialId = id;
    this.showDetail = true;
    this.focusedSystemMaterial = this.systems.find(x => x.id === id);
    this.focusedSystemMaterialOut.emit(this.focusedSystemMaterial);
    //stub out an empty one if none exist for the system
    if (this.configureItemsTenant !== undefined) {

      //TODO: extract to function per DRY        
      this.focusedConfigureItem = this.configureItemsTenant.find(y => y.systemMaterialId === id);
      this.focusedConfigureItemOut.emit(this.focusedConfigureItem);
    }
    else {

      if (!this.focusedConfigureItem) {

        const fitting: FittingView[] = [{ id: null, fittingName: null, parts: null }];
        const dummyConfigureItem = new Array<ConfigureItemTenantView>({
          id: null,
          systemMaterialId: null,
          fittingView: fitting,//our tabs with items in them
          createdDate: null,
          modifiedDate: null
        });

        this.focusedConfigureItem = dummyConfigureItem[0];
        this.focusedConfigureItemOut.emit(this.focusedConfigureItem);
      }
    }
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
