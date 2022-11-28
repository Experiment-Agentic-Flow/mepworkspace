import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy,
  SimpleChanges,
  OnChanges,
} from '@angular/core';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import {
  createGridOptions,
  MEPGridOptions,
  MEPGridComponent,
  addOrRemoveReadOnlyCSS,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { AssemblyLengthCountItemsGridDefinition } from './configuration/assembly-length-count-items-grid-column-definition';
import {
  defaultAddToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyCalculationService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import cloneDeep from 'lodash/cloneDeep';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

@Component({
  selector: 'mep-assembly-length-count-details',
  templateUrl: './assembly-length-count-details.component.html',
  styleUrls: ['./assembly-length-count-details.component.scss'],
})
export class AssemblyLengthCountDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @Input() annotationGroupId: string;
  @Input() assemblyItems: EstimateLineItem[];
  @Input() assemblyType = AssemblyType.Count;
  @Input() countQuantity = 0;
  @Input() lengthQuantity = 0;
  @Input() newAssemblyItem: EstimateLineItem;
  @Input() userId: string = undefined;
  @Input() isDrawingItems: boolean;

  @Output() deleteItemClicked = new EventEmitter<{
    assemblyItem: EstimateLineItem;
    assemblyType: AssemblyType;
  }>();
  @Output() addItemClicked = new EventEmitter<void>();
  @Output() assemblyItemChanged = new EventEmitter<{
    assemblyItem: EstimateLineItem;
    assemblyType: AssemblyType;
  }>();

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);
  private unsubscribe$ = new Subject();

  assemblyDetailsHeading = '';
  assemblyDetailsStorageKey: string = undefined;
  gridOptions: MEPGridOptions;
  minimumAssemblyItemsRequied = 1;
  resetAssemblyType = false;
  selectedRowIndex = -1;
  isAnnotationStarted$ = new BehaviorSubject(false);

  constructor(
    private columnDefinitions: AssemblyLengthCountItemsGridDefinition,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private assemblyCalculationService: AssemblyCalculationService
  ) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      keyExpr: 'id',
    });
  }

  ngOnInit() {
    this.isAnnotationStarted$.next(this.isDrawingItems);
    this.setupGridOptions();
    this.loadAssemblyItemsGrid();

    if (this.userId) {
      this.assemblyDetailsStorageKey = 'assembly-details-accordion-' + this.userId;
    }
    this.assemblyDetailsHeading = this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.header');
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.assemblyItems?.currentValue &&
      changes.assemblyItems?.previousValue &&
      !this.areAssemblyItemsEqual(changes.assemblyItems.previousValue, changes.assemblyItems.currentValue)
    ) {
      this.loadAssemblyItemsGrid();
    }

    if (changes.newAssemblyItem?.currentValue) {
      const store = this.mepGrid?.dxGrid?.instance.getDataSource().store();
      store?.push([{ type: 'insert', data: changes.newAssemblyItem.currentValue, index: 0 }]);
    }
    this.handleAnnotationStarted();
  }

  deleteAssembly() {
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.mepGrid?.dxGrid?.instance.deleteRow(this.selectedRowIndex);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }

  onSelectionChanged = (e: {
    selectedRowsData: EstimateLineItem[];
    component: { getRowIndexByKey: (arg0: any) => number };
    selectedRowKeys: any[];
  }) => {
    this.selectedRows.next(e.selectedRowsData);
    this.selectedRowIndex = this.mepGrid?.dxGrid?.instance.getRowIndexByKey(e.selectedRowKeys[0]);
  };

  onRowRemoved = (event) => {
    this.handleAssemblyTypeChanges(this.mepGrid?.dxGrid?.instance?.getDataSource()?.items());
    if (this.resetAssemblyType) {
      this.deleteItemClicked.emit({
        assemblyItem: event.data,
        assemblyType: this.assemblyType,
      });
      this.resetAssemblyType = !this.resetAssemblyType;
      return;
    }
    this.deleteItemClicked.emit({
      assemblyItem: event.data,
      assemblyType: null,
    });
  };

  onRowUpdated = (event) => {
    if (this.resetAssemblyType) {
      this.assemblyItemChanged.emit({
        assemblyItem: event.data,
        assemblyType: this.assemblyType,
      });
      this.resetAssemblyType = !this.resetAssemblyType;
      return;
    }
    this.assemblyItemChanged.emit({
      assemblyItem: event.data,
      assemblyType: null,
    });
  };

  onRowUpdating = (event) => {
    if (event.newData.assemblyItemQuantity) {
      event.oldData.quantityManuallyChanged = true;
    }
    if (event.newData.assemblyItemFrequency) {
      event.oldData.assemblyItemFrequencyManuallyChanged = true;
    }
    if (event.newData.measureType) {
      const currentAssemblyComponent = cloneDeep(this.assemblyItems.find((item) => item.id === event.oldData.id));
      currentAssemblyComponent.measureType = event.newData.measureType;
      const assemblyItemsUpdated = this.assemblyItems.filter((item) => item.id !== currentAssemblyComponent.id);
      assemblyItemsUpdated.push(currentAssemblyComponent);

      this.handleAssemblyTypeChanges(assemblyItemsUpdated);
    }
  };

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  areAssemblyItemsEqual(previousItems: EstimateLineItem[], currentItems: EstimateLineItem[]) {
    const previousItemsIds = previousItems?.map((item) => item.id);
    const currentItemsIds = currentItems?.map((item) => item.id);

    return (
      previousItemsIds.length === currentItemsIds.length &&
      previousItemsIds.every((item, index) => item === currentItemsIds[index])
    );
  }

  loadAssemblyItemsGrid() {
    this.gridOptions.dataSource = new DataSource(<any>{
      store: new ArrayStore(<any>{ data: this.assemblyItems, key: 'id' }),
      key: 'id',
    });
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
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.totalQuantity.dataField;
    }).calculateCellValue = (data) => {
      return this.assemblyCalculationService.calculateTotal(data, this.lengthQuantity, this.countQuantity);
    };

    this.gridOptions.onRowRemoved = this.onRowRemoved;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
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
                ? this.assemblyItems.length > this.minimumAssemblyItemsRequied
                  ? this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.deleteAssemblyItem')
                  : this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.listCannotBeEmpty')
                : this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.selectRowToDelete')
            )
          ),
        disableItem$: combineLatest([this.selectedRows.asObservable(), this.isAnnotationStarted$]).pipe(
          map(
            ([rows, annotationStarted]) =>
              annotationStarted || !(rows?.length > 0 && this.assemblyItems.length > this.minimumAssemblyItemsRequied)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteAssembly();
        },
      },
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('estimateTakeoffFeature.assemblyDetails.addAssemblyItem'),
        disableItem$: this.isAnnotationStarted$,
        itemClicked: (action: MEPToolbarItem) => {
          this.addItemClicked.emit();
        },
      },
    ];
  }

  private getAssemblyType(assemblyItems: EstimateLineItem[]) {
    const countItem = assemblyItems.find((item) => item.measureType.toLocaleLowerCase() === ItemMeasureType.Count);
    const lenghtItem = assemblyItems.find((item) => item.measureType.toLocaleLowerCase() === ItemMeasureType.Length);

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

  private handleAssemblyTypeChanges(assemblyItems: EstimateLineItem[]) {
    this.resetAssemblyType = false;
    const assemblyTypeUpdated = this.getAssemblyType(assemblyItems);
    if (assemblyTypeUpdated !== this.assemblyType) {
      this.resetAssemblyType = true;
      this.assemblyType = assemblyTypeUpdated;
    }
  }

  private handleAnnotationStarted() {
    this.isAnnotationStarted$.next(this.isDrawingItems);
    const measureTypeColumn = this.mepGrid?.dxGrid?.instance
      .getVisibleColumns()
      .find((column) => column.name === 'measureType');
    const measureTypeColumnCss = measureTypeColumn !== undefined ? measureTypeColumn.cssClass : '';
    this.mepGrid?.dxGrid?.instance.columnOption('measureType', 'allowEditing', !this.isDrawingItems);
    this.mepGrid?.dxGrid?.instance.columnOption(
      'measureType',
      'cssClass',
      addOrRemoveReadOnlyCSS(!this.isDrawingItems, measureTypeColumnCss)
    );
  }
}
