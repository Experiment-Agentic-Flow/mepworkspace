import { Component, OnInit } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { PartViewModel } from '../../models/item-manager.model';
import { AreaType } from '../../models/area-type';

@Component({
  selector: 'mep-takeoff-list',
  templateUrl: './takeoff-list.component.html',
  styleUrls: ['./takeoff-list.component.scss']
})
export class TakeoffListComponent implements OnInit {
  items: PartViewModel[] = [];

  constructor(private itemManagerFacade: ItemManagerFacade) {
    this.items = this.getItems();
    this.onReorder = this.onReorder.bind(this);
    this.itemManagerFacade.setSelectedArea({ id: '', isItemList: false, type: AreaType.TakeoffList });
  }

  //!!!TODO: Call selector to get items instead...
  getItems(): PartViewModel[] {
    const items: PartViewModel[] = [
      {
        id: '1',
        name: 'PVC Sch40 DWV Pipe 20ft',
        material: 'Mat 1',
        itemType: 'Pipe',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'lengthBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        costs: [],
        version: ''
      },
      {
        id: '2',
        name: 'BR STD Nipple x4 Thrd',
        material: 'Mat 2',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Cello',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        costs: [],
        version: ''
      },
      {
        id: '3',
        name: 'Nipple Std Wt Galv Stl x4',
        material: 'Mat 3',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        costs: [],
        version: ''
      }
    ];

    // for (let i = 4; i <= 60; i++) {
    //   items.push(<any>{ id: i.toString(), material: 'Mat ' + i, name: i.toString() });
    // }

    return <PartViewModel[]>items;
  }

  ngOnInit() {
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
