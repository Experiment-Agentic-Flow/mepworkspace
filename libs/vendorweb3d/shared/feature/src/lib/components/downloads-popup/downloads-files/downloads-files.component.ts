import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DownloadsPopupContentType, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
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

  dataSource: ProductDetailsFile[];
  contentType = DownloadsPopupContentType;
  singleAddedFilesIds: number[] = [];

  constructor() {}

  onDelete(event) {
    this.delete.emit(event.data.id);
  }

  //TODO: load file when api will be implemented
  // onLoad(event) {}
}
