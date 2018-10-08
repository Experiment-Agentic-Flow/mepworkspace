import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-takeoff-ticksheet',
  templateUrl: './takeoff-ticksheet.component.html',
  styleUrls: ['./takeoff-ticksheet.component.css']
})
export class TakeoffTicksheetComponent implements OnInit {
  items: any;
  materials: any;
  sizes: any;
  auditTrail: any;

  constructor() {}

  ngOnInit() {
    this.materials = [
      {
        id: 'steelid1',
        icon: 'fas fa-bone',
        name: 'Steel'
      },
      {
        id: 'copperid1',
        icon: 'fas fa-skull',
        name: 'Copper'
      }
    ];

    this.items = [
      {
        id: 'itemid1',
        materialId: 'steelid1',
        description: 'Length of Pipe',
        type: 'length'
      },
      {
        id: 'itemid2',
        materialId: 'steelid1',
        description: 'Hangers',
        type: 'count'
      }
    ];

    this.sizes = [
      {
        id: 'sizeid1',
        itemId: 'itemdid1',
        size: '1/4'
      },
      {
        id: 'sizeid2',
        itemId: 'itemdid1',
        size: '1/2'
      }
    ]

    this.auditTrail = [
      {
        id: 'auditid1',
        takeoffId: 'takeoffid1',
        materialId: 'steelid1',
        sizeId: 'sizeid1',
        type: 'length',
        quantity: 100
      },
      {
        id: 'auditid2',
        takeoffId: 'takeoffid2',
        materialId: 'steelid1',
        sizeId: 'sizeid2',
        type: 'count',
        quantity: 5
      }
    ]
  }
}
