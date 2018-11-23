import { ToastService } from '@hcworkspace/toast';

import { RestitemService } from './../../services/restitem.service';
import { Component, OnInit } from '@angular/core';
import { RestSystemService, SystemMaterialView, Material, Joint } from '@hcworkspace/persist';

@Component({
  selector: 'mep-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss']
})
export class ItemComponent implements OnInit {

  systems: SystemMaterialView[];
  material: Material[];
  joint: Joint[];
  constructor(private toastService: ToastService,
    private restSystemService: RestSystemService) {


  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    //TODO: this needs to be data driven by material selected
    this.loadJoints();
  }

  loadSystemMaterials() {
    this.restSystemService.getSystemMaterials().subscribe(data => {
      this.restSystemService.initSystemMaterials(data);
      this.systems = new Array<SystemMaterialView>();
      const systemMaterials = this.restSystemService.SystemMaterialList;
      systemMaterials.forEach(x => {
        this.systems.push(x);
      });
    });
  }


  loadMaterials() {
    this.restSystemService.getMaterials().subscribe(data => {
      this.restSystemService.initMaterials(data);
      this.material = data;
    });
  }

  loadJoints() {
    this.restSystemService.getJoints().subscribe(data => {
      this.restSystemService.initJoints(data);
      this.joint = data;
    });
  }
  
  onSaveSystemMaterial(system: SystemMaterialView) {
    //const systemGuid = system.id === undefined ? null : system.id;
    const systemMaterialView: SystemMaterialView = {
      id: system.id,
      systemId: system.systemId,
      systemName: system.systemName,
      systemColor: system.systemColor,
      materialJointView: system.materialJointView,
      sort: system.sort
    }


    this.restSystemService.addSystemMaterial(systemMaterialView).subscribe(
      (data: any) => {
        this.toastService.success("System Created");
      },
      (error) => {
        console.error(error.error);
        this.toastService.error("Error Creating Stystem");
      }
    );
  }

}
