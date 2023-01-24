import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class BuildingDataContentSearchConfig implements ContentSearchProviderConfig {
  constructor(
    private buildingDataSearchAdapter: BuildingDataSearchAdapter,
    private translocoService: TranslocoService
  ) {}

  providerName = this.translocoService.translate(`${featureScopeName}.buildingData.providerName`);
  providerKey = Catalog.BuildingData;
  searchAdapter = this.buildingDataSearchAdapter;
  components = {
    resultsComponent: {
      componentConfig: {
        columnDefinitions: this.getGridColumns(),
      },
    },
  };

  private getGridColumns(): GridColumn[] {
    console.log('building-data-content-search.config'); //!MW!
    return [
      //!MW! - Uncomment once I'm sure it's using this config...
      //   {
      //     dataField: 'catalogueNumber',
      //     caption: this.translocoService.translate(`${featureScopeName}.buildingData.catalogNumber`),
      //     allowFiltering: true,
      //     allowSorting: true,
      //   },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.itemDescription`),
        allowSorting: true,
      },
      {
        dataField: 'materialName',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.material`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'installType',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.installMethod`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'product',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.itemType`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.manufacturer`),
        allowFiltering: true,
        allowSorting: true,
      },
    ];
  }
}
