import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import {
  DEFAULT_IMAGE,
  DownloadsPopupContentType,
  ProductDetailsFile,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { OptionChangedEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-downloads-files',
  templateUrl: './downloads-files.component.html',
  styleUrl: './downloads-files.component.scss',
  standalone: false
})
export class DownloadsFilesComponent {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: ProductDetailsFile[]) {
    this.dataSource = value;
  }
  @Output() deleteFile: EventEmitter<number> = new EventEmitter<number>();
  @Output() loadFile: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductDetailsFile[];
  contentType = DownloadsPopupContentType;
  singleAddedFilesIds: number[] = [];
  productFilesImageLoadStateMap = {};

  readonly fileTypeIconsMap = {
    [ProductFileTypeEnum.ITM]: '/assets/images/icons/itm-file-type-icon.svg',
    [ProductFileTypeEnum.RFA]: '/assets/images/icons/rfa-file-type-icon.svg',
  };
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  constructor() {}

  onDelete(event) {
    this.deleteFile.emit(event.data.id);
  }

  onLoad(event) {
    this.loadFile.emit(event.data.id);
  }

  setFileImageLoadedState(id: string): void {
    this.productFilesImageLoadStateMap[id] = true;
  }

  clearProductFilesImageLoadStateMap(event: OptionChangedEvent): void {
    if (event.fullName === 'paging.pageIndex') {
      this.productFilesImageLoadStateMap = {};
    }
  }
}
