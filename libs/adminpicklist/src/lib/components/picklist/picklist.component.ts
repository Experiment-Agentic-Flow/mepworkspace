import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { PickListViewModel, Part, SystemViewModel } from '../../models/picklist.model';


@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit {
  @Input() systems:SystemViewModel[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() picklistPartShown: EventEmitter<boolean> = new EventEmitter();
  @Output() newSystemPopupVisible: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<SystemViewModel> = new EventEmitter();
  
  picklistUpdateVisible: boolean;
  picklistPartVisible: boolean;
  selectedSytem: SystemViewModel;
  selected: PickListViewModel;
  constructor() { }

  ngOnInit() {
    this.picklistUpdateVisible = true;
    this.picklistPartVisible = false;
    //for debugging
    //const systeminput = this.systems;
  }
  onItemSelected(e) {
    
    //only update one at a time, finish updating current before
    //being permissed to edit another
   // const alreadyUpdating = this.systems.findIndex(w => w.update === true);
   // if (alreadyUpdating === -1) {
      //e.element.style.backgroundColor = "lightyellow";
     // this.systems.forEach(x => x.update = false);
     // this.selected = e.itemData;
     // this.selected.update = true;
     // this.isUpdating.emit(true);
  //  }
  }

  onItemRendered(e){
    const c = e;
    e.itemElement.style.border = "solid"
    e.itemElement.style.borderColor = "black"
    e.itemElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginBottom = "15px"
    e.itemElement.parentElement.style.marginTop = "15px"
    return e.itemData;
  }

  onPicklistUpdateVisible(e){
    this.selectedSytem = e;
    this.picklistUpdateVisible = false;
    this.picklistPartVisible = true;
    this.picklistPartShown.emit(true);
  }

  onCreateSystem() {
    //need to emit this to parent container
   // this.popupVisible = true;
   this.newSystemPopupVisible.emit(true);
  }

  onBackButtonClicked(e){
    this.picklistPartVisible = false;
     this.picklistUpdateVisible = true;
  }

  onSaveSystems(){
    //save all systems back to Mongo, take a ticket winner!
  }

  onSaveSystemWithPicklist(e){
    this.saveSystemWithPicklist.emit(e);
  }
}
