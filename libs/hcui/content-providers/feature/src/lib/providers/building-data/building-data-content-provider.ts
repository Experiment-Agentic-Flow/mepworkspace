import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, switchMap, map } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { scopeName } from '../../transloco.scope';
import {
  BuildingDataItemDetailsViewModel,
  BuildingDataSearchAdapter,
  BuildingDataSearchService,
} from '@hcworkspace/shared/content-providers/building-data/data-access';
import {
  Catalog,
  ContentItem,
  ContentItemSize,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class BuildingDataContentProvider implements ContentProvider {
  providerKey = 'building-data';
  contentSearchConfig: ContentSearchProviderConfig;
  private selectedItemDetails: BuildingDataItemDetailsViewModel;
  constructor(
    buildingDataSearchAdapter: BuildingDataSearchAdapter,
    private buildingSearchService: BuildingDataSearchService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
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
    return this.stateService.selectedEstimate$.pipe(
      take(1),
      filter((selectedEstimate) => !!selectedEstimate),
      switchMap((selectedEstimate) => this.buildingSearchService.getItemDetails(itemId, selectedEstimate.laborUnits)),
      map((itemDetails) => {
        this.selectedItemDetails = { ...itemDetails };

        let sizes: ContentItemSize[] = [];
        let size: string;
        let laborHours = 0;
        let unitPrice = 0;

        if (itemDetails.sizes.length > 0) {
          if (itemDetails.sizes.length === 1) {
            const sizeDetails = itemDetails.sizes[0];
            size = sizeDetails.nominalSize;
            laborHours = sizeDetails.laborHours;
            unitPrice = sizeDetails.unitPrice;
          } else {
            sizes = this.mapToContentItemSize(itemDetails);
          }
        } else {
          size = 'No Size';
        }

        const item: ContentItem = {
          itemId: itemDetails.fittingEntryID,
          catalog: Catalog.BuildingData,
          catalogNumber: this.catalogueNumber(itemDetails),
          itemDescription: itemDetails.longDescription,
          manufacturerName: itemDetails.manufacturerName,
          measureType: this.measureType(itemDetails) === 'length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          priceLaborUnit: 1,
          priceLaborUnitMeasure: this.pricePerUnit(itemDetails),
          size,
          laborHours,
          unitPrice,
          itemType: itemDetails.product,
          sizes,
        };

        return item;
      })
    );
  }

  private mapToContentItemSize(itemDetails: BuildingDataItemDetailsViewModel): ContentItemSize[] {
    return itemDetails.sizes.map((size) => {
      return {
        sizeId: size.nominalSize,
        laborHours: size.laborHours,
        unitPrice: size.unitPrice,
      } as ContentItemSize;
    });
  }

  private catalogueNumber(itemDetails: BuildingDataItemDetailsViewModel): string {
    const orderNumbers = itemDetails.sizes.filter((size) => !!size.orderNumber?.trim()).map((size) => size.orderNumber);
    return orderNumbers.length > 0 ? orderNumbers[0] : '';
  }

  private measureType(itemDetails: BuildingDataItemDetailsViewModel): string {
    return itemDetails.product?.toLocaleLowerCase() === 'pipe' ? 'length' : 'count';
  }

  private pricePerUnit(itemDetails: BuildingDataItemDetailsViewModel): string {
    return this.measureType(itemDetails) === 'count' ? 'E' : 'Ft';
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
