import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { PicklistsFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { NewJobItemViewModel, NewJobItemViewModelCopy } from '@hcworkspace/data-models/estimate-models';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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
  @ViewChild('sizeOneDDL', { static: true }) sizeOneCb: DxSelectBoxComponent;
  @ViewChild('sizeTwoDDL', { static: true }) sizeTwoCb: DxSelectBoxComponent;
  @ViewChild('sizeThreeDDL', { static: true }) sizeThreeCb: DxSelectBoxComponent;
  isCHLicense: boolean;

  constructor(private picklistFacade: PicklistsFacade, private takeoffStateService: StateService) {
    this.sizeOneChanged = this.sizeOneChanged.bind(this);
    this.sizeTwoChanged = this.sizeTwoChanged.bind(this);

    this.takeoffStateService.isCHLicense$.pipe(take(1)).subscribe(isCHFlag => (this.isCHLicense = isCHFlag));
  }

  ngOnInit() {
    if (this.isCHLicense) {
      this.sizeOneCb.visible = false;
      this.sizeTwoCb.visible = false;
      this.sizeThreeCb.visible = false;
    } else {
      this.sizeTwoCb.disabled = true;
      this.sizeThreeCb.disabled = true;
    }
  }

  sizeOneChanged() {
    this.sizeTwoCb.disabled = false;
  }

  sizeTwoChanged() {
    this.sizeThreeCb.disabled = false;
  }

  onFormSubmit() {
    this.jobItemCopy = new NewJobItemViewModelCopy();
    this.jobItemCopy.shortDescription = this.jobItem.itemType ? 'pipe' : 'other';
    this.jobItemCopy.estimateId = this.jobItem.estimateId;
    this.jobItemCopy.itemName = this.jobItem.itemName;
    this.jobItemCopy.laborHours = this.jobItem.laborHours ? this.jobItem.laborHours : 0.0;
    this.jobItemCopy.unitPrice = this.jobItem.unitPrice ? this.jobItem.unitPrice : 0.0;
    this.jobItemCopy.picklistId = this.jobItem.picklistId;
    //devnote: concatenate sizeOne, sizeTwo and SizeThree separating sizeOne and SizeTwo by an 'x' and separating sizeTwo and sizeThree by an 'x' for a single size datafield to send to data layer
    let jobItemSizeCollapse = this.jobItem.sizeOne;

    if (this.jobItem.sizeTwo) {
      jobItemSizeCollapse = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo;
    }
    if (this.jobItem.sizeThree) {
      jobItemSizeCollapse = this.jobItem.sizeOne + 'x' + this.jobItem.sizeTwo + 'x' + this.jobItem.sizeThree;
    }

    this.jobItemCopy.size = jobItemSizeCollapse;
    this.createItem.emit(this.jobItemCopy);
    this.jobItemForm.instance.resetValues();
  }

  onCancel() {
    this.sizeTwoCb.disabled = true;
    this.sizeThreeCb.disabled = true;
    this.cancelItem.emit();
    this.jobItemForm.instance.resetValues();
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
