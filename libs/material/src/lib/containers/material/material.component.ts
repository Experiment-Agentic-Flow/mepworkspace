import { ToastService } from '@hcworkspace/toast';
import { EstimatesFacade, ConfigureMaterialView, EnvironmentEnum, ConfigureItemView, RestConfigureService } from '@hcworkspace/persist';
import { ConfigureMaterialFacade } from '@hcworkspace/persist';
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { RestSystemService } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';
import { DxButtonComponent } from 'devextreme-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit, OnDestroy {
  configuredMaterials$ = this.configureMaterialFacade.allConfigureMaterial$;
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;


  nextTakeOffBtnDisabled = true;
  newSystemAddVisible = false;
  private alive = true;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;
  configuredMaterials = new Array<ConfigureMaterialView>();
  configureMaterialItemTenant: ConfigureItemView[];
  configureMaterialItemEstimate: ConfigureItemView[];
  //context: string = EnvironmentEnum.estimate;
  constructor(private restSystemService: RestSystemService,
    private restConfigureService: RestConfigureService,
    private configureMaterialFacade: ConfigureMaterialFacade, 
    private toastService: ToastService,
    private estimateFacade: EstimatesFacade, private router: Router) {
  }

  ngOnInit() {
    this.configureMaterialItemTenant = new Array<ConfigureItemView>();
    this.configureMaterialItemEstimate = new Array<ConfigureItemView>();
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });
    //TODO: all reference data may be loaded from our dedicated reference library
     this.loadSystemMaterials();
     this.loadMaterials();
     //TODO: this needs to be data driven by material selected
     this.loadJoints();
     this.loadConfiguredConfiguredMaterails();
     this.decsionNextTakeoffBtn();
     this.loadConfigureItemsTenant();
   
  }

  //get tenant's already saved systems(saved with ConfigureMaterialView.context === tenant), color, materials, joints
  //but use this.configuredSystem in our bind to mep-systemhostlist
  //so our allConfigures$ persists only when we interact with the 
  //configure store versus live stream before changes are persisted
  loadConfiguredConfiguredMaterails() {

    //devnote: estimate view component dispatches action for this.configureFacade.loadAll(this.selectedEstimateId)
    //thus we have this.configuredSystems when we get here
    this.configureMaterialFacade.allConfigureMaterial$.pipe(takeWhile(() => this.alive))
    .subscribe(data => {
      this.configuredMaterials = data;
    });
  }

  //load reference data
  loadSystemMaterials() {
      this.restSystemService.getConfigureMaterials(null).subscribe(data => {
        this.restSystemService.initSystemMaterials(data.filter(x=>x.context === EnvironmentEnum.tenant));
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
    this.configureMaterialFacade.allConfigureMaterial$.pipe(takeWhile(() => this.alive))
   .subscribe(data => {
     if(data.length === 0){
      this.btnBeginTakeoff.disabled = true;
     }
     else{
      this.btnBeginTakeoff.disabled = false;
     }
   });
  }

  onSaveSystemMaterial(system: ConfigureMaterialView) {
    const configureMaterial: ConfigureMaterialView = {
      id: system.id,
      estimateid: this.selectedEstimateId,
      systemName: system.systemName,
      systemColor: system.systemColor,
      materialJointList: system.materialJointList,
      createdDate: null,
      modifiedDate: null,
      context: EnvironmentEnum.estimate,
      update: false
    }
    configureMaterial.id === null ? this.configureMaterialFacade.createConfigureMaterial(configureMaterial) : this.configureMaterialFacade.editConfigureMaterial(configureMaterial); 
    this.decsionNextTakeoffBtn();
  }


  loadConfigureItemsTenant() {
    this.restSystemService.getConfigureItems(null).pipe(takeWhile(() => this.alive)).subscribe(data => {
      const tenantItemData = data.filter(x => x.context === EnvironmentEnum.tenant);
      this.configureMaterialItemTenant = tenantItemData;
    });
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


  onSaveNewSystem(configuredMaterial: ConfigureMaterialView) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.nextTakeOffBtnDisabled = false;
    this.onSaveSystemMaterial(configuredMaterial);
    // too far upstream to do this at addSystem()..correct?, we want to wait until
    // they are saving the system to copy configureitem so that 
    // when they remove a system, we remove/delete configure items for the context ESTIMATE
    // leaving way for the copy of ConfigureItem to always be an insert versus update.
    // When you build the Systems for an estimate, you have to bring along the 
    // Parts (ConfigureItems) that were seeded into that system by the TENANT actor
    // and attribute them as context ESTIMATE.
    this.copySeedDataToEstimate();
  }


  //make a copy of the Seed ConfigureMaterial for the Tenant, this is 
  //sometimes called the NUD/new users database
  copySeedDataToEstimate() {
   
    //trunc and load at the service
    this.configureMaterialItemTenant.forEach(x => {
        x.id = null;
        x.context = EnvironmentEnum.estimate;
        x.estimateid = this.selectedEstimateId;
        this.configureMaterialItemEstimate.push(x);
       
    });
    this.restConfigureService.saveConfigureItems(this.configureMaterialItemEstimate).subscribe(
      (data: ConfigureItemView[]) => {
        this.toastService.success("Configure Items Created");
      },
      (error) => {
        console.error(error.error);
        this.toastService.error("Error Creating Configure Items");
      }
    );
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  onDeleteSystemMaterial(id: string) {

    this.btnGoBack.disabled = false;
    this.configureMaterialFacade.deleteConfigureMaterial(id);
    //TODO: consider toast message for 
    //this.toastService.success("System Configuration Deleted");
    //this.toastService.error("Unable to delete System Configuration");
    this.decsionNextTakeoffBtn();
  }

  onUpdating(e: boolean) {
    this.btnGoBack.disabled = e;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.configuredMaterials.find(p => p.systemName === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
