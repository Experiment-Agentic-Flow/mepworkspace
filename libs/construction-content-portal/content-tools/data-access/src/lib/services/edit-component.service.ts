import { Injectable } from '@angular/core';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { EditComponent, ProductClassificationEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { ResultFilterCategory, SearchFilterCategory } from '@hcworkspace/shared/content-search/data-access';

@Injectable({
  providedIn: 'root',
})
export class EditComponentService {
  constructor() {}

  search(pageNumber: number, pageSize: number): Observable<SearchResponse<EditComponent>> {
    const totalItems = this.getRandomInt(pageSize, pageSize + 1000);
    const totalPages = Math.ceil(totalItems / pageSize);
    return of({
      itemCount: totalItems,
      pageNumber,
      pageSize,
      items: this.mockEditComponentsData(pageSize, pageNumber),
      totalItems,
      totalPages,
    } as SearchResponse<EditComponent>);
  }

  mockEditComponentsData = (pageSize: number, pageNumber: number) => {
    const testData: Array<EditComponent> = [];

    for (let i = 0; i < pageSize; i++) {
      const id = (pageNumber * pageSize) + (i + 1);
      const size = this.getRandomInt(1, 4);
      testData.push({
        id,
        itemDescription: `description-${pageNumber}-${i + 1}`,
        manufacturer: `manufacturer-${pageNumber}-${i + 1}`,
        catalogNumber: `EMTELB1-1/2X30-${pageNumber}-${i + 1}`,
        itemType: `item-${pageNumber}-${i + 1}`,
        size: `${size}"`
      } as EditComponent);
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
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Add-A-Depth Ring',
                filterKey: 'componentGroup',
                filterValue: ['Add-A-Depth Ring'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Box Gasket',
                filterKey: 'componentGroup',
                filterValue: ['Box Gasket'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Cabinets',
            filterKey: 'componentGroup',
            filterValue: ['Cabinets'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Telephone Cabinet',
                filterKey: 'componentGroup',
                filterValue: ['Telephone Cabinet'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Telephone Cabinet 2',
                filterKey: 'componentGroup',
                filterValue: ['Telephone Cabinet 2'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Device Box Covers',
            filterKey: 'componentGroup',
            filterValue: ['Device Box Covers'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Pre-Ganged Box Cover',
                filterKey: 'componentGroup',
                filterValue: ['Pre-Ganged Box Cover'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Utility Box Cover',
                filterKey: 'componentGroup',
                filterValue: ['Utility Box Cover'],
                hasChildren: false,
              }
            ]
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
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Cast Iron Service Box',
                filterKey: 'componentGroup',
                filterValue: ['Cast Iron Service Box'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Drain Add-ons',
                filterKey: 'componentGroup',
                filterValue: ['Drain Add-ons'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'HVAC Specialties',
            filterKey: 'componentGroup',
            filterValue: ['HVAC Specialties'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Air Vent',
                filterKey: 'componentGroup',
                filterValue: ['Air Vent'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Temperature Control Valve',
                filterKey: 'componentGroup',
                filterValue: ['Temperature Control Valve'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Plumbing Equipment',
            filterKey: 'componentGroup',
            filterValue: ['Plumbing Equipment'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Trap Primer',
                filterKey: 'componentGroup',
                filterValue: ['Trap Primer'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Wall Hydrant',
                filterKey: 'componentGroup',
                filterValue: ['Wall Hydrant'],
                hasChildren: false,
              }
            ]
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Conduit Systems',
        filterKey: 'componentGroup',
        filterValue: ['Conduit Systems'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: '5 Degree Couplings',
            filterKey: 'componentGroup',
            filterValue: ['5 Degree Couplings'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'DB2 Coupling',
                filterKey: 'componentGroup',
                filterValue: ['DB2 Coupling'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'EB / DB Coupling',
                filterKey: 'componentGroup',
                filterValue: ['EB / DB Coupling'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Conduit Fittings',
            filterKey: 'componentGroup',
            filterValue: ['Conduit Fittings'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Short 45 Elbow Female',
                filterKey: 'componentGroup',
                filterValue: ['Short 45 Elbow Female'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Short 45 Elbow Female to Male',
                filterKey: 'componentGroup',
                filterValue: ['Short 45 Elbow Female to Male'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Locknuts & Bushings',
            filterKey: 'componentGroup',
            filterValue: ['Locknuts & Bushings'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Bushing',
                filterKey: 'componentGroup',
                filterValue: ['Bushing'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Grounding Bushing',
                filterKey: 'componentGroup',
                filterValue: ['Grounding Bushing'],
                hasChildren: false,
              }
            ]
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Electrical Equipment',
        filterKey: 'componentGroup',
        filterValue: ['Electrical Equipment'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Alternative Energy',
            filterKey: 'componentGroup',
            filterValue: ['Alternative Energy'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Pre Packaged Co-Gen',
                filterKey: 'componentGroup',
                filterValue: ['Pre Packaged Co-Gen'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Solar Power Inverter',
                filterKey: 'componentGroup',
                filterValue: ['Solar Power Inverter'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Breakers',
            filterKey: 'componentGroup',
            filterValue: ['Breakers'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'In Enclosure',
                filterKey: 'componentGroup',
                filterValue: ['In Enclosure'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Miniature - Bolt-On',
                filterKey: 'componentGroup',
                filterValue: ['Miniature - Bolt-On'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Busway Bus Plugs',
            filterKey: 'componentGroup',
            filterValue: ['Busway Bus Plugs'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Circuit Breaker',
                filterKey: 'componentGroup',
                filterValue: ['Circuit Breaker'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Fusible',
                filterKey: 'componentGroup',
                filterValue: ['Fusible'],
                hasChildren: false,
              }
            ]
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Fire Alarm',
        filterKey: 'componentGroup',
        filterValue: ['Fire Alarm'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Ancillary Devices',
            filterKey: 'componentGroup',
            filterValue: ['Ancillary Devices'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Door Holder',
                filterKey: 'componentGroup',
                filterValue: ['Door Holder'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Remote Test Station',
                filterKey: 'componentGroup',
                filterValue: ['Remote Test Station'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Control Panels',
            filterKey: 'componentGroup',
            filterValue: ['Control Panels'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Addressable Panel',
                filterKey: 'componentGroup',
                filterValue: ['Addressable Panel'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Annunciator',
                filterKey: 'componentGroup',
                filterValue: ['Annunciator'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Initiation Devices ',
            filterKey: 'componentGroup',
            filterValue: ['Initiation Devices '],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Agent Release Station',
                filterKey: 'componentGroup',
                filterValue: ['Agent Release Station'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Beam Detector',
                filterKey: 'componentGroup',
                filterValue: ['Beam Detector'],
                hasChildren: false,
              }
            ]
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Grounding & Bonding',
        filterKey: 'componentGroup',
        filterValue: ['Grounding & Bonding'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Bare Wire',
            filterKey: 'componentGroup',
            filterValue: ['Bare Wire'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Copper Bare Wire',
                filterKey: 'componentGroup',
                filterValue: ['Copper Bare Wire'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Gold Bare Wire',
                filterKey: 'componentGroup',
                filterValue: ['Gold Bare Wire'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Ground Rods & Couplings',
            filterKey: 'componentGroup',
            filterValue: ['Ground Rods & Couplings'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Ground Rod',
                filterKey: 'componentGroup',
                filterValue: ['Ground Rod'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Ground Rod Coupling',
                filterKey: 'componentGroup',
                filterValue: ['Ground Rod Coupling'],
                hasChildren: false,
              }
            ]
          }
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Labor ',
        filterKey: 'componentGroup',
        filterValue: ['Labor '],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Civil Work',
            filterKey: 'componentGroup',
            filterValue: ['Civil Work'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Anchor Bolts',
                filterKey: 'componentGroup',
                filterValue: ['Anchor Bolts'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Civil Work By Depth or Height',
                filterKey: 'componentGroup',
                filterValue: ['Civil Work By Depth or Height'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Demolition',
            filterKey: 'componentGroup',
            filterValue: ['Demolition'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Conduit & Wire',
                filterKey: 'componentGroup',
                filterValue: ['Conduit & Wire'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Demolition Square Foot',
                filterKey: 'componentGroup',
                filterValue: ['Demolition Square Foot'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Miscellaneous',
            filterKey: 'componentGroup',
            filterValue: ['Miscellaneous'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Drill & Tap',
                filterKey: 'componentGroup',
                filterValue: ['Drill & Tap'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Spot / Tack Weld',
                filterKey: 'componentGroup',
                filterValue: ['Spot / Tack Weld'],
                hasChildren: false,
              }
            ]
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Hangers',
        filterKey: 'componentGroup',
        filterValue: ['Hangers'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Cable Hangers',
            filterKey: 'componentGroup',
            filterValue: ['Cable Hangers'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Adjustable Cable Support w/ Mount',
                filterKey: 'componentGroup',
                filterValue: ['Adjustable Cable Support w/ Mount'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Bridle Ring Cable Support',
                filterKey: 'componentGroup',
                filterValue: ['Bridle Ring Cable Support'],
                hasChildren: false,
              }
            ]
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Clamps',
            filterKey: 'componentGroup',
            filterValue: ['Clamps'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: '1-Piece Strut Clamp',
                filterKey: 'componentGroup',
                filterValue: ['1-Piece Strut Clamp'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: '2-Piece Strut Clamp',
                filterKey: 'componentGroup',
                filterValue: ['2-Piece Strut Clamp'],
                hasChildren: false,
              }
            ]
          }
        ],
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
      }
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
