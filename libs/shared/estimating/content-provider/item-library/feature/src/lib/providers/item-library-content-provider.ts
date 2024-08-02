import { Injectable } from '@angular/core';
import {
  Catalog,
  ContentItem,
  ContentProvider,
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
          size: itemLibraryItem.itemProps.size,
          measureType: itemLibraryItem.itemProps.measureType,
          priceQuantity: itemLibraryItem.itemProps.priceQuantity || 1,
          laborQuantity: itemLibraryItem.itemProps.laborQuantity || 1,
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.itemProps.manufacturer,
          catalogNumber: itemLibraryItem.itemProps.catalogNumber,
          laborHours: itemLibraryItem.itemProps.laborHours || 0,
          laborValues: {
            labor2Hours: itemLibraryItem.itemProps.labor2Hours || 0,
            labor3Hours: itemLibraryItem.itemProps.labor3Hours|| 0,
            laborHours: itemLibraryItem.itemProps.laborHours|| 0
          },
          unitPrice: itemLibraryItem.itemProps.unitPrice || 0,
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
