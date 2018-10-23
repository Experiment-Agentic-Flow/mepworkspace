import { SystemMaterial } from './../../models/systemmaterial.model';
import { Component, OnInit } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { RestConfigureService } from './../../services/rest-configure.service';
import { Configure } from '../../models/configure.model';
import { config } from 'rxjs';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit {

  systemsMaterialList: Array<SystemMaterial>;
  configureList: Array<Configure>;
  existingSystemMaterial: SystemMaterial = {
    id: null,
    systemId: -1,
    systemName: '',
    systemColor: '',
    materialJointView: null,
    update: false
  };


  existingConfigure: Configure = {
    id: null,
    systemId: -1,
    systemName: '',
    systemColor: '',
    sort: -1,
    materialJointView: null,
    createdDate: null,
    modifiedDate: null,
    estimateId: ''
  }; //todo: this will come from reducer definition
  constructor(private restSystemService: RestSystemService, private restConfigureService: RestConfigureService) {
    this.systemsMaterialList = new Array<SystemMaterial>();
    this.configureList = new Array<Configure>();
  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    this.loadJoints();
    this.loadConfiguredSystemMaterails();

  }

  //get their already saved systems, color, materials, joints
  loadConfiguredSystemMaterails(): any {
    this.restConfigureService.getConfigures().subscribe(data => {

      if (data) {
        this.restConfigureService.initGetConfigure(data);
        data.forEach(configure => {
          this.existingSystemMaterial = new SystemMaterial();
          this.existingSystemMaterial.id = configure.id;
          this.existingSystemMaterial.systemId = configure.systemId;
          this.existingSystemMaterial.systemName = configure.systemName;
          this.existingSystemMaterial.systemColor = configure.systemColor;
          this.existingSystemMaterial.materialJointView = configure.materialJointView;
          this.existingSystemMaterial.update = false;
          this.systemsMaterialList.push(this.existingSystemMaterial);
        }
        );
      }
    });
  }

  // begin get reference data
  loadSystemMaterials() {
    // container is fetching all reference data for the components
    this.restSystemService.getSystemMaterials().subscribe(data => {
      this.restSystemService.initSystemMaterials(data);
    });
  }

  loadMaterials() {
    this.restSystemService.getMaterials().subscribe(data => {
      this.restSystemService.initMaterials(data);
    });
  }

  loadJoints() {
    this.restSystemService.getJoints().subscribe(data => {
      this.restSystemService.initJoints(data);
    });
  }
// end get reference data
}
