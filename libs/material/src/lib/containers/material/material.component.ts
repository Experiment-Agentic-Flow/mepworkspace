import { SystemMaterial } from './../../models/systemmaterial.model';
import { Component, OnInit } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit {

  systemsMaterialList: Array<SystemMaterial>;

  constructor(private restSystemService: RestSystemService) {
    this.systemsMaterialList = new Array<SystemMaterial>();
  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    this.loadJoints();
  }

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
    })
  }
}
