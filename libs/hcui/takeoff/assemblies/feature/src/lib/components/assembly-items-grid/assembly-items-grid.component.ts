import { Component, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItemsGridDefinition } from './configuration/assembly-items-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import {
  createGridOptions,
  MEPGridOptions,
  MEPGridComponent,
  addOrRemoveReadOnlyCSS,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { map, take, takeUntil, tap } from 'rxjs/operators';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { BehaviorSubject, Subject } from 'rxjs';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-assembly-items',
  templateUrl: './assembly-items-grid.component.html',
  styleUrls: ['./assembly-items-grid.component.scss'],
})
export class AssemblyItemsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  assemblyItems: ContentItem[];
  isAnnotationStarted$ = new BehaviorSubject(false);
  unsubscribe$ = new Subject();

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private columnDefinitions: AssemblyItemsGridDefinition,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.gridOptions = createGridOptions({
      columns: [
        this.columnDefinitions.itemDescription,
        this.columnDefinitions.sizeString,
        this.columnDefinitions.base,
        this.columnDefinitions.howMany,
        this.columnDefinitions.howOften,
        this.columnDefinitions.totalQuantity,
      ],
      dataSource: new DataSource({
        load: (options) => {
          return this.assemblyItemsFacade.assemblyItems$
            .pipe(
              map((assemblyItem) => {
                return assemblyItem;
              }),
              take(1)
            )
            .toPromise();
        },
      }),
      keyExpr: 'itemId',

    });

    this.setupGridOptions();

    this.assemblyItemsFacade.assemblyItems$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      (this.gridOptions.dataSource as DataSource).reload();
    });

    this.sharedTakeoffFacade.measureReadOnly$
      .pipe(
        map((result) => {
          this.handleIsMeasureReadonlyChanged(result);
        })
      )
      .subscribe();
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

  onToolbarPreparing = (event) => {
    event.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
  };

  private handleIsMeasureReadonlyChanged(readonly: boolean) {
    const measureTypeColumn = this.mepGrid?.dxGrid?.instance
      .getVisibleColumns()
      .find((column) => column.name === 'measureType');
    const measureTypeColumnCss = measureTypeColumn !== undefined ? measureTypeColumn.cssClass : '';
    this.mepGrid?.dxGrid?.instance.columnOption('measureType', 'allowEditing', !readonly);
    this.mepGrid?.dxGrid?.instance.columnOption(
      'measureType',
      'cssClass',
      addOrRemoveReadOnlyCSS(!readonly, measureTypeColumnCss)
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
