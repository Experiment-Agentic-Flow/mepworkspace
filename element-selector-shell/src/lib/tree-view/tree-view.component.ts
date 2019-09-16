/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import * as fromESState from '../+state/es-shell.reducer';
import {
  Manufacturer,
  ProductLine
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import * as fromESShellAction from './../+state/es-shell.actions';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { TreeViewDirective } from 'libs/es/util/src/lib/app-tree-view.directive';
import {
  keyCodes,
  keyEvent,
  textEditor,
  textBoxId,
  treeViewItem,
  selectedClassName
} from 'libs/es/util/src/lib/util-data';

@Component({
  selector: 'app-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss']
})
export class TreeViewComponent implements OnInit, OnDestroy {
  @ViewChild(TreeViewDirective, { static: false })
  treeViewDirective: TreeViewDirective;
  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly filtersStore: Store<fromESState.FiltersState>,
    private translate: TranslateService
  ) {}
  showLoadingScreenOnTreeView = false;
  manufacturers: Array<Manufacturer> = [];
  manufacturersSubscription: Subscription;
  loadingScreenSubscription: Subscription;
  productline: string = 'Filters.productline';
  readonly emptyString = '';
  unspecifiedManufacturerName = 'Unspecified';
  noManufacturers = 'noManufacturers';
  genericManufacturerName = 'Generic';
  readonly emptyProductLine: ProductLine = {
    id: this.emptyString,
    manufacturerId: this.emptyString,
    name: this.emptyString
  };
  selectedProductLine = this.emptyProductLine;
  searchValue = this.emptyString;
  noContentWarning: Subscription;
  /**
   * on init
   */
  ngOnInit() {
    this.filtersStore.dispatch(fromESShellAction.InitiliazeTreeView());
    this.manufacturersSubscription = this.productsStore
      .pipe(select(fromESState.getManufacturers))
      .subscribe(data => {
        data.manufacturers.forEach(manufacturer => {
          manufacturer.productLineList.sort((x, y) => {
            return x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
              ? -1
              : x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
              ? 1
              : 0;
          });
          manufacturer.productLineList.forEach(productLine => {
            productLine.tags = manufacturer.name;
          });
        });
        this.manufacturers = this.placeGenericManufacturer(data.manufacturers);
        data.noContent
          ? this.handlerService.noDataError()
          : this.handlerService.noDisplayDataWarning();
      });

    this.loadingScreenSubscription = this.productsStore
      .pipe(select(fromESState.getTreeViewLoadingScreen))
      .subscribe(showState => {
        this.showLoadingScreenOnTreeView = showState;
      });
  }

  /**
   * on destroy
   */
  ngOnDestroy() {
    if (this.manufacturersSubscription) {
      this.manufacturersSubscription.unsubscribe();
    }
    if (this.loadingScreenSubscription) {
      this.loadingScreenSubscription.unsubscribe();
    }
    if (this.noContentWarning) {
      this.noContentWarning.unsubscribe();
    }
  }

  /**
   * Selects item
   * @param event:any
   */
  selectItem(event) {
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
    return manufacturers;
  }

  /**
   * Tries to select item on enter or tab press.
   * If only one productline is in the list, it is selected on enter press
   * @param event: any
   */
  tryToSelect(focusOut: boolean = false) {
    if (this.searchValue !== this.emptyString || !focusOut) {
      if (
        this.searchValue === this.emptyString &&
        this.manufacturers.length === 1 &&
        this.manufacturers[0].productLineList.length === 1
      ) {
        this.treeViewDirective.treeView.instance.expandAll();
        this.treeViewDirective.selectLast();
      }
      const result = [];
      for (const manufacturer of this.manufacturers) {
        const matchingProductLines = manufacturer.productLineList.filter(
          productLine => {
            return (
              productLine.name
                .toLocaleLowerCase()
                .includes(this.searchValue.toLocaleLowerCase()) ||
              (productLine.tags &&
                productLine.tags
                  .toLocaleLowerCase()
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
        this.treeViewDirective.selectedItemId = result[0].id;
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
      this.treeViewDirective.deselectElement({
        itemElement: document.getElementsByClassName(selectedClassName).item(0)
      });
    }
  }

  /**
   * Pass focus to list items
   */
  passFocus() {
    setTimeout(() => {
      const input = document.getElementById(textBoxId);
      (input.getElementsByClassName(textEditor).item(0) as HTMLElement).focus();
    }, 10);
  }

  /**
   * Checks if search box value matches a value from the list and applies a bold font in that case.
   */
  isPerfectMatch(): boolean {
    for (const manufacturer of this.manufacturers) {
      if (
        manufacturer.productLineList.find(productLine => {
          return (
            productLine.name.toLocaleLowerCase() ===
            this.searchValue.toLocaleLowerCase()
          );
        })
      ) {
        return true;
      }
    }
    return false;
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
}
