import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-length-count-details',
  templateUrl: './assembly-length-count-details.component.html',
  styleUrls: ['./assembly-length-count-details.component.scss'],
})
export class AssemblyLengthCountDetailsComponent implements OnInit, OnChanges {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  unsubscribe$ = new Subject();

  @Input() userId: string = undefined;
  @Input() assemblyItems: EstimateLineItem[];
  @Input() assemblyQuantity: number;
  @Input() deselectRow: Observable<boolean>;

  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem>();

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);

  gridOptions: MEPGridOptions;
  assemblyDetailsHeading = '';
  assemblyDetailsStorageKey: string = undefined;
  minimumAssemblyItemsRequied = 1;

  constructor(
    private columnDefinitions: AssemblyLengthCountItemsGridDefinition,
    private translocoService: TranslocoService
  ) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'id',
    });
  }

  ngOnInit() {
    this.setupGridOptions();

    if (this.userId) {
      this.assemblyDetailsStorageKey = 'assembly-details-accordion-' + this.userId;
    }
    this.assemblyDetailsHeading = this.translocoService.translate('assemblyDetails.header');

    if (this.deselectRow) {
      this.deselectRow
        .pipe(
          takeUntil(this.unsubscribe$),
          filter((shouldDeslectRow) => shouldDeslectRow)
        )
        .subscribe(() => {
          this.mepGrid?.dxGrid?.instance.deselectAll();
        });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes) return;

    if (changes.assemblyItems) {
      this.gridOptions.dataSource = changes.assemblyItems.currentValue;
    } else if (changes.assemblyQuantity && this.gridOptions.dataSource) {
      this.gridOptions.dataSource = (<any[]>this.gridOptions.dataSource).map((row) => ({
        ...row,
      }));
    }
  }

  onRowUpdated = (event) => {
    event.data.quantityManuallyChanged = true;
    this.assemblyItemChanged.emit(event.data);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.base,
      this.columnDefinitions.howMany,
      this.columnDefinitions.howOften,
      this.columnDefinitions.total,
    ];
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('assemblyDetails.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.total.dataField;
    }).calculateCellValue = (data) => {
      return data.quantity * (this.assemblyQuantity || 0);
    };

    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
  }
}
