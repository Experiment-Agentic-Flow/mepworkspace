import { Component, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ProductDetailsFile, ProductFileTypeEnum } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-product-popup-files',
  templateUrl: './product-popup-files.component.html',
  styleUrl: './product-popup-files.component.scss',
})
export class ProductPopupFilesComponent implements OnDestroy {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input()
  set files(value: ProductDetailsFile[]) {
    this.dataSource = value;
  }
  @Input() hasExtendedAccess: boolean;
  @Output() download: EventEmitter<string> = new EventEmitter<string>();
  @Output() add: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductDetailsFile[];
  icon: string;

  readonly fileTypeIconsMap = {
    [ProductFileTypeEnum.ITM]: '/assets/images/icons/itm-file-type-icon.svg',
    [ProductFileTypeEnum.RFA]: '/assets/images/icons/rfa-file-type-icon.svg',
  };
  readonly defaultProductIcon = '/assets/images/icons/product-image-small.svg';
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit(): void {
    // TODO: think about moving 'searchFacade' to shared module or create EventEmitter instead
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.dataGrid?.instance.clearSelection();
    });

    this.icon = this.hasExtendedAccess
      ? '/assets/images/icons/list-alt-add-24.svg'
      : '/assets/images/icons/download-list-no-access-icon.svg';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onLoad(event) {
    this.download.emit(event.data.id);
  }

  onAdd(event) {
    this.add.emit(event.data.id);
  }
}
