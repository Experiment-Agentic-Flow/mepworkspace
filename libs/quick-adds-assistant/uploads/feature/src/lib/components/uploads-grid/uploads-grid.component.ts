import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import {
  getReloadUploads,
  QuickAddsAssistantUploadsFacade,
  UploadsService,
} from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Store } from '@ngrx/store';
import { DxDataGridComponent } from 'devextreme-angular';
import CustomStore from 'devextreme/data/custom_store';
import { RowClickEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, map, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  standalone: false,
})
export class UploadsGridComponent {
  @Output() totalResultCountChange = new EventEmitter<number>();
  @ViewChild('dataGrid', { static: true }) dataGrid: DxDataGridComponent;
  private readonly unsubscribe$ = new Subject<void>();

  completedStatus = UploadStatus.Completed;
  dataSource: CustomStore;
  totalResultCount: number;

  constructor(
    private uploadsService: UploadsService,
    private uploadsFacade: QuickAddsAssistantUploadsFacade,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.subscribeToReloadUploads();
    this.uploadsFacade.clearUploads();
    this.dataSource = new CustomStore({
      key: 'id',
      load: (loadOptions) => {
        const page = Math.floor(loadOptions.skip / loadOptions.take) + 1;
        const pageSize = loadOptions.take;

        this.uploadsFacade.loadUploads(pageSize, page);

        return firstValueFrom(
          this.uploadsFacade.uploads$.pipe(
            filter((state) => state.pageSize === pageSize && state.pageNumber === page),
            map((state) => {
              this.totalResultCount = state.totalItems;
              this.totalResultCountChange.emit(state.totalItems);
              setTimeout(() => {
                this.dataGrid.instance?.updateDimensions();
              });
              return {
                data: state.items,
                totalCount: state.totalItems,
              };
            })
          )
        );
      },
    });
  }

  download(event: RowClickEvent): void {
    this.uploadsService.downloadFile(event.data.downloadUrl, event.data.fileName);
  }

  private subscribeToReloadUploads(): void {
    this.store
      .select(getReloadUploads)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((reloadUploads) => {
        if (reloadUploads) {
          this.uploadsFacade.clearUploads();
          this.dataGrid.instance.pageIndex(0);
          this.dataGrid.instance.refresh();
          this.uploadsFacade.resetReloadUploads();
        }
      });
  }
}
