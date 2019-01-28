import { Material, Joint } from '@hcworkspace/persist';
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

  @Input() materialInstallList: MaterialViewModel[];
  @Input() configuredMaterials: ConfigureMaterialView[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemMaterial: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<ConfigureMaterialView> = new EventEmitter();
  selected: ConfigureMaterialView;
  private alive = true;
  context: string = EnvironmentEnum.estimate;
  constructor(private restConfigureService: RestConfigureService) {
  }

  ngOnInit() { }
  onItemSelected(e) {
    
    //only update one at a time, finish updating current before
    //being permissed to edit another
    const alreadyUpdating = this.configuredMaterials.findIndex(w => w.update === true);
    console.log(this.configuredMaterials);

    if (alreadyUpdating === -1) {
      //e.element.style.backgroundColor = "lightyellow";
      this.configuredMaterials.forEach(x => x.update = false);
      this.selected = e.itemData;
      this.selected.update = true;
      this.isUpdating.emit(true);
    }
  }

  onSaveChanges(configured: ConfigureMaterialView, i) {
    this.configuredMaterials[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(id: string, i) {
    this.restConfigureService.getConfigureMaterialsForEstimate(this.configuredMaterials[i].estimateid).pipe(takeWhile(() => this.alive)).subscribe(data => {
      const viewData = data.find(rec => rec.id === this.configuredMaterials[i].id && rec.context === this.context);

      this.configuredMaterials[i].systemName = viewData.systemName;
      this.configuredMaterials[i].systemColor = viewData.systemColor
      this.configuredMaterials[i].materialJointList = viewData.materialJointList;
    });

    //allConfigure$ has mutated at this point so can't revert this way ..figuring out why
    // this.configureFacade.allConfigure$.pipe(takeWhile(() => this.alive)).subscribe(data => {
    //   const viewData = data.find(rec => rec.id === this.configuredSystems[i].id);
    //   this.configuredSystems[i].systemName = viewData.systemName;
    //   this.configuredSystems[i].systemColor = viewData.systemColor
    //   this.configuredSystems[i].materialJointList = viewData.materialJointList;
    // }
    // );
    this.configuredMaterials[i].update = false;
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    this.deleteSystemMaterial.emit(id);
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

