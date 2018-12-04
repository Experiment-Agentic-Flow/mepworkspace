import { RestSystemService } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemMaterialView, Material, Joint, ConfigureItemView, FittingView, ConfigureItemTenantView } from '@hcworkspace/persist';
import { SystemCategory } from '../../models/systemcategory.model';

@Component({
  selector: 'mep-seedsystems',
  templateUrl: './seedsystems.component.html',
  styleUrls: ['./seedsystems.component.scss']
})
export class SeedsystemsComponent implements OnInit {
  @Input() systems: SystemMaterialView[];
  @Input() configureItemsTenant: ConfigureItemTenantView[];
  @Input() onBeforeSavingSystem: (systemName: string, id: string) => boolean;
  @Input() onBeforeSavingSystemFocused: (systemName: string, id: string) => boolean;
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();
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
  selectedSystemMaterialId: string;
  alive: boolean;
  fittingViewInstance: FittingView[] = new Array<FittingView>();
  constructor(private restSystemService: RestSystemService) {
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.validateCallBackSystemNotTakenFocusedSystem = this.validateCallBackSystemNotTakenFocusedSystem.bind(this);
  }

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

  onFormSubmitFocused(e) {
    const systemLength = this.systems.length;//hack to bump the counter on systemid and sort cols
    this.focusedSystemMaterial.sort = systemLength;
    this.focusedSystemMaterial.systemId = systemLength;

    const configureItemTenant = this.focusedConfigureItem;
    configureItemTenant.systemMaterialId = this.selectedSystemMaterialId;

    const sysCat: SystemCategory = { systemmaterialview: null, configureitemview: null };
    sysCat.systemmaterialview = this.focusedSystemMaterial;
    sysCat.configureitemview = configureItemTenant;
    this.saveSystemMaterial.emit(sysCat);

  }

  onColorChange(color: string) {
    this.newSystemMaterial.systemColor = color;
    this.focusedSystemMaterial.systemColor = color;
  }

  onSelectItem(id: string) {
    this.selectedSystemMaterialId = id;
    this.showDetail = true;
    this.focusedSystemMaterial = this.systems.find(x => x.id === id);

    //stub out an empty one if none exist for the system
    if (this.configureItemsTenant !== undefined) {

      //TODO: extract to function per DRY        
      this.focusedConfigureItem = this.configureItemsTenant.find(y => y.systemMaterialId === id);
    }
    else {

      if (this.focusedConfigureItem === undefined) {

        const fitting: FittingView[] = [{ id: null, fittingName: null, parts: null }];
        const dummyConfigureItem = new Array<ConfigureItemTenantView>({
          id: null,
          systemMaterialId: null,
          fittingView: fitting,//our tabs with items in them
          createdDate: null,
          modifiedDate: null
        });

        this.focusedConfigureItem = dummyConfigureItem[0];
      }
    }
    this.systemSelected.emit(id);
  }

  addMaterial() {
    this.focusedSystemMaterial.materialJointView.push({ materialId: 0, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }


  onFittingChanged(e) {
    e.event.stopPropagation();
    this.fittingViewInstance.push({ id: null, fittingName: e, parts: null });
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


  removeSystemMaterial() {

  }

  onCancel(e, i) {
    e.event.stopPropagation();
    const savedSystemMaterials$ = this.restSystemService.getSystemMaterials();
    savedSystemMaterials$.subscribe(data => {
      const viewData = data.find(rec => rec.id === this.selectedSystemMaterialId);
      this.focusedSystemMaterial.materialJointView = viewData.materialJointView;
    });

  }

  addFitting() {
    //this.focusedSystemMaterial.fittingView.push({ id: null, fittingId: null, fittingName: null});

    if (this.focusedConfigureItem === undefined) {
      const fitting: FittingView[] = [{ id: null, fittingName: null, parts: null }];

      const dummyConfigureItem = new Array<ConfigureItemTenantView>({
        id: null,
        systemMaterialId: null,
        fittingView: fitting,//our tabs with items in them
        createdDate: null,
        modifiedDate: null
      });

      this.focusedConfigureItem = dummyConfigureItem[0];
    }
    else {
      const fittingInstance: FittingView = { id: null, fittingName: null, parts: null };

      this.focusedConfigureItem.fittingView.push(fittingInstance);
    }

  }


  validateCallBackSystemNotTaken(e) {
    const result = this.onBeforeSavingSystem(e.value, this.newSystemMaterial.id);
    e.isValid = result;
    return e.isValid;
  }


  validateCallBackSystemNotTakenFocusedSystem(e) {
    const result = this.onBeforeSavingSystem(e.value, this.focusedSystemMaterial.id);
    e.isValid = result;
    return e.isValid;
  }

}
