import { Component } from '@angular/core';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { MEPGridOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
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
    createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate(`${featureScopeName}.symbolName`),
      width: 300,
      allowSorting: true,
      sortOrder: 'asc',
      sortIndex: 1,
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

  readonly gridOptions$: Observable<MEPGridOptions> = this.gridDataSource$.pipe(
    map((gridDataSource) => {
      const gridOptions = createGridOptions({
        columns: this.gridColumns,
      });
      gridOptions.editing.mode = 'cell';
      gridOptions.sorting.mode = 'multiple';

      // gridOptions.stateStoring.enabled = false; // to be able to preview changes to default column options (sorting, order, size, etc.) you can uncomment this to disable stateStoring when developing locally
      gridOptions.stateStoring.storageKey = 'mep-symbol-points-overview_grid';

      gridOptions.dataSource = gridDataSource;

      return gridOptions;
    })
  );

  constructor(
    private readonly stateService: StateService,
    private readonly symbolPointsFacade: SymbolPointsFacade,
    private readonly translocoService: TranslocoService
  ) {}

  onTabChange(tabId: SymbolPointLevel) {
    this.activeTabId$.next(tabId);
  }

  onSearchInputChange(text: string) {
    this.searchText$.next(text);
  }
}
