import { RestConfigureService, ConfigureFacade } from '@hcworkspace/persist';
import { Configure } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit {

  @ViewChild(DxListComponent) list: DxListComponent;

  @Input() configuredSystems: Configure[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemMaterial: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<Configure> = new EventEmitter();
  selected: Configure;
  //private alive=true;

  constructor(private restConfigureService: RestConfigureService) {
  }

  ngOnInit() {

  }
  onItemSelected(e) {
    this.selected = e.itemData;
    this.selected.update = true;
    this.isUpdating.emit(true);
  }

  onSaveChanges(configured: Configure, i) {
    this.configuredSystems[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(id: string, i) {
    const savedConfigs$ = this.restConfigureService.getConfigures(this.configuredSystems[i].estimateid);
    savedConfigs$.subscribe(data => {
      const viewData = data.find(rec => rec.id === this.configuredSystems[i].id);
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

  // ngOnDestroy() {
  //   this.alive = false;
  // }
}

