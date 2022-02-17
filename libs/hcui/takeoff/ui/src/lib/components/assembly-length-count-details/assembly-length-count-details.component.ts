import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { custom } from 'devextreme/ui/dialog';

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
  @Output() deleteAssemblyItemClicked = new EventEmitter<EstimateLineItem>();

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
    this.assemblyDetailsHeading = this.translocoService.translate('takeoffUi.assemblyDetails.header');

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
    if (!changes) {
      return;
    }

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
  };


  deleteAssembly(estimateLineItem: EstimateLineItem) {
    const result = custom({
      title: this.translocoService.translate('takeoffUi.assemblyDetails.deleteItemFromAssembly'),
      messageHtml: "<div style='width:320px'></div>",
      buttons: [
        {
          text: this.translocoService.translate('takeoffUi.assemblyDetails.cancel'),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate('takeoffUi.assemblyDetails.delete'),
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => {
            return true;
          },
        },
      ],
      showTitle: true,
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.deleteAssemblyItemClicked.emit(estimateLineItem);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }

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
    this.gridOptions.noDataText = this.translocoService.translate('takeoffUi.assemblyDetails.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.total.dataField;
    }).calculateCellValue = (data) => {
      return data.quantity * (this.assemblyQuantity || 0);
    };

    this.gridOptions.onRowUpdated = this.onRowUpdated;

    this.gridOptions.onToolbarPreparing = this.onToolbarPreparing;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows?.length > 0
                ? (<any[]>this.gridOptions.dataSource).length > this.minimumAssemblyItemsRequied
                  ? this.translocoService.translate('takeoffUi.assemblyDetails.deleteAssemblyItem')
                  : this.translocoService.translate('takeoffUi.assemblyDetails.listCannotBeEmpty')
                : this.translocoService.translate('takeoffUi.assemblyDetails.selectRowToDelete')
            )
          ),
        disableItem$: this.selectedRows
          .asObservable()
          .pipe(
            map(
              (rows) =>
                !(rows?.length > 0 && (<any[]>this.gridOptions.dataSource).length > this.minimumAssemblyItemsRequied)
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteAssembly(this.selectedRows.value[0]);
        },
      },
    ];

    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
  }

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
  };
}
