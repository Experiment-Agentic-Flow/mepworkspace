import { EstimatesFacade, Configure } from '@hcworkspace/persist';
import { ConfigureFacade } from '@hcworkspace/persist';
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { takeWhile, withLatestFrom, map, switchMap } from 'rxjs/operators';
import { DxButtonComponent } from 'devextreme-angular';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/toast';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit, OnDestroy {
  configuredSystems$ = this.configureFacade.allConfigure$;
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;


  nextTakeOffBtnDisabled = true;
  newSystemAddVisible = false;
  private alive = true;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  allConfigures$ = this.configureFacade.allConfigure$;
  selectedEstimateId: string;
  
  configuredSystems = new Array<Configure>();
  constructor(private restSystemService: RestSystemService,
    private configureFacade: ConfigureFacade, private estimateFacade: EstimatesFacade, private router: Router, private toastService: ToastService, ) {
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
    this.decsionNextTakeoffBtn();
   
  }

  //get tenant's already saved systems, color, materials, joints
  //but use this.configuredSystem in our bind to mep-systemhostlist
  //so our allConfigures$ persists only when we interact with the 
  //configure store versus live stream before changes are persisted
  loadConfiguredSystemMaterails() {

    this.configureFacade.loadAll(this.selectedEstimateId);

    this.configuredSystems$.pipe(takeWhile(() => this.alive))
    .subscribe(data => {
      this.configuredSystems = data;
    });
  }

  
  //load reference data
  loadSystemMaterials() {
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


  private decsionNextTakeoffBtn() {
   this.allConfigures$.pipe(takeWhile(() => this.alive))
   .subscribe(data => {
     if(data.length === 0){
      this.btnBeginTakeoff.disabled = true;
     }
     else{
      this.btnBeginTakeoff.disabled = false;
     }
   });
  }

  onSaveSystemMaterial(system: Configure) {
    const configure: Configure = {
      id: system.id,
      estimateid: this.selectedEstimateId,
      systemName: system.systemName,
      systemColor: system.systemColor,
      materialJointList: system.materialJointList,
      createdDate: null,
      modifiedDate: null,
      update: false
    }
    configure.id === null ? this.configureFacade.createConfigure(configure) : this.configureFacade.editConfigure(configure); 
    this.decsionNextTakeoffBtn();
  }

  addSystem() {
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
  }


  onSaveNewSystem(configuredSystem: Configure) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.nextTakeOffBtnDisabled = false;
    this.onSaveSystemMaterial(configuredSystem);
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  onDeleteSystemMaterial(id: string) {

    this.btnGoBack.disabled = false;
    this.configureFacade.deleteConfigure(id);
    this.decsionNextTakeoffBtn();
    // this.configureService.deleteConfigure(id).subscribe( result => {
    //   if (result) {
    //     this.decsionNextTakeoffBtn();
    //     this.toastService.success("System Configuration Deleted");
    //   }
    //   else {
    //     this.toastService.error("Unable to delete System Configuration");
    //   }
    // });
  }

  onUpdating(e: boolean) {
    this.btnGoBack.disabled = e;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.configuredSystems.find(p => p.systemName === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
