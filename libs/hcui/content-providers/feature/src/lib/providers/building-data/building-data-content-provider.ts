import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { scopeName } from '../../transloco.scope';
import { BuildingDataSearchAdapter } from '@hcworkspace/shared/content-providers/building-data/data-access';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class BuildingDataContentProvider {
  providerKey: string = 'building-data'
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(buildingDataSearchAdapter: BuildingDataSearchAdapter, private translocoService: TranslocoService) {
    
    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('buildingDataProvider.providerName'),
          providerKey: this.providerKey,
          searchAdapter: buildingDataSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(),
              }
            },
          },
        };
      });
  }

  private getGridColumns(): GridColumn[] {
    return [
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
        dataField: 'productLine',
        caption: this.translocoService.translate('buildingDataProvider.productLine'),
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
