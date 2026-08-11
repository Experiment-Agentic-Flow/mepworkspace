import { Component, ViewChild, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  createColumnOptions,
  createCustomRule,
  createGridOptions,
  createRequiredRule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { RowUpdatedEvent } from 'devextreme/ui/data_grid';
import { take } from 'rxjs';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SymbolPointsOverviewComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private readonly dialogService: MepDialogService,
    private readonly symbolPointsFacade: SymbolPointsFacade,
    private readonly translocoService: TranslocoService,
    private readonly applicationSettingsApi: ApplicationSettingsApi
  ) {}

  readonly tabs = computed(() => {
    const region = this.applicationSettingsApi.region();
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
  });

  readonly activeTabId = signal(SymbolPointLevel.Company);

  readonly searchText = signal('');

  private symbolPoints = computed(() => {
    const activeTabId = this.activeTabId();
    return this.symbolPointsFacade
      .allSymbolPoints()
      .filter((symbolPoint) =>
        activeTabId === SymbolPointLevel.Default ? symbolPoint.isDefault : !symbolPoint.isDefault
      );
  });

  readonly anySymbolPoints = computed(() => {
    return this.symbolPoints().length > 0;
  });

  disableDeleteButton = signal(true);

  private readonly gridDataSource = computed(() => {
    const symbolPoints = this.symbolPoints();
    const allSelectedSymbolPointIds = this.symbolPointsFacade.allSelectedSymbolPointIds();
    const searchText = this.searchText();

    const data: SymbolPointData[] = symbolPoints
      .filter((symbolPoint) => (searchText ? symbolPoint.name.toLowerCase().includes(searchText.toLowerCase()) : true))
      .map((symbolPoint) => ({
        id: symbolPoint.id,
        name: symbolPoint.name,
        enabled: allSelectedSymbolPointIds.includes(symbolPoint.id),
      }));

    return new DataSource<SymbolPointData>({
      store: new ArrayStore<SymbolPointData>({ data }),
    });
  });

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
      sortIndex: 1,
      allowEditing: this.activeTabId() === SymbolPointLevel.Company, // changes to activeTabId are handled in onTabChange
      validationRules: [
        createRequiredRule({
          trim: true,
          message: this.translocoService.translate(`${featureScopeName}.symbolNameRequired`),
        }),
        createCustomRule({
          message: this.translocoService.translate(`${featureScopeName}.duplicateName`),
          reevaluate: false,
          validationCallback: this.validateUniqueName.bind(this),
        }),
      ],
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
      sortOrder: 'asc',
      sortIndex: 0, // sort index lower than the "name" column so we can have default sort first by "enabled" and then by "name"
      sortingMethod: (a, b) => b - a, // inverse sorting so true is first when sort order is ascending
      customCellTemplate: {
        templateName: 'symbolPointToggleTemplate',
        component: SymbolPointToggleCellTemplateComponent,
      },
    }),
  ];

  readonly gridOptions = computed(() => {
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
    gridOptions.onRowUpdated = this.onRowUpdated;

    // gridOptions.stateStoring.enabled = false; // to be able to preview changes to default column options (sorting, order, size, etc.) you can uncomment this to disable stateStoring when developing locally
    gridOptions.stateStoring.storageKey = 'mep-symbol-points-overview_grid';

    gridOptions.dataSource = this.gridDataSource();

    return gridOptions;
  });

  /**
   * Emits when the header checkbox's value is changed.
   */
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  onRowSelectionChanged({ selectedRowKeys }) {
    this.disableDeleteButton.set(selectedRowKeys.length === 0);
  }

  onRowUpdated = (event: RowUpdatedEvent<SymbolPointData, string>) => {
    this.symbolPointsFacade.updateSymbolPoint({ id: event.data.id, name: event.data.name });
  };

  get SymbolPointLevel() {
    return SymbolPointLevel;
  }

  deleteSymbolPoints() {
    const selectedSymbolPointIds = this.mepGrid.dxGrid?.instance.getSelectedRowKeys().map((row) => row.id);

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
          this.symbolPointsFacade.deleteCompanySymbolPoints(selectedSymbolPointIds);
          this.mepGrid.dxGrid?.instance?.deselectAll();
        }
      });
    }
  }

  onTabChange(tabId: SymbolPointLevel) {
    this.activeTabId.set(tabId);

    const nameColumn = this.mepGrid.dxGrid.columns.find((column) => column['dataField'] === 'name');
    nameColumn['allowEditing'] = tabId === SymbolPointLevel.Company;
  }

  onSearchInputChange(text: string) {
    this.searchText.set(text);
  }

  private validateUniqueName(params: { value: string; data: SymbolPointData }) {
    const name = params.value;
    const currentId = params.data.id;
    return !this.symbolPoints().some((symbolPoint) => symbolPoint.name === name && symbolPoint.id !== currentId);
  }
}
