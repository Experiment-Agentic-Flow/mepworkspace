import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { DEFAULT_IMAGE, DownloadHistory } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { Subject, takeUntil } from 'rxjs';
import { OptionChangedEvent, RowClickEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { UserAccessLevelFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

@Component({
  selector: 'mep-history-files',
  templateUrl: './history-files.component.html',
  styleUrl: './history-files.component.scss',
  standalone: false,
})
export class HistoryFilesComponent implements OnInit, OnDestroy {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: DownloadHistory[]) {
    this.dataSource = value;
  }
  @Output() selectFile: EventEmitter<DownloadHistory[]> = new EventEmitter<DownloadHistory[]>();
  @Output() addFile: EventEmitter<number> = new EventEmitter<number>();
  @Output() reportFittingIssues: EventEmitter<string> = new EventEmitter<string>();

  dataSource: DownloadHistory[];
  singleAddedFilesIds: number[] = [];
  productFilesImageLoadStateMap = {};
  isAuthenticatedWithTIDButNoLicense : boolean;

  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private fileDownloadService: DownloadFilesService,
    private userAccessLevelFacade: UserAccessLevelFacade
  ) {}

  ngOnInit(): void {

    this.userAccessLevelFacade.hasUnlicensedTIDAccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(value => {
        this.isAuthenticatedWithTIDButNoLicense = value;
      });

    this.fileDownloadService.clearFilesSelection.pipe(takeUntil(this.unsubscribe$)).subscribe((clear) => {
      if (clear && this.dataGrid && this.dataGrid.instance) {
        this.dataGrid.instance.clearSelection();
      }
    });
}

  onSelectionChanged(event: SelectionChangedEvent) {
    this.selectFile.emit(event.selectedRowsData);
  }

  onAdd(event: RowClickEvent) {
    this.handleSelection(event.data.id);
    this.addFile.emit(event.data.id);
  }

  onReportFittingIssues(event: RowClickEvent) {
    this.reportFittingIssues.emit(event.data.id);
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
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
