import { Component, OnInit, AfterViewInit, EventEmitter } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {

  itemSelected: EventEmitter<any> = new EventEmitter();

  constructor(private itemManagerFacade: ItemManagerFacade, private route: ActivatedRoute) { }

  ngAfterViewInit(): void {
    let id = this.route.snapshot.paramMap.get('listId');
    this.itemManagerFacade.setSelectedArea({id: id, isItemList: true, type: AreaType.ItemLists} );
  }

  ngOnInit() {
  }


  addItem() {

  }

  editItem() {

  }

  deleteItem() {

  }

}
