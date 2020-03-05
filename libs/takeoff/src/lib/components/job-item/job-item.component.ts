import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { PicklistsFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { NewJobItemViewModel, NewJobItemViewModelCopy } from '@hcworkspace/data-models/estimate-models';


@Component({
  selector: 'mep-job-item',
  templateUrl: './job-item.component.html',
  styleUrls: ['./job-item.component.scss']
})
export class JobItemComponent implements OnInit {

  allJobItemPicklists$ = this.picklistFacade.allJobItemPicklists$;
  //takeoffPicklistId$ = this.picklistFacade.takeoffPicklistId$;

  @Input() jobItem: NewJobItemViewModel;
  @Input() sizeLov: [];
  @Input() currencySymbol$: Observable<string>;
  @Output() createItem: EventEmitter<NewJobItemViewModelCopy> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  jobItemCopy: NewJobItemViewModelCopy;
  @ViewChild(DxFormComponent, { static: true }) jobItemForm: DxFormComponent;
  @ViewChild("sizeTwoDDL", { static: true }) disableSizeTwoCb: DxSelectBoxComponent;
  @ViewChild("sizeThreeDDL", { static: true }) disableSizeThreeCb: DxSelectBoxComponent;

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
    this.jobItemCopy.laborHours = this.jobItem.laborHours ? this.jobItem.laborHours : 0.000;
    this.jobItemCopy.unitPrice = this.jobItem.unitPrice ?  this.jobItem.unitPrice : 0.00;
    this.jobItemCopy.picklistId = this.jobItem.picklistId;
    //devnote: concatenate sizeOne, sizeTwo and SizeThree separating sizeOne and SizeTwo by an 'x' and separating sizeTwo and sizeThree by an 'x' for a single size datafield to send to data layer
    let jobItemSizeCollapse = this.jobItem.sizeOne;

    if (this.jobItem.sizeTwo){
      jobItemSizeCollapse = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo;
    }
    if (this.jobItem.sizeThree){
      jobItemSizeCollapse = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo + 'x' + this.jobItem.sizeThree;
    }

    this.jobItemCopy.size = jobItemSizeCollapse;
    this.createItem.emit(this.jobItemCopy);
    this.jobItemForm.instance.resetValues();
  }

  onCancel() {
    this.disableSizeTwoCb.disabled = true;
    this.disableSizeThreeCb.disabled = true;
    this.cancelItem.emit();
    this.jobItemForm.instance.resetValues();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }

}
