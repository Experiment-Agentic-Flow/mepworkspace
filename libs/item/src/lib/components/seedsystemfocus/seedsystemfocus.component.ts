import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { Material, Joint, ConfigureItemTenantView, SystemMaterialView, RestSystemService, FittingView } from '@hcworkspace/persist';

import { SystemCategory } from '../../models/systemcategory.model';
@Component({
  selector: 'mep-seedsystemfocus',
  templateUrl: './seedsystemfocus.component.html',
  styleUrls: ['./seedsystemfocus.component.scss']
})
export class SeedsystemfocusComponent implements OnInit {
  @Input() material: Material[];
  @Input() joint: Joint[];
  @Input() systems: SystemMaterialView[];
  @Input() selectedSystemMaterial: SystemMaterialView;
  @Input() selectedConfigureItem: ConfigureItemTenantView;
  @Input() onBeforeSavingSystemFocused: (systemName: string, id: string) => boolean;
  @Output() saveSystemMaterial: EventEmitter<SystemCategory> = new EventEmitter();
  @Output() cancelUpdate: EventEmitter<any> = new EventEmitter();


  constructor(private restSystemService: RestSystemService) {
    this.validateCallBackSystemNotTakenFocusedSystem = this.validateCallBackSystemNotTakenFocusedSystem.bind(this);

  }

  ngOnInit() {
  }

  onFormSubmitFocused(e) {
    const systemLength = this.systems.length;//hack to bump the counter on systemid and sort cols
    this.selectedSystemMaterial.sort = systemLength;
    this.selectedSystemMaterial.systemId = systemLength;

    const configureItemTenant = this.selectedConfigureItem;
    configureItemTenant.systemMaterialId = this.selectedSystemMaterial.id;
    configureItemTenant.systemMaterialId = this.selectedConfigureItem.systemMaterialId;

    const sysCat: SystemCategory = { systemmaterialview: null, configureitemview: null };
    sysCat.systemmaterialview = this.selectedSystemMaterial;
    sysCat.configureitemview = configureItemTenant;
    this.saveSystemMaterial.emit(sysCat);
  }

  addMaterial() {
    this.selectedSystemMaterial.materialJointView.push({ materialId: 0, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  onMaterialSelected(material: Material, i) {
    this.selectedSystemMaterial.materialJointView[i].materialId = material.materialId;
    this.selectedSystemMaterial.materialJointView[i].materialName = material.materialName;
    this.selectedSystemMaterial.materialJointView[i].base64ImageMaterial = this.restSystemService.Materials[material.materialId].base64ImageMaterial;
  }

  onJointSelected(joint: Joint, i) {
    this.selectedSystemMaterial.materialJointView[i].jointId = joint.jointId;
    this.selectedSystemMaterial.materialJointView[i].jointName = joint.jointName;
  }

  onRemoveMaterialJointSelected(index) {
    this.selectedSystemMaterial.materialJointView.splice(index, 1);
  }

  onColorChange(color: string) {
    this.selectedSystemMaterial.systemColor = color;
  }

  onCancel(e, i) {
    
    //revert materialJointView
    e.event.stopPropagation();
    const savedSystemMaterials$ = this.restSystemService.getSystemMaterials();
    savedSystemMaterials$.subscribe(data => {
      const viewData = data.find(rec => rec.id === this.selectedConfigureItem.systemMaterialId);
      this.selectedSystemMaterial.materialJointView = viewData.materialJointView;
    });

    //revert fittingView
    const savedConfigureItem$ = this.restSystemService.getConfigureItemsTenant();
    savedConfigureItem$.subscribe(data => {
      const viewData = data.find(rec => rec.systemMaterialId === this.selectedConfigureItem.systemMaterialId);
      this.selectedConfigureItem.fittingView = viewData.fittingView;
    });
  }

  addFitting() {
    if (this.selectedConfigureItem === undefined) {
      const fitting: FittingView[] = [{ id: null, fittingName: null, parts: null }];

      const dummyConfigureItem = new Array<ConfigureItemTenantView>({
        id: null,
        systemMaterialId: null,
        fittingView: fitting,//our tabs with items in them
        createdDate: null,
        modifiedDate: null
      });

      this.selectedConfigureItem = dummyConfigureItem[0];
    }
    else {
      const fittingInstance: FittingView = { id: null, fittingName: null, parts: null };

      this.selectedConfigureItem.fittingView.push(fittingInstance);
    }
  }

  validateCallBackSystemNotTakenFocusedSystem(e) {
    const result = this.onBeforeSavingSystemFocused(e.value, this.selectedSystemMaterial.id);
    e.isValid = result;
    return e.isValid;
  }

}
