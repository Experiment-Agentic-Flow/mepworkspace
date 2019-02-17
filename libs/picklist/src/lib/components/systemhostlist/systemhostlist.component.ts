import { Material, Joint, SystemSetupViewModel, ItemService } from '@hcworkspace/persist';
import { RestConfigureService, EnvironmentEnum } from '@hcworkspace/persist';
import { ConfigureMaterialView } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';
import { MaterialViewModel } from  '@hcworkspace/persist';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit, OnDestroy {

  @ViewChild(DxListComponent) list: DxListComponent;

  //@Input() materialInstallList: MaterialViewModel[];
  @Input() systemsForEstimate: SystemSetupViewModel[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemForEstimate: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  selected: ConfigureMaterialView;
  private alive = true;
  context: string = EnvironmentEnum.estimate;
  constructor(private itemService: ItemService) {
  }

  ngOnInit() { 

 const systemsForEstimatevar = this.systemsForEstimate;
  }
  onItemSelected(e) {
    
    //only update one at a time, finish updating current before
    //being permissed to edit another
    const alreadyUpdating = this.systemsForEstimate.findIndex(w => w.update === true);
   // if (alreadyUpdating === -1) {
      this.systemsForEstimate.forEach(x => x.update = false);
      this.selected = e.itemData;
      this.selected.update = true;
      this.isUpdating.emit(true);
    //}
  }

  onSaveChanges(configured: SystemSetupViewModel, i) {
    this.systemsForEstimate[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(id: string, i) {
    this.itemService.getEstimateSystemSetupForEstimate(this.systemsForEstimate[i].estimateId).pipe(takeWhile(() => this.alive)).subscribe(data => {
      const viewData = data.find(rec => rec.id === this.systemsForEstimate[i].id && rec.context === this.context);

      this.systemsForEstimate[i].name = viewData.name;
      this.systemsForEstimate[i].color = viewData.color
      this.systemsForEstimate[i].pickLists = viewData.pickLists;
    });

    //allConfigure$ has mutated at this point so can't revert this way ..figuring out why
    // this.configureFacade.allConfigure$.pipe(takeWhile(() => this.alive)).subscribe(data => {
    //   const viewData = data.find(rec => rec.id === this.configuredSystems[i].id);
    //   this.configuredSystems[i].systemName = viewData.systemName;
    //   this.configuredSystems[i].systemColor = viewData.systemColor
    //   this.configuredSystems[i].materialJointList = viewData.materialJointList;
    // }
    // );
    this.systemsForEstimate[i].update = false;
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    this.deleteSystemForEstimate.emit(id);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemsForEstimate.find(p => p.name === systemName && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}

