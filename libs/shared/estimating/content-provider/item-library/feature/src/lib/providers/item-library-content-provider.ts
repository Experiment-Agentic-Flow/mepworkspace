import { Injectable } from '@angular/core';
import {
  Catalog,
  ContentItem,
  ContentProvider,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ComponentPropertyMapper } from '../utils/component-property-mapper';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

@Injectable({ providedIn: 'root' })
export class ItemLibraryContentProvider implements ContentProvider {
  providerKey = Catalog.ItemLibrary;

  constructor(
    private contentListManagementService: ContentListManagementService,
    private componentPropertyMapper: ComponentPropertyMapper,
  ) {}

  getContentDetails(itemId: string): Observable<ContentItem> {
    return this.contentListManagementService.getItem(itemId).pipe(
      map((itemLibraryItem) => {
        const item = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.itemProps.sizeString,
          measureType: itemLibraryItem.itemProps.quantityIs?.toString() === '0' ? ItemMeasureType.Count : ItemMeasureType.Length,
          priceQuantity: itemLibraryItem.itemProps.priceQuantity || 1,
          laborQuantity: itemLibraryItem.itemProps.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.itemProps.manufacturer,
          catalogNumber: itemLibraryItem.itemProps.catalogNumber,
          laborHours: itemLibraryItem.itemProps.labor || 0,
          unitPrice: itemLibraryItem.itemProps.price || 0,
          itemType: itemLibraryItem.itemProps.itemType,
          materialName: itemLibraryItem.itemProps.material,
          catalog: Catalog.ItemLibrary,

          itemProps: this.componentPropertyMapper.mapLibraryItemToComponent(itemLibraryItem) || {},
        };
        return item;
      })
    );
  }
}
