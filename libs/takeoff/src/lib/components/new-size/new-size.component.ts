import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { CustomSizeViewModel, CustomSizeViewModelCopy } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-new-size',
  templateUrl: './new-size.component.html',
  styleUrls: ['./new-size.component.scss']
})
export class NewSizeComponent implements OnInit {

  @Input() sizeData: CustomSizeViewModel;
  @Input() sizeLov: [];
  @Input() currencySymbol$: Observable<string>;
  @Output() createCustomSize: EventEmitter<CustomSizeViewModelCopy> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();
  sizeDataCopy: CustomSizeViewModelCopy;
  @ViewChild(DxFormComponent, { static: true }) newSizeForm: DxFormComponent;
  @ViewChild("sizeTwoDDL", { static: true }) disableSizeTwoCb: DxSelectBoxComponent;
  @ViewChild("sizeThreeDDL", { static: true }) disableSizeThreeCb: DxSelectBoxComponent;
  constructor() {
    this.sizeOneChanged = this.sizeOneChanged.bind(this);
    this.sizeTwoChanged = this.sizeTwoChanged.bind(this);
  }

  ngOnInit() {
    this.disableSizeTwoCb.disabled = true;
    this.disableSizeThreeCb.disabled = true;
  }

  onFormSubmit() {
    this.sizeDataCopy = new CustomSizeViewModelCopy();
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
  }

  onCancel() {
    this.disableSizeTwoCb.disabled = true;
    this.disableSizeThreeCb.disabled = true;
    this.cancelItem.emit();
    this.newSizeForm.instance.resetValues();
  }

  sizeOneChanged() {
    this.disableSizeTwoCb.disabled = false;
    }

    sizeTwoChanged() {
     this.disableSizeThreeCb.disabled = false;
    }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
