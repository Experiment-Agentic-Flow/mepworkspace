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
  @Input() picklists:PickListViewModel[];
  @Output() deleteSelectedFitting: EventEmitter<Fitting> = new EventEmitter();
  //@Output() addSelectedFitting: EventEmitter<Fitting> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  fittings: Fitting[];
  showButtonsId = null;
  searchVisible: boolean;
  searchFilterVisible: boolean;

  constructor(private picklistService: ItemService) {  this.initSystemUpdate = this.initSystemUpdate.bind(this); }
 

  ngOnInit() {
    //for debugging
    //const myselectedPicklist = this.selectedPicklist;
    //const manufacturersList = this.manufacturers;
    const myPicklist = this.picklists;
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
    
    //start the stream to listen for updates to the system
    //fired from parent call after we add a BD item via beh subject
    this.initSystemUpdate();
  }


  initSystemUpdate() {
    const selectedPickListVar = this.selectedPicklist;
    this.picklistService.onSystemToUpdate.subscribe(system => {
      if (system) {
        if (system.pickLists) {
          const picklist = system.pickLists.find(v => v.id === selectedPickListVar.id);
          if(picklist.parts){
          picklist.parts.forEach(w => {
            if (this.fittings.findIndex(part => part.fittingEntryId === w.fittingMetaData.fittingEntryId) === -1)
              this.fittings.push(w.fittingMetaData);
          });
        }
      }
      }
    });
  }
  editPicklist(id: string){
    alert('work in progreses!')
    //inprogress create the edit piclist poup form
    //wire up to parent container to save the edited/renamed picklist
    const picklistId = id;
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


  // onAddBDSearchItem(fittingEntryId: string) {
  //   //this.configureFacade.createNewBDSearchItem(fittingEntryId);
  // }
}
