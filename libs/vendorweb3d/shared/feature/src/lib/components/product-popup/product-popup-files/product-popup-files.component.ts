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
  @Output() selectEvent: EventEmitter<ProductDetailsFile[]> = new EventEmitter<ProductDetailsFile[]>();

  dataSource: ProductDetailsFile[];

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
  }

  onSelectionChanged(event) {
    this.selectEvent.emit(event.selectedRowsData);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
