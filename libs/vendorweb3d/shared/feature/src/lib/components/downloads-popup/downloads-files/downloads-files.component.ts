import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { DownloadsPopupContentType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-downloads-files',
  templateUrl: './downloads-files.component.html',
  styleUrl: './downloads-files.component.scss',
})
export class DownloadsFilesComponent {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input() downloadsPopupContentType: DownloadsPopupContentType;
  @Input()
  set files(value: ProductFile[]) {
    this.dataSource = value;
  }
  @Input()
  set clearFilesSelection(clear: boolean) {
    if (clear && this.dataGrid && this.dataGrid.instance) {
      this.dataGrid.instance.clearSelection();
    }
  }
  @Output() select: EventEmitter<ProductFile[]> = new EventEmitter<ProductFile[]>();
  @Output() delete: EventEmitter<number> = new EventEmitter<number>();
  @Output() add: EventEmitter<number> = new EventEmitter<number>();
  private readonly unsubscribe$ = new Subject<void>();
  dataSource: ProductFile[];
  contentType = DownloadsPopupContentType;
  singleAddedFilesIds: number[] = [];

  constructor() {}

  onSelectionChanged(event) {
    this.select.emit(event.selectedRowsData);
  }

  onDelete(event) {
    this.delete.emit(event.data.id);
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

  //TODO: load file when api will be implemented
  // onLoad(event) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
