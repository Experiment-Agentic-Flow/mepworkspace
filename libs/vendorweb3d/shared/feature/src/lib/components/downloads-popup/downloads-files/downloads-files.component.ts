import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import {
  DownloadsPopupContentType,
  ProductDetailsFile,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-downloads-files',
  templateUrl: './downloads-files.component.html',
  styleUrl: './downloads-files.component.scss',
})
export class DownloadsFilesComponent {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: ProductDetailsFile[]) {
    this.dataSource = value;
  }
  @Output() delete: EventEmitter<number> = new EventEmitter<number>();
  @Output() load: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductDetailsFile[];
  contentType = DownloadsPopupContentType;
  singleAddedFilesIds: number[] = [];

  readonly fileTypeIconsMap = {
    [ProductFileTypeEnum.ITM]: '/assets/images/icons/itm-file-type-icon.svg',
    [ProductFileTypeEnum.RFA]: '/assets/images/icons/rfa-file-type-icon.svg',
  };
  readonly defaultProductIcon = '/assets/images/icons/product-image-small.svg';

  constructor() {}

  onDelete(event) {
    this.delete.emit(event.data.id);
  }

  onLoad(event) {
    this.load.emit(event.data.id);
  }
}
