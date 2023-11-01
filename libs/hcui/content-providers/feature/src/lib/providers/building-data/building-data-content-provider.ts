import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, switchMap, map } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { featureScopeName } from '../../transloco.scope';
import {
  BuildingDataItemDetailsViewModel,
  BuildingDataSearchAdapter,
  BuildingDataSearchService,
} from '@hcworkspace/hcui/content-provider/building-data/data-access';
import {
  Catalog,
  ContentItem,
  ContentItemSize,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class BuildingDataContentProvider implements ContentProvider {
  providerKey = Catalog.BuildingData;
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    buildingDataSearchAdapter: BuildingDataSearchAdapter,
    private buildingSearchService: BuildingDataSearchService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${featureScopeName}.buildingData.providerName`),
          providerKey: this.providerKey,
          searchAdapter: buildingDataSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns: this.getGridColumns() }),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.stateService.selectedEstimate$.pipe(
      take(1),
      switchMap((selectedEstimate) => this.buildingSearchService.getItemDetails(itemId, selectedEstimate.laborUnits)),
      map((itemDetails: BuildingDataItemDetailsViewModel) => {
        let laborHours = 0;
        let unitPrice = 0;

        if (itemDetails.sizes.length === 1) {
          laborHours = itemDetails.sizes[0].laborHours;
          unitPrice = itemDetails.sizes[0].unitPrice;
        }

        const item: ContentItem = {
          itemId: itemDetails.fittingEntryID,
          catalog: Catalog.BuildingData,
          catalogNumber: this.mapCatalogNumber(itemDetails),
          itemDescription: itemDetails.longDescription,
          manufacturerName: itemDetails.manufacturerName,
          measureType: this.mapMeasureType(itemDetails),
          priceQuantity: 1,
          laborQuantity: 1,
          priceLaborUnitMeasure: this.mapPriceLaborUnitMeasure(itemDetails),
          size: this.mapSize(itemDetails),
          laborHours,
          unitPrice,
          itemType: itemDetails.product,
          availableSizes: this.mapAvailableSizes(itemDetails),
        };

        return item;
      })
    );
  }

  private mapSize(itemDetails: BuildingDataItemDetailsViewModel) {
    if (itemDetails.sizes.length === 1) {
      return itemDetails.sizes[0].nominalSize;
    } else {
      return undefined;
    }
  }

  private mapAvailableSizes(itemDetails: BuildingDataItemDetailsViewModel): ContentItemSize[] {
    return itemDetails.sizes.map((size) => {
      return {
        size: size.nominalSize,
        laborHours: size.laborHours,
        unitPrice: size.unitPrice,
      } as ContentItemSize;
    });
  }

  private mapCatalogNumber(itemDetails: BuildingDataItemDetailsViewModel): string {
    const orderNumbers = itemDetails.sizes.filter((size) => !!size.orderNumber?.trim()).map((size) => size.orderNumber);
    return orderNumbers.length > 0 ? orderNumbers[0] : '';
  }

  private mapMeasureType(itemDetails: BuildingDataItemDetailsViewModel): ItemMeasureType {
    return itemDetails.product?.toLocaleLowerCase() === 'pipe' ? ItemMeasureType.Length : ItemMeasureType.Count;
  }

  private mapPriceLaborUnitMeasure(itemDetails: BuildingDataItemDetailsViewModel): string {
    return this.mapMeasureType(itemDetails) === ItemMeasureType.Count ? 'E' : 'Ft';
  }

  private getGridColumns(): Array<MEPColumnOptions> {
    return [
      createColumnOptions({
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.catalogNumber`),
        allowFiltering: true,
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'longDescription',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.itemDescription`),
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'materialName',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.material`),
        allowFiltering: true,
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'installType',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.installMethod`),
        allowFiltering: true,
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'product',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.itemType`),
        allowFiltering: true,
        allowSorting: true,
      }),
      createColumnOptions({
        dataField: 'manufacturerName',
        caption: this.translocoService.translate(`${featureScopeName}.buildingData.manufacturer`),
        allowFiltering: true,
        allowSorting: true,
      }),
    ];
  }
}
