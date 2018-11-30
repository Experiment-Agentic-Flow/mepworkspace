import { flatMap, takeWhile } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

import { Component, OnInit, OnDestroy } from '@angular/core';
import { RestSystemService, SystemMaterialView, Material, Joint, ItemService, ScheduleFittings, FittingDetail, PartsBin } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.scss']
})
export class ItemComponent implements OnInit, OnDestroy {

  alive: boolean;
  catalog$ = this.itemService.getNextGenCatalog();
  partsBin: PartsBin[];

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
      this.partsBin = new Array<PartsBin>();

      const bin : PartsBin = {
        id: 'a',
        binName: 'stuff',
        parts: null
      }
      this.partsBin.push(bin);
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

  onSaveSystemMaterial(system: SystemMaterialView) {
    const systemMaterialView: SystemMaterialView = {
      id: system.id,
      systemId: system.systemId,
      systemName: system.systemName,
      systemColor: system.systemColor,
      materialJointView: system.materialJointView,
      sort: system.sort
    }


    this.restSystemService.addSystemMaterial(systemMaterialView).pipe(takeWhile(() => this.alive)).subscribe(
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
    this.fittingDetail.pipe(takeWhile(() => this.alive )).subscribe( fitting => {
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
