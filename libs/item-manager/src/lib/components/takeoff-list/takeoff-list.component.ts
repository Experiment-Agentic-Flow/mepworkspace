import { Component, OnInit, AfterViewInit } from '@angular/core';

import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { PartViewModel } from '../../models/item-manager.model';

@Component({
  selector: 'mep-takeoff-list',
  templateUrl: './takeoff-list.component.html',
  styleUrls: ['./takeoff-list.component.scss']
})
export class TakeoffListComponent implements OnInit, AfterViewInit {
  items: PartViewModel[] = [];

  constructor(private itemManagerFacade: ItemManagerFacade) {
    this.items = this.getItems();
    this.onReorder = this.onReorder.bind(this);
  }

  //!!!TODO: Call selector to get items instead...
  getItems(): PartViewModel[] {
    return [
      {
        id: '1',
        name: 'PVC Sch40 DWV Pipe 20ft',
        material: '',
        itemType: 'Pipe',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mCAALabor: 0.851,
        quantityType: 'lengthBased',
        context: '',
        catalog: '',
        estimateId: 'EST001'
      },
      {
        id: '2',
        name: 'BR STD Nipple x4 Thrd',
        material: '',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Cello',
        trimbleLabor: 0.638,
        mCAALabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001'
      },
      {
        id: '3',
        name: 'Nipple Std Wt Galv Stl x4',
        material: '',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mCAALabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001'
      }
    ]
  }

  ngOnInit() {
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.TakeoffLists);
  }

  onFocusedRowChanging(e) {
    //!!!WIP
    // e.element.style.backgroundColor = "#FFFAE3";
    // console.dir(e.element.style);
  }

  onDragChange(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceNode = e.component.getNodeByKey(e.itemData.id);
    let targetNode = visibleRows[e.toIndex].node;

    while (targetNode && targetNode.data) {
      if (targetNode.data.id === sourceNode.data.id) {
        e.cancel = true;
        break;
      }
      targetNode = targetNode.parent;
    }
  }

  onReorder(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceData = e.itemData;
    let targetData = visibleRows[e.toIndex].data;

    let sourceIndex = this.items.indexOf(sourceData);
    let targetIndex = this.items.indexOf(targetData);

    this.items.splice(sourceIndex, 1);
    this.items.splice(targetIndex, 0, sourceData);
  }
}
