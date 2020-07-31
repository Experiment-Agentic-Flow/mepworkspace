import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { CustomSizeDataViewModel, CustomMultiSizeDataViewModel } from '../../models/custom-size-data-view.model';

@Component({
  selector: 'mep-new-size',
  templateUrl: './new-size.component.html',
  styleUrls: ['./new-size.component.scss']
})
export class NewSizeComponent implements OnInit {

  @Input() sizeData: CustomMultiSizeDataViewModel;
  @Input() sizeLov: [];
  @Input() currencySymbol$: Observable<string>;
  @Output() createCustomSize: EventEmitter<CustomSizeDataViewModel> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  sizeDataCopy: CustomSizeDataViewModel;
  @ViewChild(DxFormComponent, { static: true }) newSizeForm: DxFormComponent;
  @ViewChild("sizeTwoDDL", { static: true }) disableSizeTwoCb: DxSelectBoxComponent;
  @ViewChild("sizeThreeDDL", { static: true }) disableSizeThreeCb: DxSelectBoxComponent;

  isSizeTwoDisabled: boolean;
  isSizeThreeDisabled: boolean;

  constructor() {
    this.sizeOneChanged = this.sizeOneChanged.bind(this);
    this.sizeTwoChanged = this.sizeTwoChanged.bind(this);
  }

  ngOnInit() {
    this.isSizeTwoDisabled = true;
    this.isSizeThreeDisabled = true;
  }

  onFormSubmit() {
    this.sizeDataCopy = new CustomSizeDataViewModel();
    this.sizeDataCopy.itemId = this.sizeData.itemId;
    this.sizeDataCopy.laborHours = this.sizeData.laborHours ? this.sizeData.laborHours : 0.000 ;
    this.sizeDataCopy.unitPrice = this.sizeData.unitPrice ? this.sizeData.unitPrice : 0.00;
    let sizeDataSizeCollapse = this.sizeData.sizeOne;

    if (this.sizeData.sizeTwo){
      sizeDataSizeCollapse = this.sizeData.sizeOne + 'x' + this.sizeData.sizeTwo;
    }
    if (this.sizeData.sizeThree){
      sizeDataSizeCollapse = this.sizeData.sizeOne + 'x' + this.sizeData.sizeTwo + 'x' + this.sizeData.sizeThree;
    }

    this.sizeDataCopy.size = sizeDataSizeCollapse;
    this.createCustomSize.emit(this.sizeDataCopy);
    this.newSizeForm.instance.resetValues();
    this.isSizeTwoDisabled = true;
    this.isSizeThreeDisabled = true;
  }

  onCancel() {
    this.cancelItem.emit();
    this.newSizeForm.instance.resetValues();
    // disble after resetting values ; resetting enables them through the change handlers
    this.isSizeTwoDisabled = true;
    this.isSizeThreeDisabled = true;
  }

  sizeOneChanged() {
    this.isSizeTwoDisabled = false;
  }

  sizeTwoChanged() {
    this.isSizeThreeDisabled = false;
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
