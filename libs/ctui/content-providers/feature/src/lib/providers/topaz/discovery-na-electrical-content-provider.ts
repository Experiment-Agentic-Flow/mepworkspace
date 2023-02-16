import { Inject, Injectable } from '@angular/core';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import {
  DiscoverySearchAdapterFactory,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { StateService } from '../../aplication-services/state.service';
import { CtuiContentProvidersFeatureModule } from '../../ctui-content-providers-feature.module';
import { ModelSourcesTemplateComponent } from '../../templates/model-sources-template.component';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: CtuiContentProvidersFeatureModule })
export class DiscoveryNAElectricalContentProvider implements ContentProvider {
  providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;
  contentSearchConfig: ContentSearchProviderConfig;
  hasCT_Access3DViewerFF = false;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private searchAdapterFactory: DiscoverySearchAdapterFactory,
    private translocoService: TranslocoService,
    private stateService: StateService,
    @Inject(TRANSLOCO_SCOPE) private translocoScopes: ProviderScope[]
  ) {
    const discoverySearchAdapter = this.searchAdapterFactory.createAdapter([
      {
        property: 'ContinentCode',
        values: ['NA'],
      },
      {
        property: 'TradeDisciplines',
        values: ['Electrical'],
      },
    ]);

    const scope = this.translocoScopes.find((scope) => scope.scope === featureScopeName);
    const translationKeys = [
      'naElectricalProviderName',
      'catalogNumber',
      'description',
      'size',
      'itemType',
      'manufacturer',
      'price',
      'laborHours',
      'priceUnit',
    ];

    stateService.access3DViewer$.pipe(take(1)).subscribe((data) => {
      this.hasCT_Access3DViewerFF = data;
    });

    combineLatest(
      translationKeys.map((key) => this.translocoService.selectTranslate<string>(`topaz.${key}`, {}, scope))
    )
      .pipe(
        map((translatedValues) => {
          const translation: any = {};
          translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));
          return translation;
        })
      )
      .subscribe((translation) => {
        discoverySearchAdapter.resultFilters = this.getResultFilterFields(translation);
        this.contentSearchConfig = {
          providerName: translation.naElectricalProviderName,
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
          catalog: TOPAZ_COMPONENT_PROVIDER_KEY,
        };
        return item;
      })
    );
  }

  getGridColumns(translation: any): GridColumn[] {
    return [
      {
        dataField: 'modelSources',
        caption: '3D',
        width: 48,
        customCellTemplate: {
          templateName: 'modelSourcesCell',
          component: ModelSourcesTemplateComponent,
        },
        visible: this.hasCT_Access3DViewerFF,
      },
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

  private getResultFilterFields(translation: any): { filterProperty: string; filterHeading: string }[] {
    return [
      {
        filterProperty: 'manufacturerName',
        filterHeading: translation.manufacturer,
      },
      {
        filterProperty: 'productClass',
        filterHeading: translation.itemType,
      },
    ];
  }
}