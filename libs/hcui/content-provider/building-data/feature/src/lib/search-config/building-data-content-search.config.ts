import { Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class BuildingDataContentSearchConfig implements ContentSearchProviderConfig {
  constructor(
    private buildingDataSearchAdapter: BuildingDataSearchAdapter,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === featureScopeName);

    this.translocoService
      .selectTranslate('providerName', {}, featureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.providerName = translation));

    this.components.resultsComponent.componentConfig.columnDefinitions.forEach((column) => {
      this.translocoService
        .selectTranslate(column.dataField, {}, featureScope)
        .pipe(take(1))
        .subscribe((translation) => (column.caption = translation));
    });
  }

  providerName = '';
  providerKey = Catalog.BuildingData;
  searchAdapter = this.buildingDataSearchAdapter;
  components = {
    resultsComponent: {
      componentConfig: {
        columnDefinitions: this.getGridColumns(),
      },
    },
  };

  private getGridColumns() {
    return [
      {
        dataField: 'catalogueNumber',
        caption: '',
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'longDescription',
        caption: '',
        allowSorting: true,
      },
      {
        dataField: 'materialName',
        caption: '',
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'installType',
        caption: '',
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'product',
        caption: '',
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'manufacturerName',
        caption: '',
        allowFiltering: true,
        allowSorting: true,
      },
    ];
  }
}
