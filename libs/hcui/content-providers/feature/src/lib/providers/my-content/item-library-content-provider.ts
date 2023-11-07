import { Injectable } from '@angular/core';
import {
  Catalog,
  ContentItem,
  ContentProvider,
  DiscriminatorIndustry,
  ItemMeasureType
} from '@hcworkspace/data-models/estimate-models';
import {
  ItemLibrarySearchAdapter,
  ItemLibrarySearchService,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, combineLatest } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';
import { ComponentPropertyMapper } from '../../utils/component-property-mapper';

@Injectable({ providedIn: 'root' })
export class ItemLibraryContentProvider implements ContentProvider {
  providerKey = Catalog.ItemLibrary;
  providerName;
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    searchAdapter: ItemLibrarySearchAdapter,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private itemLibrarySearchService: ItemLibrarySearchService,
    private componentPropertyMapper: ComponentPropertyMapper
  ) {
    const translationsLoaded$ = this.translocoService.events$.pipe(
      filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
      take(1)
    );

    translationsLoaded$.subscribe(() => {
      this.providerName = this.translocoService.translate(`${featureScopeName}.itemLibrary.providerName`)
    });
    

    combineLatest([
      this.stateService.featureFlagData$,
      this.stateService.selectedEstimate$,
      translationsLoaded$,
    ]).subscribe(([featureFlags, selectedEstimate, _]) => {
      this.contentSearchConfig = {
        providerName: this.translocoService.translate(`${featureScopeName}.itemLibrary.providerName`),
        providerKey: this.providerKey,
        searchAdapter: searchAdapter,
        components: {
          resultsComponent: {
            componentConfig: {
              gridOptions: createGridOptions({
                columns: this.getGridColumns(
                  featureFlags.TruEst_UKLicense,
                  featureFlags.TruEst_SwissLicense,
                  selectedEstimate?.industry
                ),
              }),
            },
          },
        },
      };
    });
  }

  getContentDetails(itemId: string) : Observable<ContentItem> {
    return this.itemLibrarySearchService.getItemDetails(itemId).pipe(
      map((itemLibraryItem) => {
        const item = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.sizeString,
          measureType: itemLibraryItem.quantityIs?.toString() === '0' ? ItemMeasureType.Count : ItemMeasureType.Length,
          priceQuantity: itemLibraryItem.priceQuantity || 1,
          laborQuantity: itemLibraryItem.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.manufacturer,
          catalogNumber: itemLibraryItem.catalogNumber,
          laborHours: itemLibraryItem.labor || 0,
          unitPrice: itemLibraryItem.price || 0,
          itemType: itemLibraryItem.itemType,
          materialName: itemLibraryItem.material,
          catalog: Catalog.ItemLibrary,

          itemProps: this.componentPropertyMapper.mapLibraryItemToComponent(itemLibraryItem) || {}
        };
        return item;
      })
    );
  }

  private getGridColumns(isUKLicence, isCHLicence, selectedEstimateIndustry): Array<MEPColumnOptions> {
    const allColumns = [
      createColumnOptions({
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.catalogNumber`),
      }),
      createColumnOptions({
        dataField: 'description',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.itemDescription`),
      }),
      createColumnOptions({
        dataField: 'sizeString',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.size`),
      }),
      createColumnOptions({
        dataField: 'material',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.material`),
        allowHeaderFiltering: true,
      }),
      createColumnOptions({
        dataField: 'itemType',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.itemType`),
        allowHeaderFiltering: true,
      }),
      createColumnOptions({
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.manufacturer`),
        allowHeaderFiltering: true,
      }),
      createColumnOptions({
        dataField: 'price',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.price`),
        cellTemplate: 'precisionTwoCell',
        alignment: 'right',
      }),
      createColumnOptions({
        dataField: 'labor',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.labor`),
        alignment: 'right',
        cellTemplate: 'precisionThreeCell',
      }),
      createColumnOptions({
        dataField: 'priceQuantity',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.priceUnit`),
      }),
      createColumnOptions({
        dataField: 'laborQuantity',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.laborUnit`),
      }),
    ];

    if (isCHLicence) {
      return allColumns.filter((col) => !['material', 'itemType', 'sizeString'].includes(col.dataField));
    } else if (isUKLicence) {
      return allColumns.filter((col) => !['material', 'itemType'].includes(col.dataField));
    } else if (selectedEstimateIndustry === DiscriminatorIndustry.Electrical) {
      return allColumns.filter((col) => col.dataField !== 'material');
    }

    return allColumns;
  }
}
