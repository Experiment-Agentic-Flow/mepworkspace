import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DownloadHistory, ProductFileTypeEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-history-files',
  templateUrl: './history-files.component.html',
  styleUrl: './history-files.component.scss',
})
export class HistoryFilesComponent {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: DownloadHistory[]) {
    this.dataSource = value;
  }
  @Input()
  set clearFilesSelection(clear: boolean) {
    if (clear && this.dataGrid && this.dataGrid.instance) {
      this.dataGrid.instance.clearSelection();
    }
  }
  @Output() select: EventEmitter<DownloadHistory[]> = new EventEmitter<DownloadHistory[]>();
  @Output() add: EventEmitter<number> = new EventEmitter<number>();
  dataSource: DownloadHistory[];
  singleAddedFilesIds: number[] = [];

  readonly fileTypeIconsMap = {
    [ProductFileTypeEnum.ITM]: '/assets/images/icons/itm-file-type-icon.svg',
    [ProductFileTypeEnum.RFA]: '/assets/images/icons/rfa-file-type-icon.svg',
  };
  readonly defaultProductIcon = '/assets/images/icons/product-image-small.svg';

  constructor() {}

  onSelectionChanged(event) {
    this.select.emit(event.selectedRowsData);
  }

  onAdd(event) {
    this.handleSelection(event.data.id);
    this.add.emit(event.data.id);
  }

  handleSelection(fileId: number): void {
    const allSelectedKeys = this.dataGrid?.instance.getSelectedRowKeys();

    if (allSelectedKeys?.length) {
      const keysToRetain = allSelectedKeys.filter((key) => key !== fileId);

      this.dataGrid.instance.clearSelection();
      this.dataGrid.instance.selectRows(keysToRetain, true);

      this.singleAddedFilesIds = [];
    }
  }
}
