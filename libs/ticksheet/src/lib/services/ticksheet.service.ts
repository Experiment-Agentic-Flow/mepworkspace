import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {

  constructor() { }

  getMockItems() {
    return [
      {
        id: 'itemid1',
        materialId: 'steelid1',
        name: 'Length of Pipe (steel)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid2',
        materialId: 'steelid1',
        name: 'Hangers (steel)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid3',
        materialId: 'copperid1',
        name: 'Length of Pipe (copper)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid4',
        materialId: 'copperid1',
        name: 'Hangers (copper)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid5',
        materialId: 'steelid2',
        name: 'Length of Pipe (carbon steel)',
        type: 'length',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid6',
        materialId: 'steelid2',
        name: 'Hangers (carbon steel)',
        type: 'count',
        sizes: ['sizeid1', 'sizeid2']
      },
      {
        id: 'itemid7',
        materialId: 'unobid2',
        name: 'Length of Pipe (unobtanium)',
        type: 'length',
        sizes: ['sizeid3', 'sizeid4']
      },
      {
        id: 'itemid8',
        materialId: 'unobid2',
        name: 'Hangers (unobtanium)',
        type: 'count',
        sizes: ['sizeid3', 'sizeid4']
      }
    ];
  }

  getMockSizes() {
    return [
      {
        id: 'sizeid1',
        name: '1/2'
      },
      {
        id: 'sizeid2',
        name: '1/4'
      },
      {
        id: 'sizeid3',
        name: '1/8'
      },
      {
        id: 'sizeid4',
        name: '1/16'
      }
    ];
  }

  getMockSystems (jobId) {
    return [
      {
        materialId: 'steelid1',
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        styleid: 'styleid1',
        color: '#5484ed',
        icon: 'far fa-snowflake',
        name: 'Steel'
      },
      {
        materialId: 'copperid1',
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        styleid: 'styleid1',
        color: '#5484ed',
        icon: 'fas fa-skull',
        name: 'Copper'
      },
      {
        materialId: 'steelid2',
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        styleid: 'styleid1',
        color: '#dc2127',
        icon: 'fas fa-bone',
        name: 'Carbon Steel'
      },
      {
        materialId: 'unobid2',
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        styleid: 'styleid1',
        color: '#dc2127',
        icon: 'fas fa-shield-alt',
        name: 'Unobtanium'
      }
    ];
  }

  getMockAuditTrail (drawingId) {
    return [
      {
        id: 'auditid1',
        takeoffId: 'takeoffid1',
        annotationGroupId: null,
        systemId: 'systemid1',
        systemName: 'Chilled Water',
        systemColor: '#5484ed',
        materialId: 'steelid1',
        materialIcon: 'far fa-snowflake',
        itemId: 'itemid1',
        itemName: 'Length of Pipe (steel)',
        sizeId: 'sizeid1',
        type: 'length',
        quantity: 100
      },
      {
        id: 'auditid2',
        takeoffId: 'takeoffid2',
        annotationGroupId: null,
        systemId: 'systemid2',
        systemName: 'Fire Alarm',
        systemColor: '#dc2127',
        materialId: 'unobid2',
        materialIcon: 'fas fa-shield-alt',
        itemId: 'itemid8',
        itemName: 'Hangers (unobtanium)',
        sizeId: 'sizeid3',
        type: 'count',
        quantity: 5
      }
    ];
  }

}
