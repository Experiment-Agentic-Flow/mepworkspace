import { FittingView, ConfigureItemView, Fitting, Part, FittingDetailCustomer, RestConfigureService, FittingCatalog, ConfigureMaterialView, MaterialJointView, BinPart } from '@hcworkspace/persist';
import { EnvironmentEnum, AuthFacade } from '@hcworkspace/persist';
import { flatMap, takeWhile } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

import { Component, OnInit, OnDestroy } from '@angular/core';
import { RestSystemService, Material, Joint, ItemService, ScheduleFittings, FittingDetail, PartsBin } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { SystemCategory } from '../../models/systemcategory.model';
import { confirm } from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss']
})
export class ItemComponent implements OnInit, OnDestroy {

  alive: boolean;
  catalog$ = this.itemService.getNextGenCatalog();
  selectedSystemBins: ConfigureItemView;
  selectedTabIndex: number;
  currentFittingView: FittingView[];
  partsBin: PartsBin[];
  scheduleFittings$: Observable<ScheduleFittings>;
  fittingDetail$: Observable<FittingDetail>;
  picklistDetail: FittingDetail;
  selectedFitting: Fitting;
  selectedFittingDetail: FittingDetail;
  selectedFittingDetailCustomer: FittingDetailCustomer;
  catalogFitting: Observable<FittingDetail> = this.itemService.onFittingAddedToCatalog;

  fittings: FittingView[];
  configureItems: ConfigureItemView[];

  configureMaterialList: ConfigureMaterialView[];
  material: Material[];
  joint: Joint[];
  fitting: FittingView[];
  selectedConfigureMaterial: ConfigureMaterialView;
  selectedConfigureItem: ConfigureItemView;
  dummyConfigureItem: ConfigureItemView = {
    id: null,
    estimateid: null,
    systemMaterialId: null,
    fittingView: null,//our tabs with items in them
    context: null,
    createdDate: null,
    modifiedDate: null
  };

  partDuplicateIndex: number;
  partToRemoveIndex: number;
  context: string;
  addToCatalog: boolean;
  removeFromCatalog: boolean;


  constructor(private toastService: ToastService,
    private itemService: ItemService,
    private restSystemService: RestSystemService,
    private restConfigureService: RestConfigureService,
    private authFacade: AuthFacade) {
    this.onFittingSelected = this.onFittingSelected.bind(this);
    this.initCatalog = this.initCatalog.bind(this);
    this.alive = true;
    this.partsBin = new Array<PartsBin>();
    const bin: PartsBin = {
      id: 'a',
      binName: 'stuff',
      parts: null
    }
    this.partsBin.push(bin);

  }

  ngOnInit() {
    this.getContext();

    //TODO: these calls need to consider what role the end user is and use use the itemserivce.context lookup
    //enumerator to fetch the data
    this.loadConfigureMaterials();
    this.loadMaterials();
    //TODO: joints needs to be data driven by material selected
    this.loadJoints();
    this.initScheduleFittings();
    this.initFittingDetail();
    // this.initFittingCustomerDetail();
    this.initCatalog();
    // this.initCustomerCatalog();
    this.loadConfigureItems();
  }


  loadConfigureItems() {
    this.restSystemService.getConfigureItems('').pipe(takeWhile(() => this.alive)).subscribe(data => {

      this.configureItems = data;
      this.selectedConfigureItem = data.find(rec => rec.systemMaterialId === this.selectedConfigureMaterial.id &&
        rec.context === this.context);  //pick the zeroth to default to and has to be in the current end user's context

      //  if (this.selectedConfigureItem) {
      this.currentFittingView = this.selectedConfigureItem.fittingView;
      //  }
      this.selectedTabIndex = 0;
    });
  }

  loadConfigureMaterials() {
    this.restSystemService.getConfigureMaterials("").pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initSystemMaterials(data.filter(x => x.context === this.context));
      this.configureMaterialList = data.filter(x => x.context === this.context);
      this.selectedConfigureMaterial = this.restSystemService.ConfigureMaterialList[0];  //pick the zeroth to default to
    });
  }

  loadMaterials() {
    this.restSystemService.getMaterials().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initMaterials(data);
      this.material = this.restSystemService.Materials;
    });
  }

  loadJoints() {
    this.restSystemService.getJoints().pipe(takeWhile(() => this.alive)).subscribe(data => {
      this.restSystemService.initJoints(data);
      this.joint = this.restSystemService.Joints;
    });
  }


  //TODO: this will be refactored to write to ConfigureMaterial table where context === this.context
  onSaveSystemMaterial(systemCategory: SystemCategory) {
    systemCategory.configurematerialview.context = this.context; //will be SEED or TENANT only
    this.restConfigureService.addConfigureMaterial(systemCategory.configurematerialview).subscribe(
      (data: ConfigureMaterialView) => {
        //only push new systems on to the list
        if (systemCategory.configurematerialview.id === null) {
          this.configureMaterialList.push(data);
        }
        this.onSystemSelected(data.id, false);
        this.toastService.success("System Created");
      },
      (error) => {
        console.error(error.error);
        this.toastService.error("Error Creating System");
      }
    );

    if (systemCategory.configureitemview !== null) {
      systemCategory.configureitemview.context = this.context;
      systemCategory.configureitemview.id = this.selectedConfigureItem.id;
      this.restSystemService.addConfigureItem(systemCategory.configureitemview).subscribe(
        data => {
          this.selectedConfigureItem.id = data.id;
          this.configureItems.push(data);
          if (systemCategory.configurematerialview.id) {
            this.onSystemSelected(systemCategory.configurematerialview.id, false);
          }
          this.toastService.success("Material Category(s) Created");
        },
        (error) => {
          console.error(error.error);
          this.toastService.error("Error Creating Material Category(s)");
        }
      );
    }
  }

  private getContext() {
    this.authFacade.isTrimbleAdmin$.subscribe(data => {
      if (data) {
        this.context = EnvironmentEnum.seed;
      }
      else {
        this.context = EnvironmentEnum.tenant;
      }
    });

  }

  onScheduleSelected(scheduleId: string) {
    this.itemService.scheduleSelected(scheduleId);
  }

  initScheduleFittings() {
    this.scheduleFittings$ = this.itemService.onScheduleSelected.pipe(
      flatMap(id => {
        return this.itemService.getSchedule(id)
      })
    )
  }

  onFittingSelected(fitting: FittingCatalog) {
    this.selectedFitting = fitting;
    this.addToCatalog = fitting.addToCatalog;
    this.removeFromCatalog = fitting.removeFromCatalog;
    this.itemService.fittingSelected(fitting.fittingEntryId);
  }

  onFittingSelectedCustomer(fitting: BinPart) {
    this.picklistDetail = fitting.fittingDetail;
    // this.itemService.fittingSelectedCustomer(fitting.fittingMetaData.fittingEntryId);
    // this.addToCatalog = fitting.addToCatalog;
    // this.removeFromCatalog = fitting.removeFromCatalog;
  }



  // onFittingSelectedCustomer(fitting: FittingCatalog) {
  //   this.itemService.fittingSelectedCustomer(fitting.fittingEntryId);
  //   this.addToCatalog = fitting.addToCatalog;
  //   this.removeFromCatalog = fitting.removeFromCatalog;
  // }

  initFittingDetail() {
    this.fittingDetail$ = this.itemService.onFittingSelected.pipe(
      flatMap(id => {
        return this.itemService.getFittingDetail(id);
      })
    );
  }

  // initFittingCustomerDetail() {
  //   this.picklistDetail$ = this.itemService.onFittingSelectedCustomer.pipe(
  //     flatMap(id => {
  //       return this.itemService.getFittingDetailCustomer(id)
  //     })
  //   );
  // }

  initCatalog() {
    this.fittingDetail$.pipe(takeWhile(() => this.alive)).subscribe(fitting => {
      this.selectedFittingDetail = fitting;
      if (this.addToCatalog && fitting.fittingEntryID === this.selectedFitting.fittingEntryId) {
        this.onAddItemToCatalog();
      }
    });
  }

  // initCustomerCatalog() {
  //   this.picklistDetail$.pipe(takeWhile(() => this.alive)).subscribe(fitting => {
  //     this.selectedFittingDetailCustomer = fitting;
  //     if (this.removeFromCatalog) {
  //       this.onRemoveItemFromCatalog();
  //     }
  //   })
  // }

  onAddItemToCatalog() {
    const targetTab = this.currentFittingView[this.selectedTabIndex];
    if (!targetTab.parts) {
      targetTab.parts = new Array<Part>();
    }

    const targetPart: Part = {
      fittingMetaData: this.selectedFitting,
      fittingDetail: this.selectedFittingDetail
    }

    if (this.selectedFitting.fittingEntryId !== this.selectedFittingDetail.fittingEntryID) {
      alert('meta detail mismatch!');
    }

    this.partDuplicateIndex = targetTab.parts.findIndex(x => x.fittingMetaData.fittingEntryId === targetPart.fittingMetaData.fittingEntryId);
    if (this.partDuplicateIndex !== -1) {
      this.toastService.warning("Item already exists in catalog.")
      return;
    }
    targetTab.parts.push(targetPart);
  }

  onDeleteSelectedFitting(fitting: BinPart) {
    const targetTab = this.currentFittingView[this.selectedTabIndex];
    if (targetTab.parts) { // else this is an error
      this.partToRemoveIndex = targetTab.parts.findIndex(x => x.fittingMetaData.fittingEntryId === fitting.fittingMetaData.fittingEntryId);    
      targetTab.parts.splice(this.partToRemoveIndex, 1);
    }
    else {
      alert('deleting parts from a tab that doesnt exist?');
    }
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    let isValid: boolean;
    // find any system that uses this name already
    const target = this.configureMaterialList.find(p => p.systemName === systemName && p.id !== id);
    if (!target) {
      isValid = true;
    }
    else {
      isValid = false;
    }
    return isValid;


    // const selectedSystem = this.configureMaterialList.find(p => p.systemName === systemName && p.id !== id);
    // if (selectedSystem !== undefined) {
    //   return false;
    // }
    // return true;
  }
  onDeleteSystem(configureMaterialId: string) {

    //for the non-ron persona, we have to delete from 
    //mongo and reduce on it in data persistence
    //this.configureFacade.deleteConfigure(id);
    //actually, the non-ron pesona can't delete systems from
    //the items tab per role is limited there

    //for the ron persona, we have to delete from ConfigureMaterial
    //and ConfigureItem (not for Estimate or Seed; only Tenant?)

    //but what if the system is in use in the estimator's ConfigureMaterial table/context: ESTIMATE

    const result = confirm('Are you sure you want to delete this System and Categories?', 'Delete System');
    result.then((dialogResult: any) => {
      if (dialogResult) {
      this.restConfigureService.deleteConfigureMaterial(configureMaterialId).subscribe(
        data => {
          this.selectedConfigureMaterial = this.restSystemService.ConfigureMaterialList[0];  //pick the zeroth to default to
          const configureMaterialDelete = this.configureMaterialList.findIndex(x=>x.id === configureMaterialId);
          this.configureMaterialList.splice(configureMaterialDelete, 1);
          this.toastService.success("System and Category(s) Deleted");
        },
        (error) => {
          console.error(error.error);
          this.toastService.error("Error Deleting System and Category(s)");
        }
      );
      }
    });

  }

  onSystemSelected(systemId: string, isCancel: boolean) {
     this.selectedConfigureMaterial = this.configureMaterialList.find(y => y.id === systemId);
     this.selectedConfigureMaterial.materialJointList = this.selectedConfigureMaterial.materialJointList.filter(x=>x.id !== null);
    const target = this.configureItems.find(x => x.systemMaterialId === systemId);
    if (target !== undefined) {   
      if(isCancel){
        //go get the systemName before edit
        this.restSystemService.getConfigureMaterials("").pipe(takeWhile(() => this.alive)).subscribe(data => {
          const configureMat = data.find(x => x.context === this.context && x.id === systemId);
          this.selectedConfigureMaterial.systemName = configureMat.systemName;
        });
        this.currentFittingView = target.fittingView.filter(x=>x.id !== null);
      }
      else{
        this.currentFittingView = target.fittingView;
      }
      target.fittingView = this.currentFittingView;
      this.selectedConfigureItem = target;
    }
    else {
      const dummyConfigureItem: ConfigureItemView = {
        id: null,
        estimateid: null,
        systemMaterialId: systemId,
        fittingView: new Array<FittingView>(),//our tabs with items in them
        context: null,
        createdDate: null,
        modifiedDate: null
      };

      this.selectedConfigureItem = dummyConfigureItem;
      this.configureItems.push(this.selectedConfigureItem);
      this.currentFittingView = dummyConfigureItem.fittingView;
    }
    this.selectedTabIndex = 0;
  }

  onTabSelected(e) {
    this.selectedTabIndex = e;
  }

  onAddMaterial(materialJointView: MaterialJointView[]) {
    materialJointView.push({ materialId: 0, jointId: null, id: null, materialName: null, base64ImageMaterial: null, jointName: null, used: false });
  }

  onAddFitting(selectedConfigureItem: ConfigureItemView) {
    const fitting: FittingView[] = [{ id: null, fittingName: null, parts: null }];
    if (selectedConfigureItem === undefined) {
      const dummyConfigureItem: ConfigureItemView = {
        id: null,
        estimateid: null,
        systemMaterialId: null,
        fittingView: fitting,//our tabs with items in them,
        context: null,
        createdDate: null,
        modifiedDate: null
      };
      this.selectedConfigureItem = dummyConfigureItem;
    }
    else {
      const fittingInstance: FittingView = { id: null, fittingName: null, parts: null };
      this.selectedConfigureItem.fittingView.push(fittingInstance);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
