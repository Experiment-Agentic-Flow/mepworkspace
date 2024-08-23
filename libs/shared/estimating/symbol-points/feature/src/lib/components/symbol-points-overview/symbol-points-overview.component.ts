import { Component, viewChild } from '@angular/core';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createColumnOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, combineLatest, map, take } from 'rxjs';
import { StateService } from '../../application-services/state.services';
import { featureScopeName } from '../../transloco.scope';
import { SymbolCellTemplateComponent } from './templates/symbol-cell-template/symbol-cell-template.component';
import { SymbolPointToggleCellTemplateComponent } from './templates/symbol-point-toggle-cell-template/symbol-point-toggle-cell-template.component';

export type SymbolPointData = {
  id: string;
  name: string;
  enabled: boolean;
};

@Component({
  selector: 'mep-symbol-points-overview',
  templateUrl: './symbol-points-overview.component.html',
  styleUrls: ['./symbol-points-overview.component.scss'],
})
export class SymbolPointsOverviewComponent {
  mepGrid = viewChild(MEPGridComponent);

  readonly tabs$ = this.stateService.region$.pipe(
    map((region) => {
      const tabs = [
        {
          id: SymbolPointLevel.Company,
          label: this.translocoService.translate(`${featureScopeName}.companySymbols`),
        },
      ];

      if (['US', 'CA'].includes(region)) {
        tabs.unshift({
          id: SymbolPointLevel.Default,
          label: this.translocoService.translate(`${featureScopeName}.defaultSymbols`),
        });
      }

      return tabs;
    })
  );

  readonly activeTabId$ = new BehaviorSubject(SymbolPointLevel.Company);

  readonly searchText$ = new BehaviorSubject<string>('');

  private readonly symbolPoints$ = combineLatest([this.symbolPointsFacade.allSymbolPoints$, this.activeTabId$]).pipe(
    map(([symbolPoints, activeTabId]) =>
      symbolPoints.filter((sp) => (activeTabId === SymbolPointLevel.Default ? sp.isDefault : !sp.isDefault))
    )
  );

  readonly anySymbolPoints$ = this.symbolPoints$.pipe(map((symbolPoints) => symbolPoints.length > 0));

  disableDeleteButton$ = new BehaviorSubject<boolean>(true);

  private readonly gridDataSource$ = combineLatest([
    this.symbolPoints$,
    this.symbolPointsFacade.allSelectedSymbolPointIds$,
    this.searchText$,
  ]).pipe(
    map(([symbolPoints, allSelectedSymbolPointIds, searchText]) => {
      const data: SymbolPointData[] = symbolPoints
        .filter((symbolPoint) =>
          searchText ? symbolPoint.name.toLowerCase().includes(searchText.toLowerCase()) : true
        )
        .map((symbolPoint) => ({
          id: symbolPoint.id,
          name: symbolPoint.name,
          enabled: allSelectedSymbolPointIds.includes(symbolPoint.id),
        }));
      return new DataSource<SymbolPointData>({
        store: new ArrayStore<SymbolPointData>({ data }),
      });
    })
  );

  private readonly gridColumns = [
    {
      type: 'selection',
      width: 60,
      cssClass: 'large-checkbox',
    } as Partial<MEPColumnOptions>,
    createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate(`${featureScopeName}.symbolName`),
      width: 300,
      allowSorting: true,
      sortOrder: 'asc',
    }),
    createColumnOptions({
      dataField: 'id',
      caption: this.translocoService.translate(`${featureScopeName}.symbol`),
      width: 88,
      allowSorting: false,
      customCellTemplate: {
        templateName: 'symbolTemplate',
        component: SymbolCellTemplateComponent,
      },
    }),
    createColumnOptions({
      dataField: 'enabled',
      caption: this.translocoService.translate(`${featureScopeName}.enabled`),
      width: 128,
      allowSorting: true,
      sortingMethod: (a, b) => b - a, // inverse sorting so true is first when sort order is ascending
      customCellTemplate: {
        templateName: 'symbolPointToggleTemplate',
        component: SymbolPointToggleCellTemplateComponent,
      },
    }),
  ];

  readonly gridOptions$: Observable<MEPGridOptions> = this.gridDataSource$.pipe(
    map((gridDataSource) => {
      const gridOptions = createGridOptions({
        columns: this.gridColumns,
      });

      gridOptions.editing.mode = 'cell';

      gridOptions.sorting.mode = 'multiple';

      gridOptions.selection.mode = 'multiple';
      gridOptions.selection.selectAll = false;
      gridOptions.selection.showCheckBoxesMode = 'always';
      gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);

      gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);

      // gridOptions.stateStoring.enabled = false; // to be able to preview changes to default column options (sorting, order, size, etc.) you can uncomment this to disable stateStoring when developing locally
      gridOptions.stateStoring.storageKey = 'mep-symbol-points-overview_grid';

      gridOptions.dataSource = gridDataSource;

      return gridOptions;
    })
  );

  private onRowSelectionChanged({ selectedRowKeys }: any) {
    this.disableDeleteButton$.next(selectedRowKeys.length === 0);
  }

  get SymbolPointLevel() {
    return SymbolPointLevel;
  }

  constructor(
    private dialogService: MepDialogService,
    private readonly stateService: StateService,
    private readonly symbolPointsFacade: SymbolPointsFacade,
    private readonly translocoService: TranslocoService
  ) {}

  deleteSymbolPoints() {
    const selectedSymbolPointIds = this.mepGrid()
      .dxGrid?.instance.getSelectedRowKeys()
      .map((row) => row.id);

    if (selectedSymbolPointIds.length) {
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate(`${featureScopeName}.deleteSymbols`),
        message: this.translocoService.translate(`${featureScopeName}.deleteSymbolPointsConfirmationMessage`),
        primaryButtonText: this.translocoService.translate(`${featureScopeName}.deleteSymbols`),
        secondaryButtonText: this.translocoService.translate(`${featureScopeName}.cancelButton`),
        dialogWidth: '480px',
        useInnerHTML: true,
        wrapperClass: 'delete-symbol-points-dialog',
      });

      const deleteDialog = this.dialogService.customDialog(dialogOptions);

      deleteDialog.afterClosed$.pipe(take(1)).subscribe((deleteConfirmed) => {
        if (deleteConfirmed) {
          //TODO: Implement delete logic
          this.mepGrid().dxGrid?.instance?.deselectAll();
        }
      });
    }
  }

  /**
   * Emits when the header checkbox's value is changed.
   */
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid().dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  onTabChange(tabId: SymbolPointLevel) {
    this.activeTabId$.next(tabId);
  }

  onSearchInputChange(text: string) {
    this.searchText$.next(text);
  }
}
