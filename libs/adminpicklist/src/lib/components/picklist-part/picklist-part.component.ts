import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import {
  Fitting,
  PickListViewModel,
  SystemViewModel,
  ManufacturerViewModel
} from '@hcworkspace/data-models/estimate-models';
import { AddPartModel } from '../../model/addPart.model';
import { ActivatedRoute } from '@angular/router';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

@Component({
  selector: 'mep-picklist-part',
  templateUrl: './picklist-part.component.html',
  styleUrls: ['./picklist-part.component.scss']
})
export class PicklistPartComponent implements OnInit, OnDestroy {
  @Input() system: SystemViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists: PickListViewModel[];
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() picklistNameUniqueEmit: EventEmitter<{ picklistName: string; id: string }> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{ fittingEntryIdVal: string }> = new EventEmitter();
  @Output() reorderParts: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() editSingleSystem: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() reorderPicklists: EventEmitter<PickListViewModel[]> = new EventEmitter();
  systems: SystemViewModel[];
  selectedPicklist: PickListViewModel;
  showManagedParts: boolean;
  fittings: Fitting[];
  udpatedSystem: SystemViewModel;
  sorting: boolean;
  alive = true;
  onPartsReorderd$ = this.picklistService.partsReordered$;
  onPartCrudRequest$ = this.picklistService.partCurdInProgress$;
  onPicklistsReorderd$ = this.picklistService.picklistsReordered$;
  onPicklistDeleted$ = this.picklistService.picklistDeleted$;
  constructor(private route: ActivatedRoute, private picklistService: PicklistService) {}

  ngOnInit() {
    this.systems = this.route.snapshot.data['systems'];
  }

  onReorderPicklists(e) {
    this.reorderPicklists.emit(this.allpicklists);
  }

  onSelectedPicklistEmit(e) {
    this.selectedPicklist = e;
    this.selectedPicklistEmit.emit(e);
    this.showManagedParts = true; //do we even need this? can show always even if empty
  }

  onBackButtonClicked(e) {
    this.backButtonClicked.emit(true);
  }

  onSaveSystemWithPicklist(e) {
    this.saveSystemWithPicklist.emit(e);
  }

  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

  onEditSelectedPicklist(e: PickListViewModel) {
    this.editSelectedPicklist.emit(e);
  }

  onDeleteSelectedPicklist(e: PickListViewModel) {
    this.deleteSelectedPicklist.emit(e);
  }

  onPicklistNameUniqueEmit(
    e //pickListUniqueModel
  ) {
    this.picklistNameUniqueEmit.emit(e);
  }

  onBDPartUniqueEmit(
    e //partUniqueModel
  ) {
    this.BDPartUniqueEmit.emit(e);
  }

  onReorderParts(e: PickListViewModel) {
    this.reorderParts.emit(e);
  }

  onEditSingleSystem(e: SystemViewModel) {
    this.editSingleSystem.emit(e);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  };

  isSystemNameValid(systemName: string, id: string): boolean {
    let isValid: boolean;
    // find any system except for (the proposed system itself when editing existing) that uses this name already
    if (this.systems) {
      //won't have any on the very first system
      const target = this.systems.find(
        p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id
      );
      if (!target) {
        isValid = true;
      } else {
        isValid = false;
      }
    } else {
      isValid = true;
    }
    return isValid;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
