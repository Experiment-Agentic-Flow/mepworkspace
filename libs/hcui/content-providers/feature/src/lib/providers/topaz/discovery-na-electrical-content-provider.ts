import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  DiscoverySearchAdapterFactory,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { combineLatest } from 'rxjs';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = 'discovery-na-electrical';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private adapterFactory: DiscoverySearchAdapterFactory,
    private translocoService: TranslocoService,
    private stateService: StateService,
    @Inject(TRANSLOCO_SCOPE) private translocoScopes: ProviderScope[]
  ) {
    const discoverySearchAdapter = this.adapterFactory.createAdapter([
      {
        property: 'ContinentCode',
        values: ['NA'],
      },
      {
        property: 'TradeDisciplines',
        values: ['Electrical'],
      },
    ]);

    const scope = this.translocoScopes.find((scope) => scope.scope === scopeName);
    const translationKeys = [
      'providerName',
      'catalogNumber',
      'description',
      'size',
      'itemType',
      'manufacturer',
      'price',
      'laborHours',
      'priceUnit',
    ];

    this.stateService.featureFlagData$
      .pipe(
        withLatestFrom(this.stateService.isFlagsLoaded$),
        filter(([data, isFlagsLoaded]) => isFlagsLoaded && data.TruEst_TopazDiscoveryDrilldowns),
        take(1)
      )
      .subscribe(() => {
        discoverySearchAdapter.filterCategoriesSupported = true;
      });

    combineLatest(translationKeys.map((key) => this.translocoService.selectTranslate(`topaz.${key}`, {}, scope)))
      .pipe(
        map((translatedValues) => {
          const translation: any = {};
          translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));

          return translation;
        })
      )
      .subscribe((translation) => {
        discoverySearchAdapter.resultFilterFields = this.getResultFilterFields(translation);
        this.contentSearchConfig = {
          providerName: translation.providerName,
          providerKey: this.providerKey,
          searchAdapter: discoverySearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(translation),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response);
        const item: ContentItem = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: discoveryItem.laborHours,
          unitPrice: discoveryItem.unitPrice,
          itemId: itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          priceLaborUnitMeasure: '',
          catalog: Catalog.TopazNaElectrical,
        };
        return item;
      })
    );
  }

  private getGridColumns(translation: any): GridColumn[] {
    return [
      {
        dataField: 'catalogNumber',
        caption: translation.catalogNumber,
      },
      {
        dataField: 'itemDescription',
        caption: translation.description,
      },
      {
        dataField: 'size',
        caption: translation.size,
      },
      {
        dataField: 'itemType',
        caption: translation.itemType,
      },
      {
        dataField: 'manufacturerName',
        caption: translation.manufacturer,
      },
      {
        dataField: 'unitPrice',
        caption: translation.price,
        cellTextAlign: 'right',
        precision: 2,
      },
      {
        dataField: 'laborHours',
        caption: translation.laborHours,
        precision: 3,
      },
      {
        dataField: 'priceQuantity',
        caption: translation.priceUnit,
      },
    ];
  }

  private getResultFilterFields(translation: any): { fieldKey: string; fieldDescription: string }[] {
    return [
      {
        fieldKey: 'manufacturerName',
        fieldDescription: translation.manufacturer,
      },
      {
        fieldKey: 'productClass',
        fieldDescription: translation.itemType,
      },
      {
        fieldKey: 'componentName',
        fieldDescription: translation.size,
      },
    ];
  }
}
