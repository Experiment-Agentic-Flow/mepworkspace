import { Injectable } from '@angular/core';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { ProductClassification } from '@hcworkspace/sxui/job-analysis/model';
import { ResultFilterCategory, SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';

@Injectable({
  providedIn: 'root',
})
export class AltItemsService {
  constructor() {}

  search(pageNumber: number, pageSize: number): Observable<SearchResponse<AltItem>> {
    const totalItems = this.getRandomInt(pageSize, pageSize + 1000);
    const totalPages = Math.ceil(totalItems / pageSize);
    return of({
      itemCount: totalItems,
      pageNumber,
      pageSize,
      items: this.mockAltItemsData(pageSize, pageNumber),
      totalItems,
      totalPages,
    } as SearchResponse<AltItem>);
  }

  mockAltItemsData = (pageSize: number, pageNumber: number) => {
    const testData: Array<AltItem> = [];

    for (let i = 0; i < pageSize; i++) {
      const id = pageNumber * pageSize + (i + 1);
      const price = this.getRandomInt(100, 200);
      const resUpc = this.getRandomInt(10000, 20000);
      const size = this.getRandomInt(1, 4);
      testData.push({
        id,
        resUpc,
        description: `description-${pageNumber}-${i + 1}`,
        resManufacturer: `manufacturer-${pageNumber}-${i + 1}`,
        resManufacturerCatalogCode: `EMTELB1-1/2X30-${pageNumber}-${i + 1}`,
        size: `${size}"`,
        price: price,
      } as AltItem);
    }

    return testData;
  };

  getRandomInt = (min: number, max: number) => {
    const minCeil = Math.ceil(min);
    const maxFloor = Math.floor(max);
    const range = maxFloor - minCeil;

    const randomBuffer = new Uint32Array(1);
    crypto.getRandomValues(randomBuffer);

    const randomFraction = randomBuffer[0] / (Math.pow(2, 32) - 1); // Converts the value to a number between 1 and 0

    return Math.floor(randomFraction * range + minCeil); // The maximum is exclusive and the minimum is inclusive
  };

  getDrillDownFilterData() {
    // using mock data as api is not integrated
    const drillDownArray: SearchFilterCategory[] = [
      {
        filterKey: ProductClassification.componentGroup,
        filterHeading: 'Component Group',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
      {
        filterKey: ProductClassification.manufacturerName,
        filterHeading: 'Manufacturer',
        filterValue: undefined,
        id: Guid.create().toString(),
        hasChildren: true,
      },
    ];
    return of(drillDownArray);
  }

  getResultFilterData() {
    const filterData: ResultFilterCategory[] = [
      {
        filterKey: 'manufacturerName',
        filterTitle: 'Manufacturer',
        filterItems: ['List Value', 'American Pipe', 'Custom Pipe', 'Test Value', 'Test Value1'],
      },
      {
        filterKey: 'productClass',
        filterTitle: 'Item Type',
        filterItems: ['item-type-1', 'item-type-2', 'item-type-3', 'item-type-4'],
      },
      {
        filterKey: 'componentName',
        filterTitle: 'Size',
        filterItems: ['size-1', 'size-2', 'size-3', 'size-4'],
      },
    ];
    return of(filterData);
  }

  getSubCategoriesFilterData(categoryKey: string, parentCategories: SearchFilterCategory[]) {
    let subCategoriesArray = [];
    if (categoryKey == 'componentGroup' && parentCategories.length == 0) {
      subCategoriesArray = [
        {
          id: Guid.create().toString(),
          filterHeading: 'Grounding & Bonding',
          filterKey: 'componentGroup',
          filterValue: ['Grounding & Bonding'],
          hasChildren: true,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Hangers',
          filterKey: 'componentGroup',
          filterValue: ['Hangers'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Hardware',
          filterKey: 'componentGroup',
          filterValue: ['Hardware'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Labor',
          filterKey: 'componentGroup',
          filterValue: ['Labor'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Lighting',
          filterKey: 'componentGroup',
          filterValue: ['Lighting'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Raceways & Ducts',
          filterKey: 'componentGroup',
          filterValue: ['Raceways & Ducts'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Security',
          filterKey: 'componentGroup',
          filterValue: ['Security'],
          hasChildren: false,
        },
      ];
    } else if (categoryKey == 'componentGroup' && parentCategories.length == 1) {
      subCategoriesArray = [
        {
          id: Guid.create().toString(),
          filterHeading: 'Tray Systems',
          filterKey: 'componentGroup',
          filterValue: ['Tray Systems'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Wire & Cable',
          filterKey: 'componentGroup',
          filterValue: ['Wire & Cable'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Wiring Devices',
          filterKey: 'componentGroup',
          filterValue: ['Wiring Devices'],
          hasChildren: false,
        },
      ];
    } else if (categoryKey == 'manufacturerName') {
      subCategoriesArray = [
        {
          id: Guid.create().toString(),
          filterHeading: 'Boxes & Cabinets',
          filterKey: 'componentGroup',
          filterValue: ['Boxes & Cabinets'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Conduit Systems',
          filterKey: 'componentGroup',
          filterValue: ['Conduit Systems'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Consumables',
          filterKey: 'componentGroup',
          filterValue: ['Consumables'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Electrical Equipment',
          filterKey: 'componentGroup',
          filterValue: ['Electrical Equipment'],
          hasChildren: false,
        },
        {
          id: Guid.create().toString(),
          filterHeading: 'Fire Alarm',
          filterKey: 'componentGroup',
          filterValue: ['Fire Alarm'],
          hasChildren: false,
        },
      ];
    }
    return of(subCategoriesArray);
  }
}
