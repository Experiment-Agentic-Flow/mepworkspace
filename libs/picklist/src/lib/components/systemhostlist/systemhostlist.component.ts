import { SystemSetupViewModel, ItemService, PickListSetupViewModel, ContextSetting } from '@hcworkspace/persist';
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
  @Input() systemsForEstimate: SystemSetupViewModel[];
  @Input() tenantPicklistsForEstimate: PickListSetupViewModel[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemForEstimate: EventEmitter<string> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  selected: SystemSetupViewModel;
  private alive = true;
  context: ContextSetting = ContextSetting.Estimate;
  anySystemUpdating: boolean = false;
  
  constructor(private itemService: ItemService, private route: ActivatedRoute) {
  }

  ngOnInit() {
  }
  onItemSelected(e) {

    //cannot edit a JobItem System
    if (e.itemData.jobItem) {
      return;
    }
    //only update one at a time, finish updating current before
    //being permissed to edit another
    const alreadyUpdating = this.systemsForEstimate.findIndex(w => w.update === true);
    if (alreadyUpdating === -1) {
      this.systemsForEstimate.forEach(x => x.update = false);
      this.selected = e.itemData;
      this.selected.update = true;
      this.isUpdating.emit(true);
      this.anySystemUpdating = true;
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
    this.systemsForEstimate[i].update = false;
    this.saveSystem.emit(system);
  }

  onCancelChanged(id: string, i) {
    this.itemService.getEstimateSystemSetupForEstimate(this.systemsForEstimate[i].estimateId).pipe(takeWhile(() => this.alive)).subscribe(data => {
      const viewData = data.find(rec => rec.id === this.systemsForEstimate[i].id && rec.context === this.context);

      this.systemsForEstimate[i].name = viewData.name;
      this.systemsForEstimate[i].color = viewData.color
      this.systemsForEstimate[i].pickLists = viewData.pickLists;
    });
    this.systemsForEstimate.forEach(x => {
      x.update = false;
    });
    this.isUpdating.emit(false);
    this.anySystemUpdating = false;
  }

  onDeleteSystem(id: string, i) {
    this.deleteSystemForEstimate.emit(id);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemsForEstimate.find(p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id);
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }


  ngOnDestroy() {
    this.alive = false;
  }
}

