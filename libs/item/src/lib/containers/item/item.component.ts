import { FittingView, ConfigureItemView, ConfigureItemTenantView } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { flatMap, takeWhile } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { RestSystemService, SystemMaterialView, Material, Joint, ItemService, ScheduleFittings, FittingDetail } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { SystemCategory } from '../../models/systemcategory.model';


@Component({
  selector: 'mep-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss']
})
export class ItemComponent implements OnInit, OnDestroy {
  @Output() configureItemTenantSelected:  EventEmitter<ConfigureItemTenantView> = new EventEmitter();
  @Output() sytemMaterialSelected:  EventEmitter<SystemMaterialView> = new EventEmitter();
  alive: boolean;
  catalog$ = this.itemService.getNextGenCatalog();

  scheduleFittings: Observable<ScheduleFittings>;
  fittingDetail: Observable<FittingDetail>;
  selectedFitting: FittingDetail;
  catalogFitting: Observable<FittingDetail> = this.itemService.onFittingAddedToCatalog;

  fittings: FittingView[];
  configureItemsTenant: ConfigureItemTenantView[];
  configureItemsEstimate: ConfigureItemView[];
  systems: SystemMaterialView[];
  material: Material[];
  joint: Joint[];
  fitting: FittingView[];
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;
  selectedSystemMaterial: SystemMaterialView;
  selectedConfigureItem: ConfigureItemTenantView;
  defaultSelected: SystemMaterialView;
 
  constructor(private toastService: ToastService,
    private itemService: ItemService,
    private restSystemService: RestSystemService,
    private estimateFacade: EstimatesFacade) {
    this.systems = new Array<SystemMaterialView>();
    this.alive = true;
  }

  ngOnInit() {
    this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
      if (estimate) {
        this.selectedEstimateId = estimate.id;
      }
    });

    //TODO: these calls need to consider what role the end user is and use use the itemserivce.context lookup
    //enumerator to fetch the data
    this.loadSystemMaterials();
    // theRon role would be absent of estimate
    // this.selectedEstimateId !== null ? this.loadConfigureItemsForEstimate(this.selectedEstimateId) : this.loadConfigureItemsForTenant()
    this.loadConfigureItemsForTenant();

    this.loadMaterials();
    //TODO: joints needs to be data driven by material selected
    this.loadJoints();
    this.initScheduleFittings();
    this.initFittingDetail();
    this.initCatalog();
  }
  // loadConfigureItemsForEstimate(selectedEstimateId) {
  //   this.restSystemService.getConfigureItemsEstimate().pipe(takeWhile(() => this.alive)).subscribe(data => {
  //     this.configureItemsEstimate = data;
  //   });
  // }

  loadConfigureItemsForTenant() {
    this.restSystemService.getConfigureItemsTenant().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.configureItemsTenant = data;
    });
  }

  loadSystemMaterials() {
    this.restSystemService.getSystemMaterials().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initSystemMaterials(data);
      this.systems = this.restSystemService.SystemMaterialList;
    });
  }


  loadMaterials() {
    this.restSystemService.getMaterials().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initMaterials(data);
      this.material = data;
    });
  }

  loadJoints() {
    this.restSystemService.getJoints().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initJoints(data);
      this.joint = data;
    });
  }

  //devnote: to chain along to mep-seedsystemfocus
  onSystemMaterialSelected(systemMaterial: SystemMaterialView ){
   this.selectedSystemMaterial = systemMaterial;
  }

  //devnote: to chain along to mep-seedsystemfocus
  onConfigureItemTenantSelected(configureItemTenantView: ConfigureItemTenantView){
    this.selectedConfigureItem = configureItemTenantView;
  }


  onSaveSystemMaterial(systemCategory: SystemCategory) {
    this.restSystemService.addSystemMaterial(systemCategory.systemmaterialview).pipe(takeWhile(() => this.alive)).subscribe(
      (data: SystemMaterialView) => {
        this.systems.push(data);
        this.toastService.success("System Created");
      },
      (error) => {
        console.error(error.error);
        this.toastService.error("Error Creating Stystem");
      }
    );


    if (systemCategory.configureitemview !== null) {
      this.restSystemService.addConfigureItemTenant(systemCategory.configureitemview).pipe(takeWhile(() => this.alive)).subscribe(
        (data: ConfigureItemTenantView) => {

          this.toastService.success("Material Category(s) Created");
        },
        (error) => {
          console.error(error.error);
          this.toastService.error("Error Creating Material Category(s)");
        }
      );
    }
  }

  onScheduleSelected(scheduleId: string) {
    this.itemService.scheduleSelected(scheduleId);
  }

  initScheduleFittings() {
    this.scheduleFittings = this.itemService.onScheduleSelected.pipe(
      flatMap(id => {
        return this.itemService.getSchedule(id)
      })
    )
  }

  onFittingSelected(fittingEntryId) {
    this.itemService.fittingSelected(fittingEntryId);
  }

  initFittingDetail() {
    this.fittingDetail = this.itemService.onFittingSelected.pipe(
      flatMap(id => {
        return this.itemService.getFittingDetail(id)
      })
    );
  }

  initCatalog() {
    this.fittingDetail.pipe(takeWhile(() => this.alive)).subscribe(fitting => {
      this.selectedFitting = fitting;
    })
  }

  onAddItemToCatalog() {
    this.itemService.fittingAdded(this.selectedFitting);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systems.find(p => p.systemName === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }


  onDeleteSystem(id: string) {

    //for the non-ron persona, we have to delete from 
    //mongo and reduce on it in data persistence
    //this.configureFacade.deleteConfigure(id);
    //actually, the non-ron pesona can't delete systems from
    //the items tab per role is limited there

    //for the ron persona, we have to delete from SystemMaterial
    //and ConfigureItem (not for Estimate; only Tenanat?)

    //but what if the system is in use in the estimator's Configure table
     
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
