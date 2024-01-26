import { Component } from '@angular/core';
import { SymbolPoint, SymbolPointLevel } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-symbol-points-overview',
  templateUrl: './symbol-points-overview.component.html',
  styleUrls: ['./symbol-points-overview.component.scss'],
})
export class SymbolPointsOverviewComponent {
  activeTab: SymbolPointLevel = SymbolPointLevel.Default;

  get SymbolPointLevel() {
    return SymbolPointLevel;
  }

  tabs: { id: SymbolPointLevel; label: string }[] = [];
  dataSource: DataSource;
  selectedSymbolPointIds: string[];
  disabledApplyButton = true;

  constructor(private stateService: StateService, private translocoService: TranslocoService) {
    this.tabs = [
      {
        id: SymbolPointLevel.Default,
        label: this.translocoService.translate(`${featureScopeName}.symbolPoints.defaultSymbols`),
      },

      {
        id: SymbolPointLevel.Company,
        label: this.translocoService.translate(`${featureScopeName}.symbolPoints.companySymbols`),
      },
    ];

    this.setupDataSource(this.activeTab);
  }

  onTabChange(tab: { id: SymbolPointLevel; label: string }) {
    this.activeTab = tab.id;
    this.setupDataSource(this.activeTab);
  }

  onUpdateSymbolPoints(selectedSymbolPointIds: string[]) {
    this.stateService.saveCompanySelectedSymbolPointIds(
      selectedSymbolPointIds,
      this.activeTab === SymbolPointLevel.Default
    );
  }

  private setupDataSource(symbolPointLevel: SymbolPointLevel) {
    const selectedSymbolPointIds$ =
      symbolPointLevel === SymbolPointLevel.Default
        ? this.stateService.selectedCompanyDefaultSymbolPointIds$
        : this.stateService.selectedCompanySymbolPointIds$;

    selectedSymbolPointIds$.pipe(take(1)).subscribe((selectedSymbolPointIds) => {
      this.selectedSymbolPointIds = selectedSymbolPointIds;
    });

    let symbolPointsSource: SymbolPoint[] = [];
    this.stateService.allSymbolPoints$.pipe(take(1)).subscribe((allSymbolPoints) => {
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

    this.disabledApplyButton = !(symbolPointsSource.length > 0);
  }

  private sortByName(points: SymbolPoint[]) {
    const pointsList = [...points];
    return pointsList.sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
  }
}
