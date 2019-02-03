import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { SystemViewModel, PickListViewModel } from '@hcworkspace/persist';


class SystemData implements SystemViewModel {
  id: string;  context: string;
  estimateId: string;
  name: string;
  publish: boolean;
  color: string;
  uom: string;
  pickLists: PickListViewModel[];
  createdDate: string | Date;
}

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit {
  @Input() systems:SystemViewModel[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() picklistPartShown: EventEmitter<boolean> = new EventEmitter();
  @Output() systemCreated: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() saveSystems: EventEmitter<any> = new EventEmitter();

  currentColor = "#ffc0cb";

  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  newSystem: SystemViewModel = {
    id: null,
    estimateId: null,
    context: null,
    name: null,
    publish: false,
    color: this.currentColor,
    uom: null,
    pickLists: null,
    createdDate: null,
  }

  buttonOptionsCreateNewSystem: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnSaveNewSystem" },
    width: '100px'
  };

  showCreateNewSystem = false;
  isPopupVisible = false;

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
    // this.showCreateNewSystem = true;
    this.isPopupVisible = true;
  }

  onCancel(e) {
    this.isPopupVisible = false;
  }

  onBackButtonClicked(e){
    this.picklistPartVisible = false;
     this.picklistUpdateVisible = true;
  }

  onSaveSystems(){
    //save all systems back to Mongo, take a ticket winner!
    this.saveSystems.emit();
    // 2 legit -- 2 legit 2 emit
  }

  onSaveSystemWithPicklist(e){
    this.saveSystemWithPicklist.emit(e);
  }
}
