import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { PicklistsFacade, NewJobItemViewModel, NewJobItemViewModelCopy } from '@hcworkspace/persist';


@Component({
  selector: 'mep-job-item',
  templateUrl: './job-item.component.html',
  styleUrls: ['./job-item.component.scss']
})
export class JobItemComponent implements OnInit {

  sizeLov = ['1/4', '3/8', '1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/4', '2-1/2', '3', '3-1/4', '3-1/2', '4', '4-1/4', '4-1/2', '5', '6', '7', '8', '9', '10', '11', '12'];
  allJobItemPicklists$ = this.picklistFacade.allJobItemPicklists$;
  //takeoffPicklistId$ = this.picklistFacade.takeoffPicklistId$;

  @Input() jobItem: NewJobItemViewModel;
  @Output() createItem: EventEmitter<NewJobItemViewModelCopy> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  jobItemCopy: NewJobItemViewModelCopy;
  @ViewChild(DxFormComponent) jobItemForm: DxFormComponent;
  @ViewChild("sizeTwoDDL") disableSizeTwoCb: DxSelectBoxComponent;
  @ViewChild("sizeThreeDDL") disableSizeThreeCb: DxSelectBoxComponent;
  
  constructor(private picklistFacade: PicklistsFacade) {
    this.sizeOneChanged = this.sizeOneChanged.bind(this);
    this.sizeTwoChanged = this.sizeTwoChanged.bind(this);
   }

  ngOnInit() {
    this.disableSizeTwoCb.disabled = true;
    this.disableSizeThreeCb.disabled = true;
  }

  sizeOneChanged() {
  this.disableSizeTwoCb.disabled = false;
  }

  sizeTwoChanged() {
   this.disableSizeThreeCb.disabled = false;
  }

  onFormSubmit() {
    this.jobItemCopy = new NewJobItemViewModelCopy();
    this.jobItemCopy.shortDescription = this.jobItem.itemType ? 'pipe' : 'other';
    this.jobItemCopy.estimateId = this.jobItem.estimateId;
    this.jobItemCopy.itemName = this.jobItem.itemName;
    this.jobItemCopy.laborHours = this.jobItem.laborHours;
    this.jobItemCopy.unitPrice = this.jobItem.laborHours;
    this.jobItemCopy.picklistId = this.jobItem.picklistId;
    //devnote: concatenate sizeOne, sizeTwo and SizeThree separating sizeOne and SizeTwo by an 'x' and separating sizeTwo and sizeThree by an 'x' for a single size datafield to send to data layer
    let jobItemCondensedSizeVar = this.jobItem.sizeOne;

    if (this.jobItem.sizeTwo){
      jobItemCondensedSizeVar = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo; 
    }
    if (this.jobItem.sizeThree){
      jobItemCondensedSizeVar = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo + 'x' + this.jobItem.sizeThree; 
    }

    this.jobItemCopy.size = jobItemCondensedSizeVar;    
    this.createItem.emit(this.jobItemCopy);
    this.jobItemForm.instance.resetValues();
  }

  onCancel() {
    this.cancelItem.emit();
    this.jobItemForm.instance.resetValues();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

}
