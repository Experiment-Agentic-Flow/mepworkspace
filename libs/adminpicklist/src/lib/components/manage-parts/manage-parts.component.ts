import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { PickListViewModel, ManufacturerViewModel, SystemViewModel, ItemService, Hardware } from '@hcworkspace/persist';
import { AddPartModel } from '../../model/addPart.model';
import { DxFormComponent } from 'devextreme-angular';
import { DomSanitizer } from '@angular/platform-browser';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-manage-parts',
  templateUrl: './manage-parts.component.html',
  styleUrls: ['./manage-parts.component.scss']
})
export class ManagePartsComponent implements OnInit, OnDestroy {
  @Input() selectedPicklist: PickListViewModel;
  @Input() system: SystemViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists: PickListViewModel[];
  @Output() deleteSelectedFitting: EventEmitter<Hardware> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{ fittingEntryIdVal: string }> = new EventEmitter();
  @Output() picklistNameUniqueEmit: EventEmitter<{ picklistName: string, id: string, systemId: string }> = new EventEmitter();
  @ViewChild(DxFormComponent) editPicklistForm: DxFormComponent;
  pickListUniqueModel = { picklistName: '', id: '', systemId: '' };
  alive = true;
  showButtonsId = null;
  searchVisible: boolean;
  searchFilterVisible: boolean;
  systempicklists: PickListViewModel[];
  editPicklistPopupVisible: boolean;
  editPicklist = { name: null };
  newPart: Hardware;
  buttonOptionsEditPicklist: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnEditNewPicklist" },
    width: '100px'
  };
  itemService: any;

  constructor(private picklistService: ItemService, public sanitizer: DomSanitizer) {
    this.initSystemUpdate = this.initSystemUpdate.bind(this);
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
  }


  ngOnInit() {
    this.systempicklists = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
    //start the stream to listen for updates to the parts that roll up to a picklist
    //fired from parent call after we add a BD item via behavior subject
    this.initSystemUpdate();
    this.initPicklistDeleted();
  }

  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = picklist;
        // this.searchVisible = false;//we want to keep the bd search open while picking so commented out here
      }
    });
  }

  deletePicklist() {

    //devnote: take the system id out of the Picklist's collection of systems and save it.
    const systemDelete = this.selectedPicklist.systems.filter((str) => str !== this.system.id);
    this.selectedPicklist.systems = systemDelete;

    //emit the udpated selectedPicklist that now has the deleted 
    //system filered out of the picklist's systems string array
    this.deleteSelectedPicklist.emit(this.selectedPicklist);

  }


  //beh subject that wakes up when picklist is deleted
  initPicklistDeleted() {
    this.picklistService.onPicklistToDelete.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = null;
      }
    });
  }

  onFormSubmit() {
    const picklistEdited = this.selectedPicklist;
    picklistEdited.name = this.editPicklist.name;
    this.editSelectedPicklist.emit(picklistEdited);
    this.editPicklistPopupVisible = false;
  }

  cancelEditPicklistName(e) {
    this.editPicklistForm.instance.resetValues();
    this.editPicklistPopupVisible = false;
  }

  validateCallBackPicklistNotTaken(e) {
    let result: boolean;
    this.pickListUniqueModel = { picklistName: e.value, id: this.selectedPicklist.id, systemId: this.system.id };
    this.picklistNameUniqueEmit.emit(this.pickListUniqueModel);
    this.picklistService.onPicklistNameUnique.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      result = picklist;
      e.isValid = result;
    });
    return e.isValid;
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons() {
    this.showButtonsId = null;
  }


  deleteItem(data: Hardware) {
    const hardwareIndex = this.selectedPicklist.parts.findIndex(x => x.id === data.id);
    this.selectedPicklist.parts.splice(hardwareIndex, 1);

    //we have the hardware
    //find it in the selected picklikst, splice it out
    //and save picklist
    this.editSelectedPicklist.emit(this.selectedPicklist);
  }

  addItem(e) {
    this.searchVisible = true;
  }


  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

  onBDPartUniqueEmit(e)//partUniqueModel
  {
    this.BDPartUniqueEmit.emit(e);
  }

  onCancelNewItem(e) {
    this.searchVisible = false;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
