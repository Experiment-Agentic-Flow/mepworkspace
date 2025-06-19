import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {
  AltchaStatusConfig,
  DEFAULT_IMAGE,
  DownloadOptions,
  MultiDownloadOptions,
  ProductDetailsFile,
  ProductFileTypeEnum,
} from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subject, takeUntil } from 'rxjs';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { RowClickEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-product-popup-files',
  templateUrl: './product-popup-files.component.html',
  styleUrl: './product-popup-files.component.scss',
  standalone: false,
})
export class ProductPopupFilesComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: ProductDetailsFile[]) {
    this.dataSource = value;
  }
  @Input() hasExtendedAccess: boolean;
  @Input() isAltchaStatusVisible: boolean;
  @Output() download = new EventEmitter<{ downloadOptions: DownloadOptions; fileId: number }>();
  @Output() add = new EventEmitter<DownloadOptions>();

  dataSource: ProductDetailsFile[];
  icon: string;
  productFilesImageLoadStateMap = {};
  selectedFileId: number;
  altchaStatusConfig: AltchaStatusConfig = {
    top: '40px',
    left: '-75px',
    width: '110px',
    arrowPosition: 'top',
  };
  isDownloadExpanded = false;
  isAddDownloadExpanded = false;
  productFileType = ProductFileTypeEnum;

  private readonly unsubscribe$ = new Subject<void>();
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;

  constructor(private downloadFilesFacade: Vendorweb3dDownloadFilesFacade) {}

  ngOnInit(): void {
    this.downloadFilesFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.dataGrid?.instance.clearSelection();
    });

    this.icon = this.hasExtendedAccess
      ? '/assets/images/icons/list-alt-add-24.svg'
      : '/assets/images/icons/download-list-no-access-icon.svg';
  }

  ngOnChanges({ isAltchaStatusVisible }: SimpleChanges): void {
    if (!isAltchaStatusVisible?.currentValue) {
      this.selectedFileId = null;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onAddDownload(event: RowClickEvent) {
    this.add.emit(this.getDownloadOptions(event));
  }

  onDownload(event: RowClickEvent) {
    this.selectedFileId = event.data.id;
    this.download.emit({ downloadOptions: this.getDownloadOptions(event), fileId: this.selectedFileId });
  }

  onAddDownloadOption(event: DownloadOptions) {
    this.isAddDownloadExpanded = false;
    this.add.emit(event);
  }

  onDownloadOption(event: DownloadOptions, fileId) {
    this.selectedFileId = fileId;
    this.isDownloadExpanded = false;
    this.download.emit({ downloadOptions: event, fileId });
  }

  setFileImageLoadedState(id: string): void {
    this.productFilesImageLoadStateMap[id] = true;
  }

  private getDownloadOptions(event: RowClickEvent): DownloadOptions {
    const file: ProductDetailsFile = event.data;
    const downloadOptions: DownloadOptions = {
      downloadOption: file.fileType === ProductFileTypeEnum.ITM ? MultiDownloadOptions.ITM : MultiDownloadOptions.RFA,
      applicationVersion: file.fileType === ProductFileTypeEnum.ITM ? null : file.applicationVersion,
    };

    return downloadOptions;
  }
}
