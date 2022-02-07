import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, take, tap, takeUntil, switchMap } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TopazSearchAdapter, TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest } from 'rxjs';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class TopazCaElectricalContentProvider implements ContentProvider {
  providerKey = 'topaz-electrical-ca';
  contentSearchConfig: ContentSearchProviderConfig;
  isPriceLabourUnitEnabled: boolean;
  constructor(
    topazContentSearchAdapter: TopazSearchAdapter,
    private translocoService: TranslocoService,
    private topazSearchService: TopazSearchService,
    private licenseFacade: LicenseFacade
  ) {
    combineLatest([
      this.translocoService.events$.pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName)
      ),
      this.licenseFacade.flagsLoaded$.pipe(filter(Boolean)),
    ])
      .pipe(
        switchMap((_) => this.licenseFacade.featureDevPriceLabourUnit$),
        tap((isPriceLabourUnitEnabled) => (this.isPriceLabourUnitEnabled = isPriceLabourUnitEnabled)),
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
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.topazSearchService.getItemDetails(itemId).pipe(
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
          priceLaborUnit: parseFloat(topazFitting.pricePerUnit) || 1,
          priceLaborUnitMeasure: '',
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
        visible: !this.isPriceLabourUnitEnabled,
      },
      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate(`${scopeName}.topaz.priceUnit`),
        cellTextAlign: 'left',
        allowSorting: true,
        visible: this.isPriceLabourUnitEnabled,
      },
    ];
  }
}
