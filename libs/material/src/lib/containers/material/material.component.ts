import { EstimatesFacade, ConfigureMaterialView, EnvironmentEnum, ConfigureItemView, RestConfigureService, Joint, Material } from '@hcworkspace/persist';
import { ConfigureMaterialFacade } from '@hcworkspace/persist';
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { RestSystemService } from '@hcworkspace/persist';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { DxButtonComponent } from 'devextreme-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-material',
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.scss']
})
export class MaterialComponent implements OnInit, OnDestroy {
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;

  genericMaterials: Material[];
  genericJoints: Joint[];
  newSystemAddVisible = false;
  private alive = true;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;
  configuredMaterialsForEstimate = new Array<ConfigureMaterialView>();
  configureMaterialItemTenant: ConfigureItemView[];
  
  context: string = EnvironmentEnum.estimate;

  constructor(private restSystemService: RestSystemService,
    private configureMaterialFacade: ConfigureMaterialFacade,
    private estimateFacade: EstimatesFacade, private router: Router) {
  }

  ngOnInit() {
    this.configureMaterialItemTenant = new Array<ConfigureItemView>();
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });
    this.configureMaterialFacade.loadAllConfigureMaterialByEstimate(this.selectedEstimateId, this.context);
    //TODO: all reference data may be loaded from our dedicated reference library
    this.loadMaterials();
    //TODO: this needs to be data driven by material selected
    this.loadJoints();
    this.loadConfigureMaterialsForTenant();
    this.loadConfiguredMaterialsForEstimate();
    this.decsionNextTakeoffBtn();
    this.loadConfigureItemsTenant();

  }

  //get tenant's already saved systems(saved with ConfigureMaterialView.context === tenant), color, materials, joints
  //but use this.configuredSystem in our bind to mep-systemhostlist
  //so our allConfigures$ persists only when we interact with the 
  //configure store versus live stream before changes are persisted
  loadConfiguredMaterialsForEstimate() {

    //devnote: estimate view component dispatches action for this.configureFacade.loadAll(this.selectedEstimateId)
    //thus we have this.configuredSystems when we get here
    // this.configureMaterialFacade.allConfigureMaterial$.pipe(takeWhile(() => this.alive))
    this.configureMaterialFacade.loadedConfigureMaterialByEstimate$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureMaterialFacade.allConfigureMaterialByEstimate$))
      .subscribe(([loaded, allConfigureMaterial]) => {
        if (loaded) {
          this.configuredMaterialsForEstimate = allConfigureMaterial;
        }
      });
  }

  //devnote: load reference data, note that the available list of systems
  //when adding systems for an estimate are derived ultimately from the nud (new user database)/seed context 
  //copy of systems to the tenant context when end user logs in and has license
  loadConfigureMaterialsForTenant() {
    this.configureMaterialFacade.loadAllConfigureMaterialByContext(EnvironmentEnum.tenant);

    this.configureMaterialFacade.loadedConfigureMaterialsByContext$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureMaterialFacade.allConfigureMaterialContext$))
      .subscribe(([loadedContext, allConfigureMaterialContextTenant]) => {
        if (loadedContext) {
          this.restSystemService.initSystemMaterials(allConfigureMaterialContextTenant);
        }
      });
  }

  //generic reference lookup data
  loadMaterials() {
    this.restSystemService.getMaterials().subscribe(data => {
      this.genericMaterials = data;
      this.restSystemService.initMaterials(data);
    });
  }

  //generic reference lookup data
  loadJoints() {
    this.restSystemService.getJoints().subscribe(data => {
      this.genericJoints = data;
      this.restSystemService.initJoints(data);
    });
  }


  private decsionNextTakeoffBtn() {
    this.configureMaterialFacade.allConfigureMaterialByEstimate$.pipe(takeWhile(() => this.alive))
      .subscribe(data => {
        if (data.length === 0) {
          this.btnBeginTakeoff.disabled = true;
        }
        else {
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

    const isInsert = this.configuredMaterialsForEstimate.findIndex(x => x.id === configureMaterial.id);
    isInsert === -1 ? this.configureMaterialFacade.createConfigureMaterial(configureMaterial) : this.configureMaterialFacade.editConfigureMaterial(configureMaterial);
    this.decsionNextTakeoffBtn();
  }


  loadConfigureItemsTenant() {

    this.configureMaterialFacade.loadAllConfigureItemByContext(EnvironmentEnum.tenant);
    this.configureMaterialFacade.loadedConfigureItemsByContext$.pipe(takeWhile(() => this.alive), withLatestFrom(this.configureMaterialFacade.allConfigureItemContext$))
      .subscribe(([isLoaded, allConfigureItemContext]) => {
        if (isLoaded) {
          this.configureMaterialItemTenant = allConfigureItemContext;
        }
      });
  }

  addSystem() {
    this.configuredMaterialsForEstimate.forEach(x=>x.update = false);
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
    this.btnBeginTakeoff.disabled = false;
    this.onSaveSystemMaterial(configuredMaterial);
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
    if(this.newSystemAddVisible){
      this.configuredMaterialsForEstimate.forEach(x=>x.update = false);
    }
    this.btnGoBack.disabled = e;
    this.btnBeginTakeoff.disabled  = e;
    this.btnAddSystem.disabled = e;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.configuredMaterialsForEstimate.find(p => p.systemName === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  ngOnDestroy() {
    this.alive = false;
    this.configureMaterialFacade.reloadConfigureMaterialForEstimate();
  }

}
