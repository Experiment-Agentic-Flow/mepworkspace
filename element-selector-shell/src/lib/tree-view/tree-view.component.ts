import { Component, OnInit } from '@angular/core';
import * as fromESState from '../+state/es-shell.reducer';
import { Manufacturer } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESShellAction from './../+state/es-shell.actions';

@Component({
  selector: 'contentselectorworkspacenew-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss']
})
export class TreeViewComponent implements OnInit {
  manufacturers: Array<Manufacturer> = [];
  sub: Subscription;

  constructor(
    private readonly productsStore: Store<fromESState.PLState>,
    private readonly filtersStore: Store<fromESState.FiltersState>
  ) {}

  async ngOnInit() {
    let manufacturersData = [];
    let productLineData = [];

    this.sub = this.productsStore
      .pipe(select(fromESState.getManufacturersAndPls))
      .subscribe(data => {
        manufacturersData = data.manufacturers;
        productLineData = data.productLines;

        this.manufacturers = [];

        manufacturersData.forEach(element => {
          const manufacturerEntity: Manufacturer = {
            id: element.id,
            name: element.name,
            productLineList: productLineData.filter(
              m => m.manufacturerId === element.id
            )
          };
          this.manufacturers.push(manufacturerEntity);
        });
      });
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  selectItem(event) {
    event.component.expandItem(event.node.key);
    let itemData = event.itemData;
    var selectedProductLineId;
    if (itemData.productLineList) {
      if (itemData.productLineList.length === 1) {
        selectedProductLineId = itemData.productLineList[0].id;
      }
    } else {
      selectedProductLineId = itemData.id;
    }
    if (selectedProductLineId) {
      this.filtersStore.dispatch(
        fromESShellAction.selectProductLine({
          selectedProductline: selectedProductLineId
        })
      );
    }
  }
}
