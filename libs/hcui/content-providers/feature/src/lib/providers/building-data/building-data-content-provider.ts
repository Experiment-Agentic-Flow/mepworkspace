import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { scopeName } from '../../transloco.scope';
import { BuildingDataSearchAdapter } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { ContentProvider } from '../../models/content-provider';
import { of } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class BuildingDataContentProvider implements ContentProvider {
  providerKey = 'building-data';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(buildingDataSearchAdapter: BuildingDataSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.buildingData.providerName`),
          providerKey: this.providerKey,
          searchAdapter: buildingDataSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    const item = {
      itemId: itemId,
      catalog: Catalog.BuildingData,
      catalogNumber: undefined,
      itemDescription: undefined,
      manufacturerName: undefined,
      measureType: undefined,
      priceLaborUnit: undefined,
      priceLaborUnitMeasure: undefined,
      size: undefined,
      laborHours: undefined,
      unitPrice: undefined,
    };
    return of(item);
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate(`${scopeName}.buildingData.catalogNumber`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate(`${scopeName}.buildingData.itemDescription`),
        allowSorting: true,
      },
      {
        dataField: 'materialName',
        caption: this.translocoService.translate(`${scopeName}.buildingData.material`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'installType',
        caption: this.translocoService.translate(`${scopeName}.buildingData.installMethod`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'product',
        caption: this.translocoService.translate(`${scopeName}.buildingData.itemType`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate(`${scopeName}.buildingData.manufacturer`),
        allowFiltering: true,
        allowSorting: true,
      },
    ];
  }
}
