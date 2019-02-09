import { AddPartModel } from './../../model/addPart.model';
import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { SystemViewModel, PickListViewModel, ManufacturerViewModel } from '@hcworkspace/persist';


class SystemData implements SystemViewModel {
  id: string;  
  context: string;
  publish: boolean;
  estimateId: string;
  name: string;
  color: string;
  uom: string;
  createdDate: string | Date;
  modifiedDate: string | Date;
}

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit {
  @Input() systems:SystemViewModel[];
  @Input() manufacturers:ManufacturerViewModel[];
  @Input() allpicklists:PickListViewModel[];
  @Output() picklistPartShown: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystems: EventEmitter<SystemViewModel[]> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() deleteSystemSelected: EventEmitter<string> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
 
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
    createdDate: null,
    modifiedDate: null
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
  picklistUpdateVisible: boolean;
  picklistPartVisible: boolean;
  selectedSytem: SystemViewModel;
  selected: PickListViewModel;
  constructor() { }

  ngOnInit() {
    //for debugging
    //const myPicklist = this.allpicklists;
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


  onAddNewBDItem(e){
    this.addNewBDItem.emit(e);
  }
  onSaveSystemWithPicklist(e){
    this.saveSystemWithPicklist.emit(e);
  }

  onFormSubmit(e) {
    const data: SystemData = new SystemData();
    data.color = this.currentColor;
    data.name = this.newSystem.name;
    data.uom = this.newSystem.uom;
    data.context = 'SEED';

    this.newSystem.name = '';
    this.newSystem.uom = '';

    this.isPopupVisible = false;
    this.systems.push(data);
    this.saveSystems.emit(this.systems);
  }


  onColorChange(e) {
    this.currentColor = e;

  }

  validateCallBackSystemNotTaken(e) {
    //const result = this.onBeforeSavingSystem(e.value, this.newSystemMaterial.id);
    // e.isValid = result;
    return true;
    // return e.isValid;
  }

  onDeleteSystemSelected(e){
    this.deleteSystemSelected.emit(e);
  }

  onEditSelectedPicklist(e: PickListViewModel){
    this.editSelectedPicklist.emit(e);
  }

  onSelectedPicklistEmit(e)
  {
     this.selectedPicklistEmit.emit(e);
  }

}
