import { EstimatesFacade } from '@hcworkspace/estimates';
import { ConfigureFacade } from '@hcworkspace/persist';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { takeWhile } from 'rxjs/operators';
 
@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit, OnDestroy {
  configuredSystems$ = this.configureFacade.allConfigure$;
 
  private alive = true;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;

  constructor(private restSystemService: RestSystemService, 
    private configureFacade: ConfigureFacade, private estimateFacade: EstimatesFacade) {
  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    this.loadJoints();
   
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });

    this.loadConfiguredSystemMaterails();
  }

  //get tenant's already saved systems, color, materials, joints
  loadConfiguredSystemMaterails() {
      this.configureFacade.loadAll(this.selectedEstimateId);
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

  ngOnDestroy() {
    this.alive = false;
  }
  
}
