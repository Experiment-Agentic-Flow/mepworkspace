import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { map } from 'rxjs/operators';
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
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryUKElectricalContentProvider implements ContentProvider {
  providerKey = 'discovery-uk-electrical';
  contentSearchConfig: ContentSearchProviderConfig;

  private isSplitPriceLaborEnabled = false;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private discoverySearchAdapter: DiscoverySearchAdapter,
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private translocoScopes: ProviderScope[]
  ) {

    this.stateService.isSplitPriceLaborEnabled$.subscribe((enabled) => (this.isSplitPriceLaborEnabled = enabled));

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
      'priceLaborUnit',
    ];
    combineLatest(translationKeys.map((key) => this.translocoService.selectTranslate(`topaz.${key}`, {}, scope)))
      .pipe(
        map((translatedValues) => {
          const translation: any = {};
          translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));

          return translation;
        })
      )
      .subscribe((translation) => {
        this.discoverySearchAdapter.contentFilters = [{
          property: 'ContinentCode',
          values: ['EU'],
        },
        {
          property: 'CountryCodes',
          values: ['GB'],
        },
        {
          property: 'TradeDisciplines',
          values: ['Electrical'],
        }];
        this.discoverySearchAdapter.isSplitPriceLaborEnabled = this.isSplitPriceLaborEnabled;
        this.discoverySearchAdapter.resultFilterFields = this.getResultFilterFields(translation);
        this.contentSearchConfig = {
          providerName: translation.providerName,
          providerKey: this.providerKey,
          searchAdapter: this.discoverySearchAdapter,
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
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, this.isSplitPriceLaborEnabled);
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
          priceLaborUnit: discoveryItem.priceLaborUnit,
          priceLaborUnitMeasure: '',
          catalog: Catalog.Luckins,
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
        dataField: this.isSplitPriceLaborEnabled ? 'priceQuantity' : 'priceLaborUnit',
        caption: this.isSplitPriceLaborEnabled ? translation.priceUnit : translation.priceLaborUnit,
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
    ];
  }
}
