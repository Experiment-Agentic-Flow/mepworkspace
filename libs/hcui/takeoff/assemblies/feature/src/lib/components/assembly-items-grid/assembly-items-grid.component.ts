import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPGridComponent,
  MEPGridOptions,
  addOrRemoveReadOnlyCSS,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
  providers: [AssemblyItemsFacade]
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  @Output() addItemClicked = new EventEmitter<void>();

  gridOptions: MEPGridOptions;
  tooltipText$: Observable<string>;
  unsubscribe$ = new Subject<void>();
  itemArrayStore: ArrayStore;
  itemsLoaded = false;
  private selectedRow = new BehaviorSubject<AssemblyItem>(undefined);
  selectedRow$ = this.selectedRow.asObservable();

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {}

  ngOnInit() {
    this.itemArrayStore = new ArrayStore({ key: 'assemblyItemId' });

    this.gridOptions = createGridOptions({
      columns: [
        this.columnDefinitions.itemDescription,
        this.columnDefinitions.sizeString,
        this.columnDefinitions.base,
        this.columnDefinitions.howMany,
        this.columnDefinitions.howOften,
        this.columnDefinitions.totalQuantity,
      ],
      showColumnHeaderTooltips: true,
      dataSource: new DataSource({ store: this.itemArrayStore, reshapeOnPush: true }),
    });

    this.configureDeleteTooltipText();
    this.setupGridOptions();

    this.assemblyItemsFacade.assemblyItems$.pipe(
      takeUntil(this.unsubscribe$)).subscribe((items) => {
        this.gridOptions.dataSource = items;
    });

    this.coreTakeoffFacade.measureReadOnly$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      this.handleIsMeasureReadonlyChanged(result);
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
    this.gridOptions.onSaving = this.onSaving.bind(this);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText$: this.tooltipText$,
        disableItem$: this.selectedRow$.pipe(map((row) => !row || (<any>this.mepGrid.dxGrid.dataSource).length < 2)),
        itemClicked: () => {
          this.deleteSelectedAssemblyItem(this.selectedRow.value.assemblyItemId);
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
        let tooltipText = '';
        if (row) {
          if ((<any>this.mepGrid.dxGrid.dataSource).length < 2) {
            tooltipText = this.translocoService.translate(
              'assembliesTakeoffFeature.assemblyItems.assemblyItemListCannotBeEmpty'
            );
          }
        }

        return tooltipText;
      })
    );
  }

  onSaving(e: { cancel: boolean; changes: { key: {assemblyItemId: string }; data: Partial<AssemblyItem>}[]}) {
    const change = e.changes[0];

    if (change) {
      e.cancel = true;
      if (Object.keys(change.data).includes(this.columnDefinitions.howOften.dataField)) {
        this.assemblyItemsFacade.itemFrequencyChanged(change.key.assemblyItemId, change.data.frequency);
      } else if (Object.keys(change.data).includes(this.columnDefinitions.howMany.dataField)) {
        this.assemblyItemsFacade.itemCountChanged(change.key.assemblyItemId, change.data.quantity);
      } else if (change.data.measureType) {
        this.assemblyItemsFacade.itemMeasureTypeChanged(change.key.assemblyItemId, change.data.measureType);
      }
    }
  }

  deleteSelectedAssemblyItem(assemblyItemId: string) {
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.assemblyItemsFacade.itemDeleted(assemblyItemId);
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
