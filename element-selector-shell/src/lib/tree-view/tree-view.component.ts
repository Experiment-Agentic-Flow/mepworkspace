/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import * as fromESState from '../+state/es-shell.reducer';
import { Store, select } from '@ngrx/store';
import * as _ from 'lodash';

import {
  Manufacturer,
  ProductLine
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as fromESShellAction from './../+state/es-shell.actions';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { TreeViewDirective } from '@contentselectorworkspacenew/es/util';
import {
  keyCodes,
  keyEvent,
  textEditor,
  textBoxId,
  treeViewItem,
  selectedClassName
} from '@contentselectorworkspacenew/es/util';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';
import { sortObjectsArrayByProperties } from '@contentselectorworkspacenew/shared/utils/helpers';

@Component({
  selector: 'app-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss']
})
export class TreeViewComponent implements OnInit {
  @ViewChild(TreeViewDirective, { static: false })
  treeViewDirective: TreeViewDirective;

  get TreeViewDirective() {
    return this.treeViewDirective;
  }

  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly filtersStore: Store<fromESState.FiltersState>
  ) { }

  showLoadingScreenOnTreeView = false;
  manufacturers: Array<Manufacturer> = [];
  productline = 'filters.productline';
  readonly emptyString = '';
  unspecifiedManufacturerName = 'Unspecified';
  noProductLinesAvailable = 'noProductLinesAvailable';
  genericManufacturerName = 'Generic';
  readonly emptyProductLine: ProductLine = {
    id: this.emptyString,
    manufacturerId: this.emptyString,
    name: this.emptyString
  };
  selectedProductLine = this.emptyProductLine;
  searchValue = this.emptyString;

  /**
   * on init
   */
  ngOnInit() {
    this.productsStore
      .pipe(select(fromESState.getManufacturers))
      .subscribe(result => {
        // after reading the result from state we must create a deep colone
        // to add the additional needed data
        const data = _.cloneDeep(result);

        if (data.manufacturers && data.manufacturers.length > 0) {
          data.manufacturers.forEach(manufacturer => {
            manufacturer.productLineList = sortObjectsArrayByProperties(
              manufacturer.productLineList,
              nameof<ProductLine>('name')
            );
            if (
              manufacturer.productLineList &&
              manufacturer.productLineList.length > 0
            ) {
              manufacturer.productLineList.forEach(productLine => {
                productLine.tags = manufacturer.name;
              });
            }
          });
          this.manufacturers = this.placeGenericManufacturer(
            data.manufacturers
          );
        }
        data.noContent
          ? this.handlerService.noDataError()
          : this.handlerService.noDisplayDataWarning();

      });

    this.productsStore
      .pipe(select(fromESState.getTreeViewLoadingScreen))
      .subscribe(showState => {
        this.showLoadingScreenOnTreeView = showState;
      });
  }

  /**
   * Selects item
   * @param event:any
   */
  selectItem(event: any) {
    const itemData = event.itemData;
    if (!itemData.productLineList) {
      this.searchValue = this.emptyString;
      this.selectedProductLine =
        itemData.id === this.selectedProductLine.id
          ? this.emptyProductLine
          : itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: this.selectedProductLine.id
        })
      );
    }
  }

  /**
   * Resets current selection when list content changes
   */
  resetList() {
    this.selectedProductLine = this.emptyProductLine;
  }

  /**
   * Places generic manufacturer
   * @param manufacturers: Array<Manufacturer>
   * @returns generic manufacturer
   */
  private placeGenericManufacturer(
    manufacturers: Array<Manufacturer>
  ): Array<Manufacturer> {
    if (manufacturers && manufacturers.length > 0) {
      // Unspecified must be placed first, and the rest of array should be sorted alfabetically.

      // find Unspecified manufacturer index
      const unspecifiedManufacturerIndex = manufacturers.findIndex(
        manufacturer =>
          manufacturer.name.toLowerCase() ===
          this.unspecifiedManufacturerName.toLowerCase() ||
          manufacturer.name.toLowerCase() ===
          this.genericManufacturerName.toLowerCase()
      );

      // Remove Unspecified or Generic manufacurer from list and retain it
      const unspecifiedManufacturer =
        unspecifiedManufacturerIndex >= 0
          ? manufacturers.splice(unspecifiedManufacturerIndex, 1)[0]
          : undefined;

      // Sort manufacurer list
      manufacturers = sortObjectsArrayByProperties(
        manufacturers,
        nameof<Manufacturer>('name')
      );

      // Put Unspecified or Generic manufacturer on the first position in list
      if (unspecifiedManufacturer) {
        manufacturers.unshift(unspecifiedManufacturer);
      }
      // Rename Unspecified manufacturer
      if (
        manufacturers[0].name.toLowerCase() ===
        this.unspecifiedManufacturerName.toLowerCase()
      ) {
        manufacturers[0].name = this.genericManufacturerName;
      }
    }
    return manufacturers;
  }

  /**
   * Tries to select item on enter or tab press.
   * If only one productline is in the list, it is selected on enter press
   * @param event: any
   */
  tryToSelect(focusOut = false) {
    if (this.searchValue !== this.emptyString || !focusOut) {
      if (
        this.searchValue === this.emptyString &&
        this.manufacturers.length === 1 &&
        this.manufacturers[0].productLineList.length === 1
      ) {
        this.TreeViewDirective.treeView.instance.expandAll();
        this.TreeViewDirective.selectLast();
      }
      const result = [];
      for (const manufacturer of this.manufacturers) {
        const matchingProductLines = manufacturer.productLineList.filter(
          productLine => {
            return (
              productLine.name
                .toLowerCase()
                .includes(this.searchValue.toLocaleLowerCase()) ||
              (productLine.tags &&
                productLine.tags
                  .toLowerCase()
                  .includes(this.searchValue.toLocaleLowerCase()))
            );
          }
        );
        if (matchingProductLines.length > 0) {
          for (const productLine of matchingProductLines) {
            result.push(productLine);
          }
        }
      }

      // if there is only one item left, select it
      if (result.length === 1) {
        this.TreeViewDirective.selectedItemId = result[0].id;
        this.selectItem({ itemData: result[0] });
      }
    }
  }

  /**
   * On key down handler.
   * Switch focus to list items on arrow up.down press
   * @param event: any
   */
  keyDownEvent(event: any) {
    if (
      event.event.keyCode === keyCodes.ArrowUp ||
      event.event.keyCode === keyCodes.ArrowDown
    ) {
      event.element.nextElementSibling.focus();
    }
  }

  /**
   * Deselection handler.
   * Remove selection when textbox value changes
   * @param event: any
   */
  onRemove(event: any) {
    if (event.event) {
      this.selectItem({ itemData: { id: undefined } });
      this.searchValue = event.value;
      if (event.event.type === keyEvent.KeyUp) {
        this.passFocus();
      }
      this.TreeViewDirective.deselectElement({
        itemElement: document.getElementsByClassName(selectedClassName).item(0)
      });
    }
  }

  /**
   * Pass focus to list items
   * TODO Try to remove the timeout
   */
  passFocus() {
    const timeout = 10;
    setTimeout(() => {
      const input = document.getElementById(textBoxId);
      (input.getElementsByClassName(textEditor).item(0) as HTMLElement).focus();
    }, timeout);
  }

  /**
   * Checks if there are no items displayed.
   */
  noResultsDisplayed(): boolean {
    return (
      document.getElementsByClassName(treeViewItem).length === 0 &&
      this.searchValue !== this.emptyString
    );
  }

  /**
   * Checks if there are no product lines available after search.
   */
  noProductLinesDisplayed(): boolean {
    return (
      document.getElementsByClassName(treeViewItem).length === 0 &&
      this.searchValue === this.emptyString
    );
  }

  /**
   * Checks if there are no product lines available.
   */
  noProductLines(): boolean {
    return (
      this.manufacturers.length === 0 ||
      this.manufacturers.find(
        manufacturer => manufacturer.productLineList.length > 0
      ) === undefined
    );
  }
}
