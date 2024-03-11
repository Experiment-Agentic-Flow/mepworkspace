import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint, SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs';
import { StateService } from '../../application-services/state.services';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-symbol-points-overview',
  templateUrl: './symbol-points-overview.component.html',
  styleUrls: ['./symbol-points-overview.component.scss'],
})
export class SymbolPointsOverviewComponent {
  activeTab: SymbolPointLevel = SymbolPointLevel.Company;

  get SymbolPointLevel() {
    return SymbolPointLevel;
  }

  tabs: { id: SymbolPointLevel; label: string }[] = [];

  dataSource: DataSource = new DataSource({});

  selectedSymbolPointIds: string[] = [];
  
  hasItemsDataSource = false;

  constructor(
    private stateService: StateService,
    private symbolPointsFacade: SymbolPointsFacade,
    private translocoService: TranslocoService
  ) {
    this.stateService.region$.pipe(takeUntilDestroyed()).subscribe((region: Region) => {
      this.tabs = [
        {
          id: SymbolPointLevel.Company,
          label: this.translocoService.translate(`${featureScopeName}.companySymbols`),
        },
      ];

      if (['US', 'CA'].includes(region)) {
        this.tabs.unshift({
          id: SymbolPointLevel.Default,
          label: this.translocoService.translate(`${featureScopeName}.defaultSymbols`),
        });
      }
    });

    this.setupDataSource(this.activeTab);
  }

  onTabChange(tab: { id: SymbolPointLevel; label: string }) {
    this.activeTab = tab.id;
    this.setupDataSource(this.activeTab);
  }

  onUpdateSymbolPoints(selectedSymbolPointIds: string[]) {
    this.symbolPointsFacade.saveCompanySelectedSymbolPointIds(
      selectedSymbolPointIds,
      this.activeTab === SymbolPointLevel.Default
    );
  }

  private setupDataSource(symbolPointLevel: SymbolPointLevel) {
    const selectedSymbolPointIds$ =
      symbolPointLevel === SymbolPointLevel.Default
        ? this.symbolPointsFacade.selectedCompanyDefaultSymbolPointIds$
        : this.symbolPointsFacade.selectedCompanySymbolPointIds$;

    selectedSymbolPointIds$.pipe(take(1)).subscribe((selectedSymbolPointIds) => {
      this.selectedSymbolPointIds = selectedSymbolPointIds;
    });

    let symbolPointsSource: SymbolPoint[] = [];
    this.symbolPointsFacade.allSymbolPoints$.pipe(take(1)).subscribe((allSymbolPoints) => {
      symbolPointsSource = this.sortByName(
        allSymbolPoints.filter((s) => (symbolPointLevel === SymbolPointLevel.Default ? s.isDefault : !s.isDefault))
      );
    });
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: symbolPointsSource,
      }),
      paginate: true,
      pageSize: 100,
    });

    this.hasItemsDataSource = symbolPointsSource.length > 0;
  }

  private sortByName(points: SymbolPoint[]) {
    const pointsList = [...points];
    return pointsList.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
  }
}
