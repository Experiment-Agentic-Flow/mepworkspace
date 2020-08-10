import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { takeWhile } from 'rxjs/operators';
import {
  ContextSetting,
  SystemSetupViewModel,
  PickListSetupViewModel,
  PicklistService
} from '@hcworkspace/hcui/picklist/data-access';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit, OnDestroy {
  @ViewChild(DxListComponent, { static: true }) list: DxListComponent;
  @Input() systemsForEstimate: SystemSetupViewModel[];
  @Input() tenantPicklistsForEstimate: PickListSetupViewModel[];
  @Input() selectedScheduleItems: PickListSetupViewModel[];
  @Input() estimateIndustry: DiscriminatorIndustry;
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemForEstimate: EventEmitter<string> = new EventEmitter();
  @Output() saveSystem: EventEmitter<SystemSetupViewModel> = new EventEmitter();
  @Output() moveScheduleItems: EventEmitter<number> = new EventEmitter();
  selected: SystemSetupViewModel;
  context: ContextSetting = ContextSetting.Estimate;
  anySystemUpdating = false;
  alive = true;
  @Input() inAddMode = false;

  constructor(private picklistService: PicklistService) {}

  ngOnInit() {}

  onItemSelected(e) {
    //cannot edit a JobItem System or switch to edit while moving schedule item
    if (e.itemData.jobItem || (this.selectedScheduleItems && this.selectedScheduleItems.length > 0)) {
      return;
    }
    //only update one at a time, finish updating current before
    //being permissed to edit another
    const alreadyUpdating = this.systemsForEstimate.findIndex(w => w.update === true);
    if (alreadyUpdating === -1) {
      this.systemsForEstimate.forEach(x => (x.update = false));
      this.selected = e.itemData;
      this.selected.update = true;
      this.isUpdating.emit(true);
      this.anySystemUpdating = true;
    }
  }

  onItemRendered(e) {
    e.itemElement.style.border = 'solid';
    e.itemElement.style.borderColor = 'black';
    e.itemElement.style.marginBottom = '15px';
    e.itemElement.parentElement.style.marginBottom = '15px';
    e.itemElement.parentElement.style.marginTop = '15px';
    return e.itemData;
  }

  onSaveChanges(system: SystemSetupViewModel, i) {
    this.systemsForEstimate[i].update = false;
    this.saveSystem.emit(system);
    // this is hack to get change detection to fire, the approach of hiding/disabling elements based on the state of a sibling
    // which is what I think is being attempted by this flag needs to to be re-worked.
    setTimeout(() => (this.anySystemUpdating = false));
  }

  onCancelChanged(synchronizeTrackPicklists: (boolean) => void, i: number) {
    this.picklistService
      .getEstimateSystemSetupForEstimate(this.systemsForEstimate[i].estimateId, this.estimateIndustry)
      .pipe(takeWhile(() => this.alive))
      .subscribe(data => {
        const viewData = data.find(rec => rec.id === this.systemsForEstimate[i].id && rec.context === this.context);

        this.systemsForEstimate[i].name = viewData.name;
        this.systemsForEstimate[i].color = viewData.color;
        this.systemsForEstimate[i].pickLists = viewData.pickLists;

        // Keep trackPicklists in sync with systemForEstimate.pickLists
        synchronizeTrackPicklists(false);
      });
    this.systemsForEstimate.forEach(x => {
      x.update = false;
    });
    this.isUpdating.emit(false);
    this.anySystemUpdating = false;
  }

  onDeleteSystem(id: string) {
    this.deleteSystemForEstimate.emit(id);
    this.anySystemUpdating = false;
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  };

  isSystemNameValid(systemName: string, id: string): boolean {
    const selectedSystem = this.systemsForEstimate.find(
      p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id
    );
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }

  onMoveScheduleItems(index: number) {
    this.moveScheduleItems.emit(index);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
