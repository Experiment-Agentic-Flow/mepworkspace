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
  selectedProductLineId: string = '';
  readonly unspecifiedManufacturerName = 'Unspecified';
  readonly genericManufacturerName = 'Generic';

  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly filtersStore: Store<fromESState.FiltersState>
  ) {}

  /**
   * on init
   */
  ngOnInit() {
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
        this.manufacturers = this.placeGenericManufacturer(this.manufacturers);
      });
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  /**
   * Selects item
   * @param event
   */
  selectItem(event) {
    let itemData = event.itemData;
    if (!itemData.productLineList) {
      this.selectedProductLineId =
        itemData.id === this.selectedProductLineId ? '' : itemData.id;
      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: this.selectedProductLineId
        })
      );
    }
  }

  itemsChanged() {
    this.selectItem({ itemData: { id: undefined } });
  }

  /**
   * Places generic manufacturer
   * @param manufacturers
   * @returns generic manufacturer
   */
  private placeGenericManufacturer(
    manufacturers: Array<Manufacturer>
  ): Array<Manufacturer> {
    if (manufacturers && manufacturers.length > 0) {
      // Unspecified must be placed first, and the rest of array should be sorted alfabetically.
      manufacturers.sort((x, y) => {
        return x.name === this.unspecifiedManufacturerName
          ? -1
          : y.name === this.unspecifiedManufacturerName
          ? 1
          : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
          ? -1
          : x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
          ? 1
          : 0;
      });
      if (manufacturers[0].name === this.unspecifiedManufacturerName) {
        manufacturers[0].name = this.genericManufacturerName;
      }
      return manufacturers;
    }
  }
}
