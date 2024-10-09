import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-product-popup-files',
  templateUrl: './product-popup-files.component.html',
  styleUrl: './product-popup-files.component.scss',
})
export class ProductPopupFilesComponent implements OnDestroy {
  @ViewChild('dataGrid') dataGrid: DxDataGridComponent;
  @Input() height: string;
  @Input()
  set files(value: ProductFile[]) {
    this.dataSource = value;
  }
  @Output() selectEvent: EventEmitter<ProductFile[]> = new EventEmitter<ProductFile[]>();
  private readonly unsubscribe$ = new Subject<void>();
  dataSource: ProductFile[];

  constructor(private searchFacade: Vendorweb3dSearchFacade) {}

  ngOnInit() {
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
