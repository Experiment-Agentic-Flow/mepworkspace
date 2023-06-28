import { Injectable } from '@angular/core';
import { SearchResponse } from '@hcworkspace/shared/content/provider/model';
import { Observable, of } from 'rxjs';
import { Guid } from 'guid-typescript';
import { EditComponent, ProductClassificationEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
import { ResultFilterCategory, SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';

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
      const id = pageNumber * pageSize + (i + 1);
      const size = this.getRandomInt(1, 4);
      testData.push({
        id,
        productName: `product-${pageNumber}-${i + 1}`,
        class: `class-${pageNumber}-${i + 1}`,
        type: `type-${pageNumber}-${i + 1}`,
        manufactureName: `manufacture-${pageNumber}-${i + 1}`,
        description: `description-${pageNumber}-${i + 1}`,
        componentGroup: `componentGroup-${pageNumber}-${i + 1}`,
        continentCode: `continentCode-${pageNumber}-${i + 1}`,
        countryCode: `countryCode-${pageNumber}-${i + 1}`,
        tradeDiscipline: `tradeDiscipline-${pageNumber}-${i + 1}`,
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
              },
            ],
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
              },
            ],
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
              },
            ],
          },
        ],
      },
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Consumables',
        filterKey: 'componentGroup',
        filterValue: ['Consumables'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Glue',
            filterKey: 'componentGroup',
            filterValue: ['Glue'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'All Weather PVC Cement',
                filterKey: 'componentGroup',
                filterValue: ['All Weather PVC Cement'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'ENT Cement',
                filterKey: 'componentGroup',
                filterValue: ['ENT Cement'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Lubricants',
            filterKey: 'componentGroup',
            filterValue: ['Lubricants'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Conduit Lubricants',
                filterKey: 'componentGroup',
                filterValue: ['Conduit Lubricants'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'SWire Pulling Lubricant',
                filterKey: 'componentGroup',
                filterValue: ['SWire Pulling Lubricant'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Paint',
            filterKey: 'componentGroup',
            filterValue: ['Paint'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Conduit Touch-Up Paint',
                filterKey: 'componentGroup',
                filterValue: ['Conduit Touch-Up Paint'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Surface Raceway Touch-Up Paint',
                filterKey: 'componentGroup',
                filterValue: ['Surface Raceway Touch-Up Paint'],
                hasChildren: false,
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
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
              },
            ],
          },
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
              },
            ],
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
              },
            ],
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
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Pipe Fittings ',
        filterKey: 'componentGroup',
        filterValue: ['Pipe Fittings '],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Cap',
            filterKey: 'componentGroup',
            filterValue: ['Cap'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Cap',
                filterKey: 'componentGroup',
                filterValue: ['Cap'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Test Cap',
                filterKey: 'componentGroup',
                filterValue: ['Test Cap'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Elbow',
            filterKey: 'componentGroup',
            filterValue: ['Elbow'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: '1/4 Bend',
                filterKey: 'componentGroup',
                filterValue: ['1/4 Bend'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Elbow with Inlets',
                filterKey: 'componentGroup',
                filterValue: ['Elbow with Inlets'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Nipple',
            filterKey: 'componentGroup',
            filterValue: ['Nipple'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Adapter Nipple',
                filterKey: 'componentGroup',
                filterValue: ['Adapter Nipple'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Swage Nipple',
                filterKey: 'componentGroup',
                filterValue: ['Swage Nipple'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Raceways & Ducts',
        filterKey: 'componentGroup',
        filterValue: ['Raceways & Ducts'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Surface Raceway Accessories',
            filterKey: 'componentGroup',
            filterValue: ['Surface Raceway Accessories'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Aluminum Raceway Ground Clamp',
                filterKey: 'componentGroup',
                filterValue: ['Aluminum Raceway Ground Clamp'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Aluminum Raceway Wire Clip',
                filterKey: 'componentGroup',
                filterValue: ['Aluminum Raceway Wire Clip'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Surface Raceway Base & Cover',
            filterKey: 'componentGroup',
            filterValue: ['Surface Raceway Base & Cover'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Plastic Raceway Base & Cover',
                filterKey: 'componentGroup',
                filterValue: ['Plastic Raceway Base & Cover'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Steel Raceway Base & Cover',
                filterKey: 'componentGroup',
                filterValue: ['Steel Raceway Base & Cover'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Surface Raceway Elbows',
            filterKey: 'componentGroup',
            filterValue: ['Surface Raceway Elbows'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Aluminum 90 External Elbow',
                filterKey: 'componentGroup',
                filterValue: ['Aluminum 90 External Elbow'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Aluminum 90 Flat Elbow',
                filterKey: 'componentGroup',
                filterValue: ['Aluminum 90 Flat Elbow'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Security',
        filterKey: 'componentGroup',
        filterValue: ['Security'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Access Control',
            filterKey: 'componentGroup',
            filterValue: ['Access Control'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Access Control Panel',
                filterKey: 'componentGroup',
                filterValue: ['Access Control Panel'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Access Device',
                filterKey: 'componentGroup',
                filterValue: ['Access Device'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Cameras',
            filterKey: 'componentGroup',
            filterValue: ['Cameras'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Camera & Housing',
                filterKey: 'componentGroup',
                filterValue: ['Camera & Housing'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Camera Only',
                filterKey: 'componentGroup',
                filterValue: ['Camera Only'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Security Equipment',
            filterKey: 'componentGroup',
            filterValue: ['Security Equipment'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Encoder',
                filterKey: 'componentGroup',
                filterValue: ['Encoder'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Receiver',
                filterKey: 'componentGroup',
                filterValue: ['Receiver'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Tools',
        filterKey: 'componentGroup',
        filterValue: ['Tools'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Identification',
            filterKey: 'componentGroup',
            filterValue: ['Identification'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Pipe Marker',
                filterKey: 'componentGroup',
                filterValue: ['Pipe Marker'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Tools',
            filterKey: 'componentGroup',
            filterValue: ['Tools'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Ladders, Rope & Tape',
                filterKey: 'componentGroup',
                filterValue: ['Ladders, Rope & Tape'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Power Tools, Drills & Bits',
                filterKey: 'componentGroup',
                filterValue: ['Power Tools, Drills & Bits'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Valves',
        filterKey: 'componentGroup',
        filterValue: ['Valves'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Accessories',
            filterKey: 'componentGroup',
            filterValue: ['Accessories'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Electric Actuator',
                filterKey: 'componentGroup',
                filterValue: ['Electric Actuator'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Gear Locking Device',
                filterKey: 'componentGroup',
                filterValue: ['Gear Locking Device'],
                hasChildren: false,
              },
            ],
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
                filterHeading: 'Multiport Valve',
                filterKey: 'componentGroup',
                filterValue: ['Multiport Valve'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Shut-Off Valve',
                filterKey: 'componentGroup',
                filterValue: ['Shut-Off Valve'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Valve',
            filterKey: 'componentGroup',
            filterValue: ['Valve'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Air Valve',
                filterKey: 'componentGroup',
                filterValue: ['Air Valve'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Angle Valve',
                filterKey: 'componentGroup',
                filterValue: ['Angle Valve'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Wire & Cable',
        filterKey: 'componentGroup',
        filterValue: ['Wire & Cable'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Building Wire',
            filterKey: 'componentGroup',
            filterValue: ['Building Wire'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Aluminum Building Wire',
                filterKey: 'componentGroup',
                filterValue: ['Aluminum Building Wire'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Copper Building Wire',
                filterKey: 'componentGroup',
                filterValue: ['Copper Building Wire'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Cable - Armored',
            filterKey: 'componentGroup',
            filterValue: ['Cable - Armored'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'AC-90 Cable',
                filterKey: 'componentGroup',
                filterValue: ['AC-90 Cable'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'MC Cable Oversized Neutral',
                filterKey: 'componentGroup',
                filterValue: ['MC Cable Oversized Neutral'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Cable - Communication',
            filterKey: 'componentGroup',
            filterValue: ['Cable - Communication'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Control Cable',
                filterKey: 'componentGroup',
                filterValue: ['Control Cable'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Fire Alarm Cable',
                filterKey: 'componentGroup',
                filterValue: ['Fire Alarm Cable'],
                hasChildren: false,
              },
            ],
          },
        ],
      },
      {
        id: Guid.create().toString(),
        filterHeading: 'Wiring Devices',
        filterKey: 'componentGroup',
        filterValue: ['Wiring Devices'],
        hasChildren: true,
        children: [
          {
            id: Guid.create().toString(),
            filterHeading: 'Connectors',
            filterKey: 'componentGroup',
            filterValue: ['Connectors'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Hospital Grade Connector',
                filterKey: 'componentGroup',
                filterValue: ['Hospital Grade Connector'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Specification Grade Connector',
                filterKey: 'componentGroup',
                filterValue: ['Specification Grade Connector'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Dimmers',
            filterKey: 'componentGroup',
            filterValue: ['Dimmers'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Architectural Dimmer',
                filterKey: 'componentGroup',
                filterValue: ['Architectural Dimmer'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Decorator Dimmer',
                filterKey: 'componentGroup',
                filterValue: ['Decorator Dimmer'],
                hasChildren: false,
              },
            ],
          },
          {
            id: Guid.create().toString(),
            filterHeading: 'Hazardous Location Devices',
            filterKey: 'componentGroup',
            filterValue: ['Hazardous Location Devices'],
            hasChildren: true,
            children: [
              {
                id: Guid.create().toString(),
                filterHeading: 'Hazardous Location Receptacle',
                filterKey: 'componentGroup',
                filterValue: ['Hazardous Location Receptacle'],
                hasChildren: false,
              },
              {
                id: Guid.create().toString(),
                filterHeading: 'Hazardous Location Receptacle Back Box',
                filterKey: 'componentGroup',
                filterValue: ['Hazardous Location Receptacle Back Box'],
                hasChildren: false,
              },
            ],
          },
        ],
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
}
