import { flatMap, takeWhile } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

import { RestitemService } from './../../services/restitem.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RestSystemService, SystemMaterialView, Material, Joint, ItemService, ScheduleFittings, FittingDetail } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss']
})
export class ItemComponent implements OnInit, OnDestroy {

  alive: boolean;
  catalog = this.itemService.getNextGenCatalog();

  scheduleFittings: Observable<ScheduleFittings>;
  fittingDetail: Observable<FittingDetail>;
  selectedFitting: FittingDetail;
  catalogFitting: Observable<FittingDetail> = this.itemService.onFittingAddedToCatalog;

  systems: SystemMaterialView[];
  material: Material[];
  joint: Joint[];
  constructor(private toastService: ToastService,
    private itemService: ItemService,
    private restSystemService: RestSystemService) { 
      this.systems = new Array<SystemMaterialView>(); 
      this.alive = true;
    }
      

  }

  ngOnInit() {
    this.loadSystemMaterials();
    this.loadMaterials();
    //TODO: this needs to be data driven by material selected
    this.loadJoints();
    this.initScheduleFittings();
    this.initFittingDetail();
    this.initCatalog();
  }

  loadSystemMaterials() {
    this.restSystemService.getSystemMaterials().subscribe(data => {
      this.restSystemService.initSystemMaterials(data);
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
      (data: SystemMaterialView) => {
        this.systems.push(data);
        this.toastService.success("System Created");
      },
      (error) => {
        console.error(error.error);
        this.toastService.error("Error Creating Stystem");
      }
    );
  }

  // onCancelChanged(id: string, i) {
  //   const savedSystemMaterials$ =  this.restSystemService.getSystemMaterials();
  //   savedSystemMaterials$.subscribe(data => {
  //     const viewData = data.find(rec => rec.id === this.systems[i].id);
  //     this.systems[i].systemName = viewData.systemName;
  //     this.systems[i].systemColor = viewData.systemColor
  //     this.systems[i].materialJointView = viewData.materialJointView;
  //   });
  // }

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
    this.fittingDetail.pipe( takeWhile(() => this.alive ) ).subscribe( fitting => {
      this.selectedFitting = fitting;
    })
  }

  onAddItemToCatalog() {
    this.itemService.fittingAdded(this.selectedFitting);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
