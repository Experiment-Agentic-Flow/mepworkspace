import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssemblyItemsFacade, AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import {
  createGridOptions,
  MEPGridOptions,
  MEPGridComponent,
  addOrRemoveReadOnlyCSS,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { map, takeUntil } from 'rxjs/operators';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import ArrayStore from 'devextreme/data/array_store';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @Output() addItemClicked = new EventEmitter<void>();

  gridOptions: MEPGridOptions;
  tooltipText$: Observable<string>;

  unsubscribe$ = new Subject();
  itemArrayStore: ArrayStore;
  itemsLoaded = false;
  private selectedRow = new BehaviorSubject<AssemblyContentItem>(undefined);
  selectedRow$ = this.selectedRow.asObservable();
  count: number;
  length: number;

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {}

  ngOnInit() {
    this.itemArrayStore = new ArrayStore({ key: 'itemId' });

    this.gridOptions = createGridOptions({
      columns: [
        this.columnDefinitions.itemDescription,
        this.columnDefinitions.sizeString,
        this.columnDefinitions.base,
        this.columnDefinitions.howMany,
        this.columnDefinitions.howOften,
        this.columnDefinitions.totalQuantity,
      ],
      dataSource: new DataSource({ store: this.itemArrayStore, reshapeOnPush: true }),
    });

    this.configureDeleteTooltipText();
    this.setupGridOptions();

    this.assemblyItemsFacade.assemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      if (this.mepGrid?.dxGrid) {
        this.mepGrid.dxGrid.dataSource = items;
      }
    });

    this.sharedTakeoffFacade.measureReadOnly$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      this.handleIsMeasureReadonlyChanged(result);
    });

    this.assemblyTakeoffFacade.assemblyCount$.pipe(takeUntil(this.unsubscribe$)).subscribe((count) => {
      this.count = count;
    });

    this.assemblyTakeoffFacade.assemblyLength$.pipe(takeUntil(this.unsubscribe$)).subscribe((length) => {
      this.length = length;
    });
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.onToolbarPreparing = this.onToolbarPreparing;
    this.gridOptions.onSaving = this.onSaving.bind(this);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.tooltipText$,
        disableItem$: this.selectedRow$.pipe(
          map((row) => !row || (<any>this.mepGrid.dxGrid.dataSource).length < 2)
        ),
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.itemId);
        },
      },
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.addAssemblyItem'),
        itemClicked: () => {
          this.addItemClicked.emit();
        },
      },
    ];
  }

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  configureDeleteTooltipText() {
   this.tooltipText$ = this.selectedRow$.pipe(
      takeUntil(this.unsubscribe$),
      map((row) => {
        let tooltipText = "";
        if (row) {
          if ((<any>this.mepGrid.dxGrid.dataSource).length < 2) {
            //Assembly item list cannot be empty
            tooltipText = this.translocoService.translate(
              'assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty'
            );
          } else {
            //Delete Assembly Item
            tooltipText =  this.translocoService.translate(
              'assembliesTakeoffFeature.assemblyItems.deleteAssemblyItem'
            );
          }
        } else {
          //To delete an item, select a row first
          tooltipText =  this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.toDeleteAnItemSelectARowFirst');
        }

        return tooltipText;
      })
    );
  }

  onSaving(e: any) {
    const change = e.changes[0];

    if (change) {
      e.cancel = true;
      if (change.data.assemblyItemFrequency) {
        this.assemblyItemsFacade.itemsFrequencyChanged(change.key.itemId, change.data.assemblyItemFrequency);
      } else if (change.data.quantity) {
        this.assemblyItemsFacade.itemsCountChanged(change.key.itemId, change.data.quantity);
      } else if (change.data.measureType) {
        this.assemblyItemsFacade.measureTypeChanged(change.key.itemId, change.data.measureType);
      }
    }
  }

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
  };

  deleteSelectedAssemblyItem(itemId: string) {
    if (this.count || this.length)
      return;
      
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.assemblyItemsFacade.assemblyItemDeleted(itemId);
        this.selectedRow.next(undefined);
      }
    });
  }

  private handleIsMeasureReadonlyChanged(readonly: boolean) {
    if (!this.mepGrid || !this.mepGrid.dxGrid) {
      return;
    }

    const measureTypeColumn = this.mepGrid.dxGrid.instance
      .getVisibleColumns()
      .find((column) => column.name === 'measureType');

    if (!measureTypeColumn) {
      return;
    }

    this.mepGrid.dxGrid.instance.columnOption('measureType', 'allowEditing', !readonly);
    this.mepGrid.dxGrid.instance.columnOption(
      'measureType',
      'cssClass',
      addOrRemoveReadOnlyCSS(!readonly, measureTypeColumn.cssClass)
    );

    if (this.gridOptions?.toolbarOptions?.items) {
      this.gridOptions.toolbarOptions.items.forEach((toolbarItem) => {
        toolbarItem.disabled = readonly;
      });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
