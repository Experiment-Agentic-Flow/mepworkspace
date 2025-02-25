import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { SortingColumnHeadersLogic } from '../../sorting-column-header/sorting-column-header.component';

@Component({
  selector: 'table-popup',
  templateUrl: './table-popup.component.html',
  styleUrls: ['./table-popup.component.scss'],
  standalone: false
})
export class TablePopupComponent implements OnInit {
  columnHeadersLogic = new SortingColumnHeadersLogic<object>();
  columnInfos: ColumnInfo[] = [];

  confirmText: string = "Confirm";
  cancelText: string = "Cancel";
  titleText: string;
  messageText: string;
  
  @Output() close = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit(): void {}

  onConfirm() {
    this.close.emit(true);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  init(data :{columnInfos:ColumnInfo[] , columnHeadersLogic: SortingColumnHeadersLogic<Object>,
    deletedItemMessage?:string, titleText?: string, confirmButton?:string, cancelButton?: string }){   
    this.columnInfos = data.columnInfos;
    this.columnHeadersLogic = data.columnHeadersLogic;
    this.titleText= data.titleText;
    this.messageText = data.deletedItemMessage;
    this.confirmText = data.confirmButton;
    this.cancelText = data.cancelButton;
    }
}
