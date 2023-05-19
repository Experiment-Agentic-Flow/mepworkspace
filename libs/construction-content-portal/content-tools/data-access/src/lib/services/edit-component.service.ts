import { Injectable } from '@angular/core';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { EditComponenent, ProductClassification } from '@hcworkspace/construction-content-portal/content-tools/model';
import { ResultFilterCategory, SearchFilterCategory } from '@hcworkspace/shared/content-search/data-access';

@Injectable({
  providedIn: 'root',
})
export class EditComponentService {
  constructor() {}

  search(pageNumber: number, pageSize: number): Observable<SearchResponse<EditComponenent>> {
    const totalItems = this.getRandomInt(pageSize, pageSize + 1000);
    const totalPages = Math.ceil(totalItems / pageSize);
    return of({
      itemCount: totalItems,
      pageNumber,
      pageSize,
      items: this.mockEditComponentsData(pageSize, pageNumber),
      totalItems,
      totalPages,
    } as SearchResponse<EditComponenent>);
  }

  mockEditComponentsData = (pageSize: number, pageNumber: number) => {
    const testData: Array<EditComponenent> = [];

    for (let i = 0; i < pageSize; i++) {
      const id = (pageNumber * pageSize) + (i + 1);
      const price = this.getRandomInt(100, 200);
      const size = this.getRandomInt(1, 4);
      const itemType = "";
      testData.push({
        id,
        itemDescription: `description-${pageNumber}-${i + 1}`,
        manufacturer: `manufacturer-${pageNumber}-${i + 1}`,
        catalogNumber: `EMTELB1-1/2X30-${pageNumber}-${i + 1}`,
        itemType: `${itemType}`,
        size: `${size}"`
      } as EditComponenent);
    }

    return testData;
  };

  getRandomInt = (min: number, max: number) => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min) + min); // The maximum is exclusive and the minimum is inclusive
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
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Box and Cabinets',
            filterKey: 'componentGroup',
            filterValue: ['Box and Cabinets'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Box and Accessories',
                filterKey: 'componentGroup',
                filterValue: ['Box and Accessories'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Cabinets',
                filterKey: 'componentGroup',
                filterValue: ['Cabinets'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Device Box Covers',
                filterKey: 'componentGroup',
                filterValue: ['Device Box Covers'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Accessories',
            filterKey: 'componentGroup',
            filterValue: ['Accessories'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Drain Accessories',
                filterKey: 'componentGroup',
                filterValue: ['Drain Accessories'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'HVAC Specialties',
                filterKey: 'componentGroup',
                filterValue: ['HVAC Specialties'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Plumbing Equipment',
                filterKey: 'componentGroup',
                filterValue: ['Plumbing Equipment'],
                hasChildren: false,
              },
            ],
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
        ],
      },
      // {
      //   filterKey: ProductClassification.manufacturerName,
      //   filterHeading: 'Manufacturer',
      //   filterValue: undefined,
      //   id: Guid.create().toString(),
      //   hasChildren: true,
      //   children: [],
      // },
    ];
    return of(drillDownArray);
  }

  getResultFilterData() {
    const filterData: ResultFilterCategory[] = [
      {
        filterKey: 'manufacturerName',
        filterTitle: 'Manufacturer',
        filterItems: ['List Value', 'American Pipe', 'Custom Pipe', 'Test Value', 'Test Value1']
      },
      {
        filterKey: 'productClass',
        filterTitle: 'Item Type',
        filterItems: ['item-type-1', 'item-type-2', 'item-type-3', 'item-type-4']
      },
      {
        filterKey: 'componentName',
        filterTitle: 'Size',
        filterItems: ['size-1', 'size-2', 'size-3', 'size-4']
      },
    ];
    return of(filterData);
  }
}
