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
  @Output() select: EventEmitter<ProductFile[]> = new EventEmitter<ProductFile[]>();
  @Output() delete: EventEmitter<number> = new EventEmitter<number>();
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  private readonly unsubscribe$ = new Subject<void>();
  dataSource: ProductFile[];
  contentType = DownloadsPopupContentType;

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit(): void {
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.dataGrid?.instance.clearSelection();
    });
  }

  onSelectionChanged(event) {
    this.select.emit(event.selectedRowsData);
  }

  onDelete(event) {
    this.delete.emit(event.data.id);
  }

  onAdd(event) {
    this.add.emit(event.data.id);
  }

  //TODO: load file when api will be implemented
  // onLoad(event) {}

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
