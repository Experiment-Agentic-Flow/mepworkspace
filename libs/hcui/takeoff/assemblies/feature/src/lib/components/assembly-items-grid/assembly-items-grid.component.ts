import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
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
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;

  unsubscribe$ = new Subject();
  itemArrayStore: ArrayStore;
  itemsLoaded = false;

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService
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

    this.setupGridOptions();

    this.assemblyItemsFacade.assemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      if (this.mepGrid?.dxGrid) {
        this.mepGrid.dxGrid.dataSource = items;
      }
    });

    this.sharedTakeoffFacade.measureReadOnly$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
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
    this.gridOptions.onToolbarPreparing = this.onToolbarPreparing;
    this.gridOptions.onSaving = this.onSaving.bind(this);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        tooltipText: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.deleteAssemblyItem'),
        disableItem$: this.sharedTakeoffFacade.measureReadOnly$,
      },
      {
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.addAssemblyItem'),
        disableItem$: this.sharedTakeoffFacade.measureReadOnly$,
      },
    ];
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
