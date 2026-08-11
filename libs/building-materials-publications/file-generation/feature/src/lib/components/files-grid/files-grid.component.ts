import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  input,
  OnDestroy,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  Export,
  ExportFileActions,
  ExportFileStatusLabel,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { DxDataGridComponent, DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { DxTooltipModule } from 'devextreme-angular/ui/tooltip';
import { FileChangesTotalPipe } from '../../pipes/file-changes-total/file-changes-total.pipe';
import { NotificationsManagerService } from '../../services';
import { DevextremeDatagridUtils } from '../../utils';
import { GridPagerComponent } from '../grid-pager/grid-pager.component';
import { FileActionsMenuComponent } from './file-actions-menu/file-actions-menu.component';

@Component({
  selector: 'mep-files-grid',
  imports: [
    CommonModule,
    DxDataGridModule,
    DxTooltipModule,
    FileActionsMenuComponent,
    FileChangesTotalPipe,
    GridPagerComponent,
  ],
  templateUrl: './files-grid.component.html',
  styleUrls: ['./files-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesGridComponent implements AfterViewInit, OnDestroy {
  @ViewChild(DxDataGridComponent) private readonly dataGrid: DxDataGridComponent;

  private readonly fileGenerationFacade = inject(FileGenerationFacade);
  private readonly notificationsManager = inject(NotificationsManagerService);

  protected readonly ExportFileStatusLabel = ExportFileStatusLabel;
  protected readonly gridFiltersConfig = {
    changes: [
      { text: 'Changed', value: ['changes', '=', true] },
      { text: 'Unchanged', value: ['changes', '=', false] },
    ],
    status: (options) => {
      options.dataSource.postProcess = (results) =>
        results.map((item) => ({ ...item, text: ExportFileStatusLabel[item.key] }));
    },
  };

  readonly files = input<Export[]>();

  readonly deletedFileName = toSignal(this.fileGenerationFacade.deletedExportFileName$, { initialValue: null });

  isFilterSortingApplied = signal<boolean>(false);

  constructor() {
    effect(() => {
      const deletedFileName = this.deletedFileName();

      if (deletedFileName) {
        this.notificationsManager.showSuccess(deletedFileName, 'was successfully deleted.');
      }
    });
  }

  executeFileAction(action: ExportFileActions, file: Export) {
    switch (action) {
      case ExportFileActions.Export:
        this.fileGenerationFacade.downloadFile(file.id, file.fileName);
        this.notificationsManager.showInfo(file.fileName, 'download has started. Please wait.');
        break;
      case ExportFileActions.Delete:
        this.fileGenerationFacade.deleteExport(file.id);
        this.notificationsManager.showInfo(file.fileName, 'delete has started. Please wait.');
        break;
      case ExportFileActions.Merge:
        this.fileGenerationFacade.mergeExport(file.id);
        this.notificationsManager.showInfo(file.fileName, 'file is merging. Please wait.');
        break;
    }
  }

  resetFilters(): void {
    DevextremeDatagridUtils.clearAllFilters(this.dataGrid);
    DevextremeDatagridUtils.clearAllSorting(this.dataGrid);
    this.isFilterSortingApplied.set(false);
  }

  protected updateFilterSortingAppliedState(): void {
    const hasFilter = DevextremeDatagridUtils.hasFilterApplied(this.dataGrid);
    const hasSorting = DevextremeDatagridUtils.hasSortingApplied(this.dataGrid);
    this.isFilterSortingApplied.set(hasFilter || hasSorting);
  }

  ngAfterViewInit(): void {
    document.addEventListener('mouseover', this.onHeaderFilterItemHover, true);
  }

  private readonly onHeaderFilterItemHover = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('.dx-item-content.dx-list-item-content');
    if (!target) {
      return;
    }

    target.title = target.scrollWidth > target.offsetWidth ? target.innerText.trim() : '';
  };

  protected sortByChanges(rowData: Export): number {
    if (!rowData.changes) {
      return 0;
    }

    return Object.values(rowData.changesDetails).reduce((acc, curr) => acc + curr, 0);
  }

  protected sortByPage(rowData: Export): number {
    const pageValue = parseInt(rowData.page);

    return isNaN(pageValue) ? Infinity : pageValue;
  }

  ngOnDestroy(): void {
    document.removeEventListener('mouseover', this.onHeaderFilterItemHover, true);
  }
}
