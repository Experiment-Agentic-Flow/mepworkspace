import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { AssemblyType, EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';
import { defaultAddToolbarItem, defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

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
  @Input() countQuantity = 0;
  @Input() lengthQuantity = 0;
  @Input() deselectRow: Observable<boolean>;
  @Output() deleteItemClicked = new EventEmitter<EstimateLineItem>();
  @Output() addItemClicked = new EventEmitter<void>();
  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem>();
  @Output() assemblyTypeChanged = new EventEmitter<AssemblyType>();

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);

  gridOptions: MEPGridOptions;
  assemblyDetailsHeading = '';
  assemblyDetailsStorageKey: string = undefined;
  minimumAssemblyItemsRequied = 1;

  constructor(
    private columnDefinitions: AssemblyLengthCountItemsGridDefinition,
    private translocoService: TranslocoService,
    private confirmationDialog: ConfirmationDialog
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
          filter((shouldDeselectRow) => shouldDeselectRow)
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
      const assemblyType = this.getAssemblyType(changes.assemblyItems.currentValue);
      this.assemblyTypeChanged.emit(assemblyType);
    }
  }

  onRowUpdated = (event) => {
    this.assemblyItemChanged.emit(event.data);
  };

  onRowUpdating = (event) => {
    if (event.newData.quantity) {
      event.oldData.quantityManuallyChanged = true;
    }
    if (event.newData.assemblyItemFrequency) {
      event.oldData.assemblyItemFrequencyManuallyChanged = true;
    }
  };

  deleteAssembly(estimateLineItem: EstimateLineItem) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.deleteItemClicked.emit(estimateLineItem);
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
      this.columnDefinitions.totalQuantity,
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
      return column.dataField === this.columnDefinitions.totalQuantity.dataField;
    }).calculateCellValue = (data) => {
      return this.calculateComponentTotalQuantity(data);
    };

    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onRowUpdating = this.onRowUpdating;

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
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('takeoffUi.assemblyDetails.addAssemblyItem'),
        itemClicked: (action: MEPToolbarItem) => {
          this.addItemClicked.emit();
        },
      },
    ];

    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
  }


  calculateComponentTotalQuantity(data: EstimateLineItem) {
    if (data.measureType.toLowerCase() === ItemMeasureType.Length) {      
      data.quantity = (this.lengthQuantity || 0) * data.assemblyItemHowMany / data.assemblyItemFrequency;
      return data.quantity;
    }
    data.quantity = (this.countQuantity || 0) * data.assemblyItemHowMany / data.assemblyItemFrequency;
    return data.quantity;
  }

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
  };

  private getAssemblyType(assemblyItems: EstimateLineItem[]) {
    const countItem = assemblyItems.find(
      (item) => item.measureType.toLocaleLowerCase() === ItemMeasureType.Count
    );
    const lenghtItem = assemblyItems.find(
      (item) => item.measureType.toLocaleLowerCase() === ItemMeasureType.Length
    );

    if (countItem && lenghtItem) {
      return AssemblyType.LengthAndCount;
    } else {
      if (countItem) {
        return AssemblyType.Count;
      } else {
        return AssemblyType.Length;
      }
    }
  }
}
