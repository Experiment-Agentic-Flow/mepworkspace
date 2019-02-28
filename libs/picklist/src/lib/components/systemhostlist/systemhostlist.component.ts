import { SystemSetupViewModel, ItemService, PickListViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { EnvironmentEnum } from '@hcworkspace/persist';
import { ConfigureMaterialView } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit, OnDestroy {

  @ViewChild(DxListComponent) list: DxListComponent;
  @Input() systemsForEstimate: Observable<SystemSetupViewModel[]>;
  @Input() tenantPicklistsForEstimate: Observable<PickListSetupViewModel[]>;
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemForEstimate: EventEmitter<string> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  selected: ConfigureMaterialView;
  private alive = true;
  context: string = EnvironmentEnum.estimate;
  estimateSystems: SystemSetupViewModel[];
  constructor(private itemService: ItemService, private route: ActivatedRoute) {
  }

  ngOnInit() {
    this.systemsForEstimate.subscribe(x => {
      this.estimateSystems = x;
    });
  }
  onItemSelected(e) {

    //only update one at a time, finish updating current before
    //being permissed to edit another
    const alreadyUpdating = this.estimateSystems.findIndex(w => w.update === true);
    if (alreadyUpdating === -1) {
      this.estimateSystems.forEach(x => x.update = false);
      this.selected = e.itemData;
      this.selected.update = true;
      this.isUpdating.emit(true);
    }
  }

  onItemRendered(e) {
    e.itemElement.style.border = "solid"
    e.itemElement.style.borderColor = "black"
    e.itemElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginTop = "15px"
    return e.itemData;
  }

  onSaveChanges(system: SystemSetupViewModel, i) {
    this.estimateSystems[i].update = false;
    this.saveSystem.emit(system);
  }

  onCancelChanged(id: string, i) {
    this.itemService.getEstimateSystemSetupForEstimate(this.estimateSystems[i].estimateId).pipe(takeWhile(() => this.alive)).subscribe(data => {
      const viewData = data.find(rec => rec.id === this.estimateSystems[i].id && rec.context === this.context);

      this.estimateSystems[i].name = viewData.name;
      this.estimateSystems[i].color = viewData.color
      this.estimateSystems[i].pickLists = viewData.pickLists;
    });
    this.estimateSystems.forEach(x => {
      x.update = false;
    });
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    this.deleteSystemForEstimate.emit(id);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.estimateSystems.find(p => p.name.toLowerCase() === systemName.toLowerCase() && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  
  ngOnDestroy() {
    this.alive = false;
  }
}

