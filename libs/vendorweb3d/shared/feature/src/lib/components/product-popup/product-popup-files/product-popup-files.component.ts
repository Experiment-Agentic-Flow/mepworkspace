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
  // eslint-disable-next-line max-len
  @Output() download: EventEmitter<{ selectedFileId: string; selectedFileType: string }> = new EventEmitter<{ selectedFileId: string; selectedFileType: string }>();
  @Output() add: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductDetailsFile[];
  icon: string;
  productFilesImageLoadStateMap = {};
  selectedFileId: number;
  altchaStatusConfig: AltchaStatusConfig = {
    top: '40px',
    left: '-60px',
    width: '110px',
    arrowPosition: 'top',
  };

  readonly fileTypeIconsMap = {
    [ProductFileTypeEnum.ITM]: '/assets/images/icons/itm-file-type-icon.svg',
    [ProductFileTypeEnum.RFA]: '/assets/images/icons/rfa-file-type-icon.svg',
  };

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

  onLoad(event: RowClickEvent) {
    this.selectedFileId = event.data.id;
    this.download.emit({ selectedFileId: event.data.id, selectedFileType: event.data.fileType });
  }

  onAdd(event: RowClickEvent) {
    this.add.emit(event.data.id);
  }

  setFileImageLoadedState(id: string): void {
    this.productFilesImageLoadStateMap[id] = true;
  }
}
