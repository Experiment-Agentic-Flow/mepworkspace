import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import {
  AltchaStatusConfig,
  DEFAULT_IMAGE,
  DownloadsPopupContentType,
  MAX_SELECTION_LIMIT,
  MAX_SELECTION_LIMIT_MESSAGE,
  ProductDetailsFile,
  ToastConfig,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import dxCheckBox from 'devextreme/ui/check_box';
import { CellPreparedEvent, OptionChangedEvent, RowClickEvent, SelectionChangedEvent } from 'devextreme/ui/data_grid';
import { ToastControlService } from '../../../services/toast-control/toast-control.service';
import { Vendorweb3dDownloadFilesFacade } from 'libs/vendorweb3d/shared/data-access/src/lib/+state/download-files/download-files.facade';

@Component({
  selector: 'mep-downloads-files',
  templateUrl: './downloads-files.component.html',
  styleUrl: './downloads-files.component.scss',
  standalone: false,
})
export class DownloadsFilesComponent implements OnChanges {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: ProductDetailsFile[]) {
    this.dataSource = value;
    this.isMaxSelectionReached = false;
    setTimeout(() => {
      this.toggleCheckboxesDisabledState();
    });
  }
  @Input() isAltchaStatusVisible: boolean;
  @Output() selectFile: EventEmitter<ProductDetailsFile[]> = new EventEmitter<ProductDetailsFile[]>();
  @Output() deleteFile: EventEmitter<number> = new EventEmitter<number>();
  // eslint-disable-next-line max-len
  @Output() loadFile: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductDetailsFile[];
  contentType = DownloadsPopupContentType;
  singleAddedFilesIds: number[] = [];
  productFilesImageLoadStateMap = {};
  refetchProducts: string[] = []
  selectionLimitWarning = MAX_SELECTION_LIMIT_MESSAGE;
  isMaxSelectionReached: boolean;
  selectedRowKeys: number[] = [];
  showToastNotification: boolean;
  toastConfig: ToastConfig;
  selectedFileId: number;
  altchaStatusConfig: AltchaStatusConfig = {
    top: '40px',
    left: '-75px',
    width: '110px',
    arrowPosition: 'top',
  };

  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  constructor(
    private toastControlService: ToastControlService,
    private downloadFilesFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  ngOnChanges({ isAltchaStatusVisible }: SimpleChanges): void {
    if (!isAltchaStatusVisible?.currentValue) {
      this.selectedFileId = null;
    }
  }

  onDelete(event: RowClickEvent) {
    this.deleteFile.emit(event.data.id);
  }

  onLoad(event: RowClickEvent) {
    this.selectedFileId = event.data.id;
    this.loadFile.emit(event.data.id);
  }

  onSelectionChanged(event: SelectionChangedEvent) {
    const selectedRowKeys = event.selectedRowKeys.slice(0, MAX_SELECTION_LIMIT);
    const deselectedKeys = event.currentDeselectedRowKeys;
    const selectionDifference = event.selectedRowKeys.length - event.currentSelectedRowKeys.length;

    if (!deselectedKeys.length && selectionDifference === MAX_SELECTION_LIMIT) {
      this.selectedRowKeys = [];
      this.isMaxSelectionReached = false;
      return;
    }

    if (selectedRowKeys.length === MAX_SELECTION_LIMIT) {
      this.isMaxSelectionReached = true;
      this.showWarningSelectionToast();
    } else {
      this.isMaxSelectionReached = false;
    }

    this.toggleCheckboxesDisabledState();
    this.selectedRowKeys = selectedRowKeys;
    this.selectFile.emit(event.selectedRowsData.slice(0, MAX_SELECTION_LIMIT));
  }

  onCellPrepared(e: CellPreparedEvent) {
    if (
      e.rowType === 'data' &&
      e.column.type === 'selection' &&
      this.selectedRowKeys.indexOf(e.data.id) === -1 &&
      this.isMaxSelectionReached
    ) {
      const cellElement = e.cellElement as HTMLElement;
      const checkbox = cellElement.getElementsByClassName('dx-select-checkbox')[0];
      cellElement.style.pointerEvents = 'none';
      const instance = dxCheckBox.getInstance(checkbox);
      instance.option('disabled', true);
    }
  }

  setFileImageLoadedState(id: string): void {
    this.productFilesImageLoadStateMap[id] = true;
  }

  clearProductFilesImageLoadStateMap(event: OptionChangedEvent): void {
    if (event.fullName === 'paging.pageIndex') {
      this.productFilesImageLoadStateMap = {};
    }
  }

  refetchProductImage(product: ProductDetailsFile): void {
    if (this.refetchProducts.includes(product.id)) {
      return;
    }

    this.refetchProducts.push(product.id);
    this.downloadFilesFacade.fetchLatestProductImage(product.productId);
  }

  toggleCheckboxesDisabledState(): void {
    const checkboxes = document.getElementsByClassName('dx-select-checkbox');
    const cells = document.getElementsByClassName('dx-editor-cell');

    Array.from(cells).forEach((cell, index) => {
      const cellElement = cell as HTMLElement;
      if (checkboxes[index]) {
        const checkboxInstance = dxCheckBox.getInstance(checkboxes[index]);

        const shouldDisable = this.isMaxSelectionReached && checkboxInstance.option('value') === false;
        checkboxInstance.option('disabled', shouldDisable);

        if (cellElement) {
          cellElement.style.pointerEvents = shouldDisable ? 'none' : 'auto';
        }
      }
    });
  }

  showWarningSelectionToast(): void {
    this.toastConfig = this.toastControlService.getSelectionWarningToastConfig();
    this.showToastNotification = true;
  }

  showToastNotificationChange(showToastNotification: boolean): void {
    this.showToastNotification = showToastNotification;
  }
}
