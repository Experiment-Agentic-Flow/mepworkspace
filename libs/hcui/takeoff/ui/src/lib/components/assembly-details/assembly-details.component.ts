import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { createGridOptions, MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultAddToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { custom } from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssemblyDetailsComponent implements OnInit, OnChanges {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  isAlive = true;

  @Input() userId: string = undefined;
  @Input() assemblyItems: EstimateLineItem[];
  @Input() assemblyQuantity: number;
  @Input() isCustomizeAssemblyEnabled: boolean;
  @Input() isAddAssemblyItemEnabled: boolean;
  @Input() deselectRow: Observable<boolean>;

  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem>();
  @Output() addAssemblyItemClicked = new EventEmitter<void>();
  @Output() deleteAssemblyItemClicked = new EventEmitter<EstimateLineItem>();

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>(undefined);

  gridOptions: MEPGridOptions;
  assemblyDetailsHeading = '';
  assemblyDetailsStorageKey: string = undefined;
  minimumAssemblyItemsRequied = 1;

  constructor(private columnDefinitions: AssemblyItemsGridDefinition, private translocoService: TranslocoService) {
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
    this.assemblyDetailsHeading = this.translocoService.translate('estimateTakeoff.addItem.assemblyDetails');

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.quantity.dataField;
    }).allowEditing = this.isCustomizeAssemblyEnabled;
    
    if (this.deselectRow) {
      this.deselectRow
        .pipe(
          takeWhile(() => this.isAlive),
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

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.sizeString,
      this.columnDefinitions.quantity,
      this.columnDefinitions.total,
    ];
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('estimateTakeoff.addItem.noAssemblyItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;

    this.gridOptions.columns.find((column) => {
      return column.dataField === this.columnDefinitions.total.dataField;
    }).calculateCellValue = (data) => {
      return data.quantity * (this.assemblyQuantity || 0);
    };

    this.gridOptions.onRowUpdated = this.onRowUpdated;
    if (this.isCustomizeAssemblyEnabled) {
      this.gridOptions.onToolbarPreparing = (e) => (e.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' });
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
                    ? this.translocoService.translate('estimateTakeoff.addItem.deleteAssemblyItem')
                    : this.translocoService.translate('estimateTakeoff.addItem.listCannotBeEmpty')
                  : this.translocoService.translate('estimateTakeoff.addItem.selectRowToDelete')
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
          tooltipText: this.translocoService.translate('estimateTakeoff.addItem.addAssemblyItem'),
          itemClicked: (action: MEPToolbarItem) => {
            this.addAssemblyItemClicked.emit();
          },
        },
      ];
    }

    this.gridOptions.onSelectionChanged = (e: { selectedRowsData: EstimateLineItem[] }) => {
      this.selectedRows.next(e.selectedRowsData);
    };
  }

  deleteAssembly(estimateLineItem: EstimateLineItem) {
    const result = custom({
      title: this.translocoService.translate('estimateTakeoff.addItem.deleteItemFromAssembly'),
      messageHtml: "<div style='width:320px'></div>",
      buttons: [
        {
          text: this.translocoService.translate('estimateTakeoff.addItem.cancel'),
          onClick: (e) => {
            return false;
          },
        },
        {
          text: this.translocoService.translate('estimateTakeoff.addItem.delete'),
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
    this.isAlive = false;
  }
}
