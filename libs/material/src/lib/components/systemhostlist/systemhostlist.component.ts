import { AuthFacade, EstimatesFacade } from '@hcworkspace/persist';
import { RestConfigureService, EnvironmentEnum } from '@hcworkspace/persist';
import { ConfigureMaterial } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';
import { reduce, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit, OnDestroy {

  @ViewChild(DxListComponent) list: DxListComponent;

  @Input() configuredSystems: ConfigureMaterial[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemMaterial: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<ConfigureMaterial> = new EventEmitter();
  selected: ConfigureMaterial;
  private alive=true;
  context: string = EnvironmentEnum.estimate;
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  selectedEstimateId: string;
  constructor(private restConfigureService: RestConfigureService, private authFacade: AuthFacade, private estimateFacade: EstimatesFacade) {
  }

  ngOnInit() {
   
   this.selectedEstimates$.pipe(takeWhile(() => this.alive)).subscribe(estimate => {
    if (estimate) {
      this.selectedEstimateId = estimate.id;
    }
  });
  }
  onItemSelected(e) {
    this.selected = e.itemData;
    this.selected.update = true;
    this.isUpdating.emit(true);
  }

  onSaveChanges(configured: ConfigureMaterial, i) {
    this.configuredSystems[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(id: string, i) {
  
    this.restConfigureService.getConfigureMaterials(this.configuredSystems[i].estimateid).subscribe(data => {
      const viewData = data.find(rec => rec.id === this.configuredSystems[i].id &&
                                rec.context === this.context);
      this.configuredSystems[i].systemName = viewData.systemName;
      this.configuredSystems[i].systemColor = viewData.systemColor
      this.configuredSystems[i].materialJointList = viewData.materialJointList;
    });
    //allConfigure$ has mutated at this point so can't revert this way ..figuring out why
    // this.configureFacade.allConfigure$.pipe(takeWhile(() => this.alive)).subscribe(data => {
    //   const viewData = data.find(rec => rec.id === this.configuredSystems[i].id);
    //   this.configuredSystems[i].systemName = viewData.systemName;
    //   this.configuredSystems[i].systemColor = viewData.systemColor
    //   this.configuredSystems[i].materialJointList = viewData.materialJointList;
    // }
    // );
    this.configuredSystems[i].update = false;
    this.isUpdating.emit(false);
  }
 
  onDeleteSystem(id: string, i) {
    this.deleteSystemMaterial.emit(id);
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

