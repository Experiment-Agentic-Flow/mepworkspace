import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Fitting, PickListViewModel, ManufacturerViewModel, SystemViewModel, ItemService } from '@hcworkspace/persist';
import { AddPartModel } from '../../model/addPart.model';

@Component({
  selector: 'mep-manage-parts',
  templateUrl: './manage-parts.component.html',
  styleUrls: ['./manage-parts.component.scss']
})
export class ManagePartsComponent implements OnInit {
  @Input() selectedPicklist: PickListViewModel;
  @Input() system: SystemViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists:PickListViewModel[];
  @Output() deleteSelectedFitting: EventEmitter<Fitting> = new EventEmitter();
  //@Output() addSelectedFitting: EventEmitter<Fitting> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  fittings: Fitting[];
  showButtonsId = null;
  searchVisible: boolean;
  searchFilterVisible: boolean;
  systempicklists: PickListViewModel[];
  editPicklistPopupVisible: boolean;
  editPicklist = {name: null};
  
  buttonOptionsEditPicklist: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnEditNewPicklist" },
    width: '100px'
  };

  constructor(private picklistService: ItemService) {  this.initSystemUpdate = this.initSystemUpdate.bind(this); }
 

  ngOnInit() {
    //for debugging
    //const myselectedPicklist = this.selectedPicklist;
    //const manufacturersList = this.manufacturers;
    //const myPicklist = this.allpicklists;
    this.fittings = new Array<Fitting>();

    //get fittings first time selecting the picklist
    if (this.selectedPicklist) {
      if (this.selectedPicklist.parts) {
        this.selectedPicklist.parts.forEach(element => {
          this.fittings.push(element.fittingMetaData);
        });
      }
    }
    const addItem: Fitting = {
      fittingEntryId: '-1',
      fittingIDNumber: '', longDescription: 'Add new item',
      imageBase64: '../assets/images/AddItemPlus.png'
    }

    this.fittings.unshift(addItem);
    this.systempicklists = this.allpicklists.filter(x=>x.systems.indexOf(this.system.id) !== -1);
    //start the stream to listen for updates to the parts that roll up to a picklist
    //fired from parent call after we add a BD item via behavior subject
    this.initSystemUpdate();
  }


  initSystemUpdate() {
    const selectedPickListVar = this.selectedPicklist;
    this.picklistService.onPicklistToUpdate.subscribe(pickllist => {
      if (pickllist) {
        if (this.systempicklists ) {
          const picklist = this.systempicklists.find(v => v.id === selectedPickListVar.id);
          if(picklist.parts){
          picklist.parts.forEach(w => {
            if (this.fittings.findIndex(part => part.fittingEntryId === w.fittingMetaData.fittingEntryId) === -1)
              this.fittings.push(w.fittingMetaData);
              this.searchVisible = false;
          });
        }
      }
      }
    });
  }

  onFormSubmit(){
    const picklistEdited = this.selectedPicklist;
    picklistEdited.name = this.editPicklist.name;
    this.editSelectedPicklist.emit(picklistEdited);
    this.editPicklistPopupVisible = false;
  }

  validateCallBackPicklistNotTaken(e) {
    //todo: plumb this
    return true;
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons() {
    this.showButtonsId = null;
  }

  deleteItem(data: Fitting) {
    this.deleteSelectedFitting.emit(data);
  }

  addItem(e) {
    this.searchVisible = true;
  }

  filterItem(e) {
    this.searchFilterVisible = true;
  }

  searchCancelItem(e) {
    this.searchVisible = false;
  }

  searchFilterCancelItem(e) {
    this.searchFilterVisible = false;

  }

  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

}
