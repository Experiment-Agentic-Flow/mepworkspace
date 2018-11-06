import { EstimatesFacade } from '@hcworkspace/estimates';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { RestConfigureService } from './../../services/rest-configure.service';
import { Configure } from '../../models/configure.model';
import { map, switchMap } from 'rxjs/operators';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit {

  configuredSystems: Array<Configure>;

  constructor(private restSystemService: RestSystemService, private restConfigureService: RestConfigureService, private estimatesService: EstimatesFacade) {
  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    this.loadJoints();
    this.loadConfiguredSystemMaterails();
  }

  //get tenant's already saved systems, color, materials, joints
  loadConfiguredSystemMaterails() {
    this.estimatesService.selectedEstimates$.pipe( 
      map( estimate => estimate.id),
      switchMap(id => this.restConfigureService.getConfigures(id))).subscribe( data => {
      this.configuredSystems = data;
    })
  }

  //load reference data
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
}
