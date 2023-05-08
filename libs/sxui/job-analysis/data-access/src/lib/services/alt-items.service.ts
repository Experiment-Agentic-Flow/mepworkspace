import { Injectable } from '@angular/core';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { AltItem } from '@hcworkspace/sxui/job-analysis/model';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';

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
      const id = this.getRandomInt(100, 200);
      const price = this.getRandomInt(100, 200);
      const resUpc = this.getRandomInt(100000, 200000);

      testData.push({
        id,
        resUpc,
        description: `description-${pageNumber}-${i + 1}`,
        resManufacturer: `manufacturer-${pageNumber}-${i + 1}`,
        resManufacturerCatalogCode: `EMTELB1-1/2X30-${pageNumber}-${i + 1}`,
        price: `${price}`,
      } as AltItem);
    }

    return testData;
  };

  getRandomInt = (min: number, max: number) => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min) + min); // The maximum is exclusive and the minimum is inclusive
  };

  getDrillDownFilterData() {
    const drillDownArray = [
      {
        filterKey: 'accessories',
        filterHeading: 'Accessories',
        id: Guid.create().toString(),
        hasChildren: true,
        children: [
          {
            filterKey: 'child-filter-id-a1',
            filterHeading: 'child-heading-a1',
            id: Guid.create().toString(),
            hasChildren: false,
          },
          {
            filterKey: 'child-filter-id-a2',
            filterHeading: 'child-heading-a2',
            id: Guid.create().toString(),
            hasChildren: false,
          },
        ],
      },

      {
        filterKey: 'boxedAndCabinets',
        filterHeading: 'Boxes & Cabinets',
        id: Guid.create().toString(),
        hasChildren: true,
        children: [
          {
            filterKey: 'floorBoxes',
            filterHeading: 'Floor Boxes',
            hasChildren: true,
            id: Guid.create().toString(),
            children: [
              {
                filterKey: 'gangableFloorBoxes',
                filterHeading: 'Gangable Floor Boxes',
                hasChildren: false,
                id: Guid.create().toString(),
              },
            ],
          },
        ],
      },
    ];
    return of(drillDownArray);
  }

  getResultFilterData() {
    const filterData = [
      {
        filterKey: 'manufacturerName',
        filterTitle: 'Manufacturer',
        filterItems: ['manufacturer1', 'manufacturer2'],
      },
      {
        filterKey: 'productClass',
        filterTitle: 'Item Type',
        filterItems: ['item-type-1', 'item-type-2'],
      },
      {
        filterKey: 'componentName',
        filterTitle: 'Size',
        filterItems: ['size-1', 'size-2'],
      },
    ];

    return of(filterData);
  }
}

