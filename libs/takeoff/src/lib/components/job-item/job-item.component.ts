import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';
import { CreateJobItemViewModel, CreateJobItemMultiSizeViewModel } from '../../models/create-job-item-view.model';

@Component({
  selector: 'mep-job-item',
  templateUrl: './job-item.component.html',
  styleUrls: ['./job-item.component.scss']
})
export class JobItemComponent implements OnInit {
  allJobItemPicklists$ = this.picklistFacade.allJobItemPicklists$;
  //takeoffPicklistId$ = this.picklistFacade.takeoffPicklistId$;

  @Input() jobItem: CreateJobItemMultiSizeViewModel;
  @Input() sizeLov: [];
  @Input() currencySymbol$: Observable<string>;
  @Output() createItem: EventEmitter<CreateJobItemViewModel> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  jobItemCopy: CreateJobItemViewModel;
  @ViewChild(DxFormComponent, { static: true }) jobItemForm: DxFormComponent;
  @ViewChild('sizeOneDDL', { static: true }) sizeOneCb: DxSelectBoxComponent;
  @ViewChild('sizeTwoDDL', { static: true }) sizeTwoCb: DxSelectBoxComponent;
  @ViewChild('sizeThreeDDL', { static: true }) sizeThreeCb: DxSelectBoxComponent;
  isCHLicense: boolean;

  isSizeTwoDisabled: boolean;
  isSizeThreeDisabled: boolean;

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
      this.isSizeTwoDisabled = true;
      this.isSizeThreeDisabled = true;
    }
  }

  sizeOneChanged() {
    this.isSizeTwoDisabled = false;
  }

  sizeTwoChanged() {
    this.isSizeThreeDisabled = false;
  }

  onFormSubmit() {
    this.jobItemCopy = new CreateJobItemViewModel();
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
    this.isSizeTwoDisabled = true;
    this.isSizeThreeDisabled = true;
  }

  onCancel() {
    this.cancelItem.emit();
    this.jobItemForm.instance.resetValues();
    // disble after resetting values ; resetting enables them through the change handlers
    this.isSizeTwoDisabled = true;
    this.isSizeThreeDisabled = true;
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
