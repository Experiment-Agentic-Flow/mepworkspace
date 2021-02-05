import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, take } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TopazSearchAdapter, TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { ContentProvider } from '../../models/content-provider';
import { ContentItem } from '../../models/content-item.model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MeasureType } from '../../models/measure-type.enum';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class TopazCaElectricalContentProvider implements ContentProvider {
  providerKey = 'topaz-electrical-ca';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(topazContentSearchAdapter: TopazSearchAdapter, private translocoService: TranslocoService, private topazSearchService: TopazSearchService,) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.topaz.providerName`),
          providerKey: this.providerKey,
          searchAdapter: topazContentSearchAdapter,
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

  getContentDetails(itemId: string) {
    return this.topazSearchService.getItemDetails(itemId).pipe(
      map(topazFitting => {
        const item: ContentItem = {
          itemDescription: topazFitting.longDescription,
          size: topazFitting.size,
          measureType: topazFitting.measureType === "Length" ? MeasureType.Length : MeasureType.Count,
          laborHours: parseFloat(topazFitting.trimbleLabor) || 0,
          unitPrice: topazFitting.usPrice,
          itemId: itemId,
          manufacturerName: topazFitting.manufacturerName,
          catalogNumber: topazFitting.usCatalogueNumber,
          itemType: topazFitting.product,
          priceLaborUnit: parseInt(topazFitting.pricePerUnit) || 0,
          priceLaborUnitMeasure: topazFitting.laborUnit,
          catalog: Catalog.TopazNaElectrical,
        };
        return item;
      })
    );
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'canCatalogueNumber',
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
        dataField: 'canPrice',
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
        caption: this.translocoService.translate(`${scopeName}.topaz.priceLaborUnit`),
        cellTextAlign: 'left',
        allowSorting: true,
      },
    ];
  }
}
