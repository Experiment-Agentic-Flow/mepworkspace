import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { SharedContentProvidersBuildingDataFeatureModule } from '../shared-content-providers-building-data-feature.module';
import { BuildingDataSearchProvider } from '../adapters/building-data-search-provider.adapter';
import { scopeName } from '../transloco.scope';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: SharedContentProvidersBuildingDataFeatureModule })
export class BuildingDataProviderConfig extends ContentProviderConfig {
  providerName: string;
  providerKey: string = 'building-data'
  searchAdapter: ContentSearchAdapter;

  constructor(searchProvider: BuildingDataSearchProvider, private translocoService: TranslocoService) {
    super();
    this.searchAdapter = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('buildingDataProvider.providerName');
        this.components = {
          searchComponent: {},

          filterComponent: {},

          breadcrumbComponent: {},

          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns()
            }
          }
        };
      });
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('buildingDataProvider.catalogueNumber'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('buildingDataProvider.itemDescription'),
        allowSorting: true
      },
      {
        dataField: 'materialName',
        caption: this.translocoService.translate('buildingDataProvider.material'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'installType',
        caption: this.translocoService.translate('buildingDataProvider.installMethod'),
        allowFiltering: true,
        allowSorting: true
      },

      {
        dataField: 'product',
        caption: this.translocoService.translate('buildingDataProvider.itemType'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('buildingDataProvider.manufacturer'),
        allowFiltering: true,
        allowSorting: true
      }
    ];
  }
}
