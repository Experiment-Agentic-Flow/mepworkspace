import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DxFormComponent } from 'devextreme-angular';
import { CustomSizeViewModel } from '../../models/newitem-model';

@Component({
  selector: 'mep-new-size',
  templateUrl: './new-size.component.html',
  styleUrls: ['./new-size.component.scss']
})
export class NewSizeComponent implements OnInit {

  @Input() sizeData: CustomSizeViewModel;
  @Output() createCustomSize: EventEmitter<CustomSizeViewModel> = new EventEmitter();
  @Output() cancelItem: EventEmitter<any> = new EventEmitter();

  @ViewChild(DxFormComponent) newSizeForm: DxFormComponent;
  constructor() { }

  ngOnInit() {
  }

  onFormSubmit() {
    this.createCustomSize.emit(this.sizeData);
    this.newSizeForm.instance.resetValues();
  }

  onCancel() {
    this.cancelItem.emit();
    this.newSizeForm.instance.resetValues();
  }


}
