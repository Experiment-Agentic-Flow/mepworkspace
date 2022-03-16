import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  DiscoverySearchAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { combineLatest } from 'rxjs';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = 'discovery-na-electrical';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    discoveryContentSearchAdapter: DiscoverySearchAdapter,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    combineLatest([
      this.translocoService.events$.pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName)
      ),
      this.stateService.isFlagsLoaded$.pipe(
        filter(Boolean),
        switchMap((_) => this.stateService.featureFlagData$)
      ),
    ])
      .pipe(take(1))
      .subscribe(([_, featureFlags]) => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.topaz.providerName`),
          providerKey: this.providerKey,
          searchAdapter: discoveryContentSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(featureFlags.TruEst_DEV_PriceLabourUnit),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((topazFitting) => {
        const item: ContentItem = {
          itemDescription: topazFitting.longDescription,
          size: topazFitting.size,
          measureType: topazFitting.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: topazFitting.trimbleLabor || 0,
          unitPrice: topazFitting.usPrice,
          itemId: itemId,
          manufacturerName: topazFitting.manufacturerName,
          catalogNumber: topazFitting.usCatalogueNumber,
          itemType: topazFitting.product,
          priceQuantity: parseFloat(topazFitting.pricePerUnit) || 1,
          laborQuantity: parseFloat(topazFitting.laborUnit) || 1,
          priceLaborUnit: parseFloat(topazFitting.pricePerUnit) || 1,
          priceLaborUnitMeasure: '',
          catalog: Catalog.TopazNaElectrical,
        };
        return item;
      })
    );
  }

  private getGridColumns(isPriceLabourUnitEnabled: boolean): GridColumn[] {
    return [
      {
        dataField: 'usCatalogueNumber',
        caption: this.translocoService.translate(`${scopeName}.topaz.catalogNumber`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate(`${scopeName}.topaz.description`),
        allowSorting: true,
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate(`${scopeName}.topaz.size`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate(`${scopeName}.topaz.itemType`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate(`${scopeName}.topaz.manufacturer`),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'usPrice',
        caption: this.translocoService.translate(`${scopeName}.topaz.price`),
        cellTextAlign: 'right',
        precision: 2,
        allowSorting: true,
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate(`${scopeName}.topaz.laborHours`),
        precision: 3,
        allowSorting: true,
      },
      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate(
          `${scopeName}.topaz.${isPriceLabourUnitEnabled ? 'priceUnit' : 'priceLaborUnit'}`
        ),
        cellTextAlign: 'left',
        allowSorting: true,
      },
    ];
  }
}
