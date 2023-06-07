/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import * as fromESState from '../+state/elementselector-shell.reducer';
import { Store, select } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import * as fromESActions from '../+state/elementselector-shell.actions';
import * as util from '@hcworkspace/teklamep/elementselector/util';

import { Manufacturer, ProductLine } from '@hcworkspace/teklamep/shared/content-service';
import * as fromESShellAction from './../+state/elementselector-shell.actions';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import {
  eventType,
  focusedTreeNode,
  stateFocused,
  treeViewNodeLeaf,
  keyCodes,
  keyEvent,
  textEditor,
  textBoxId,
  treeViewItem,
  selectedClassName,
} from '@hcworkspace/teklamep/elementselector/util';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import { sortObjectsArrayByProperties } from '@hcworkspace/teklamep/shared/utils/helpers';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { combineLatest } from 'rxjs';
import { ElementSelectorConfig, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss'],
})
export class TreeViewComponent implements OnInit {
  constructor(
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly propsStore: Store<fromESState.SelectablePropertiesState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly filtersStore: Store<fromESState.FiltersState>,
    private readonly selectedItemStore: Store<fromESState.SelectedItemState>,
    private readonly storeEditComponent: Store<fromESState.EditComponentState>,
    private readonly aptrinsicService: AptrinsicService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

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
    name: this.emptyString,
  };
  selectedProductLine = this.emptyProductLine;
  searchValue = this.emptyString;
  selectedRowElement: any;
  isComponentLoading = false;
  private isSelection = false;
  private initialPreselection = false;
  private firstSelectablePropsLoad = false;
  private commonProperies = undefined;
  private editComponent = undefined;

  /**
   * on init
   */
  ngOnInit() {
    this.firstSelectablePropsLoad = true;
    this.storeEditComponent.pipe(select(fromESState.getEditComponentLoadingStatus)).subscribe((result) => {
      this.isComponentLoading = result;
    });

    this.storeEditComponent.pipe(select(fromESState.getInitialPreselectionState)).subscribe((preselectionState) => {
      this.initialPreselection = preselectionState;
    });

    this.storeEditComponent
      .pipe(
        select(fromESState.getCommonProperties),
        filter((commonProperties) => !!commonProperties)
      )
      .subscribe((commonProperties) => {
        this.commonProperies = commonProperties;
        this.editComponent = undefined;
      });

    this.storeEditComponent
      .pipe(
        select(fromESState.getEditComponent),
        filter((commonProperties) => !!commonProperties)
      )
      .subscribe((editComponent) => {
        this.editComponent = editComponent;
        this.commonProperies = undefined;
      });

    this.productsStore.pipe(select(fromESState.getTreeViewManufacturers)).subscribe((result) => {
      // after reading the result from state we must create a deep colone
      // to add the additional needed data
      let data = cloneDeep(result);

      if (data.manufacturers && data.manufacturers.length > 0) {
        this.sortProductLinesAndSetTags(data);
        this.manufacturers = data.manufacturers;

        if (this.initialPreselection) {
          this.preselectProductLine();
        } else {
          this.selectedProductLine = this.emptyProductLine;
        }
      }
      if (data.noContent) {
        // show warning
        this.handlerService.toggleWarning(errorUtil.noDataWarning);
      } else {
        // close warning
        this.handlerService.toggleWarning(errorUtil.noDataWarning, true);
      }
    });

    combineLatest([
      this.propsStore.pipe(select(fromESState.getSelectablePropertiesLoadingScreen)),
      this.productsStore.pipe(select(fromESState.getTreeViewLoadingScreen)),
    ]).subscribe(([selectablePropsLoadingState, treeViewLoadingState]) => {
      if (treeViewLoadingState) {
        this.manufacturers = [];
        this.deselectElement();
      }

      // if is edit mode we should show loading till the selectable propertis are loaded only first time
      this.showLoadingScreenOnTreeView =
        (UserConfig.getPortalConfig<ElementSelectorConfig>()?.isEditMode || UserConfig.IsEditMode) &&
        this.firstSelectablePropsLoad
          ? selectablePropsLoadingState
          : treeViewLoadingState;

      // when selectablePropsLoadingState is true first time we should set firstLaodOfComponents on false
      if (selectablePropsLoadingState && this.firstSelectablePropsLoad) {
        this.firstSelectablePropsLoad = false;
      }
      this.changeDetectorRef.detectChanges();
    });

    this.filtersStore.pipe(select(fromESState.getFiltersState)).subscribe((filter) => {
      if (filter.selectedProductLine) {
        this.selectedProductLine.name = filter.selectedProductLine;
      } else {
        this.selectedProductLine = this.emptyProductLine;
      }
    });
  }

  /**
   * sorts the productlines of every manufacturer and sets the coresponding
   *
   * @param data containing the list of manufacturers with their produclines
   */
  private sortProductLinesAndSetTags(data: any): void {
    data.manufacturers.forEach((manufacturer) => {
      manufacturer.productLineList = sortObjectsArrayByProperties(
        manufacturer.productLineList,
        nameof<ProductLine>('name')
      );
      if (manufacturer.productLineList && manufacturer.productLineList.length > 0) {
        manufacturer.productLineList.forEach((productLine) => {
          productLine.tags = manufacturer.name;
        });
      }
    });
  }

  /**
   * Preselects the productline
   */
  preselectProductLine() {
    if (this.commonProperies && Object.keys(this.commonProperies).length) {
      this.selectProductLine(this.commonProperies.manufacturerName, this.commonProperies.productLine);
    }

    if (this.editComponent) {
      this.selectProductLine(this.editComponent.product.manufacturerName, this.editComponent.product.line);
    }
  }

  selectProductLine(manufacturerName: string, productLine: string) {
    const selectedManufacturer = this.manufacturers.find((manufacturer) => manufacturer.id === manufacturerName);
    if (
      selectedManufacturer &&
      selectedManufacturer.productLineList &&
      selectedManufacturer.productLineList.length > 0
    ) {
      const selectedProductLine = selectedManufacturer.productLineList.find((productline) =>
        productline.id.includes(productLine)
      );
      if (selectedProductLine) {
        this.selectItem({ itemData: selectedProductLine });
      }
    }
  }

  /**
   * Selects item
   *
   * @param event:any
   */
  selectItem(event: any) {
    const itemData = event.itemData;
    if (!itemData.productLineList) {
      this.searchValue = this.emptyString;
      this.selectedProductLine = itemData.id === this.selectedProductLine.id ? this.emptyProductLine : itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: this.selectedProductLine.name,
        })
      );

      if (itemData.id !== undefined) {
        this.selectedItemStore.dispatch(
          fromESShellAction.changeSelectedItemManufacturer({
            manufacturer: this.manufacturers.filter((manufacturer) => manufacturer.id === itemData.manufacturerId)[0]
              .name,
          })
        );
        this.selectedItemStore.dispatch(
          fromESShellAction.changeSelectedItemProductLine({
            productLine: itemData.name,
          })
        );
        if (!this.initialPreselection) {
          this.storeEditComponent.dispatch(
            fromESShellAction.changePropertiesTableInitialPreselectionState({
              preselectionState: false,
            })
          );
        }
      }
    }
  }

  /**
   * Tries to select item on enter or tab press.
   * If only one productline is in the list, it is selected on enter press
   *
   * @param event: any
   */
  tryToSelect(treeView: any, focusOut = false) {
    if (this.searchValue !== this.emptyString || !focusOut) {
      if (
        this.searchValue === this.emptyString &&
        this.manufacturers.length === 1 &&
        this.manufacturers[0].productLineList.length === 1
      ) {
        treeView.instance.expandAll();
        this.selectLast();
      }
      const result = this.findMatchingProductLine();

      // if there is only one item left, select it
      if (result.length === 1) {
        this.selectItem({ itemData: result[0] });
      }
    }
  }

  /**
   * Search for a productLine that matches the searchValue
   */
  private findMatchingProductLine() {
    const result = [];
    for (const manufacturer of this.manufacturers) {
      const matchingProductLines = manufacturer.productLineList.filter(
        (productLine) =>
          productLine.name.toLowerCase().includes(this.searchValue.toLocaleLowerCase()) ||
          (productLine.tags && productLine.tags.toLowerCase().includes(this.searchValue.toLocaleLowerCase()))
      );
      if (matchingProductLines.length > 0) {
        for (const productLine of matchingProductLines) {
          result.push(productLine);
        }
      }
    }
    return result;
  }

  /**
   * On key down handler.
   * Switch focus to list items on arrow up.down press
   *
   * @param event: any
   */
  keyDownEvent(event: any) {
    if (event.event.keyCode === keyCodes.ArrowUp || event.event.keyCode === keyCodes.ArrowDown) {
      event.element.nextElementSibling.focus();
    }
  }

  /**
   * Deselection handler.
   * Remove selection when textbox value changes
   *
   * @param event: any
   */
  onRemove(event: any) {
    if (event.event) {
      this.selectItem({ itemData: { id: undefined } });
      this.searchValue = event.value;
      if (event.event.type === keyEvent.KeyUp) {
        this.passFocus();
      }
      this.deselectElement({
        itemElement: document.getElementsByClassName(selectedClassName).item(0),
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
    return document.getElementsByClassName(treeViewItem).length === 0 && this.searchValue !== this.emptyString;
  }

  /**
   * Checks if there are no product lines available.
   */
  noProductLines(): boolean {
    return (
      this.showLoadingScreenOnTreeView ||
      this.manufacturers.length === 0 ||
      this.manufacturers.find((manufacturer) => manufacturer.productLineList.length > 0) === undefined
    );
  }

  /**
   * On clicking an item, select the item, expand/collapse if it's a manufacturer or select/deselect the item if it's a ProductLine.
   *
   * @param event any
   */
  onItemClick(event: any) {
    this.selectItem(event);

    if (!event.node.expanded) {
      event.component.expandItem(event.node.key);
    } else {
      event.component.collapseItem(event.node.key);
    }

    if (!event.itemData.productLineList) {
      this.manageSelection(event);
    } else if (event.event.type === eventType.DxClick) {
      // first item is on position 1 in elements list
      const firstFocusedItem = 0;
      const elements = document.getElementsByClassName(focusedTreeNode);
      if (elements && elements.length > 0) {
        elements.item(firstFocusedItem).classList.remove(stateFocused);
      }
    }
  }

  /**
   * On expending an item, sends data to gainsight regarding what kind of manufacturer is selected
   *
   * @param event any
   */
  onItemExpanded(event: any) {
    if (event.itemData.name === AptrinsicConstants.genericManufacturer) {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectGenericManufacturer, {});
    } else {
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectManufacturer, {
        [AptrinsicConstants.newManufacturer]: event.itemData.name,
      });
    }
  }

  /**
   * Manages the selection/deselection of the treeView list
   *
   * @param event the event of the selection
   */
  private manageSelection(event: any) {
    const isSelected =
      (!this.selectedRowElement ||
        !this.selectedRowElement.itemData ||
        this.selectedRowElement.itemData.id !== event.itemData.id) &&
      !event.itemElement.className.includes(selectedClassName);

    if (isSelected) {
      if (this.selectedRowElement) {
        this.deselectElement();
      }
      this.selectedRowElement = event;
      this.selectedRowElement.itemElement.classList.add(selectedClassName);
      this.isSelection = true;
    } else {
      this.deselectElement(event);
    }
  }

  /**
   * When list source changes, deselect element.
   */
  onItemsChange() {
    if (this.selectedRowElement) {
      this.deselectElement();
    }
  }

  /**
   * When items are rendered, applies the style for the selected item
   *
   * @param event any
   */
  onItemRendered(event: any) {
    const isSelected =
      (event && this.selectedRowElement && event.itemData.id === this.selectedRowElement.itemData.id) ||
      (this.selectedProductLine.id && this.selectedProductLine.id === event.itemData.id);

    if (isSelected) {
      event.itemElement.classList.add(selectedClassName);
      this.selectedRowElement = event;
    }

    if (this.selectedRowElement) {
      this.isSelection = false;
    }
  }

  /**
   * Deselect item on search value change
   */
  onSearchValueChange() {
    if (!this.isSelection && this.selectedRowElement) {
      this.deselectElement();
    }
  }

  /**
   * When tree view content is ready, we expand the tree view if a productline is preselected
   */
  onContentReady(event: any) {
    if (this.selectedProductLine.id) {
      event.component.expandItem(this.selectedProductLine.manufacturerId);
    }
  }

  /**
   * Deselects element.
   * In case the selection was made by pressing enter or losing focus,
   * we can't asign the event ot the selectedItem, so we use the event param.
   *
   * @param event? any
   */
  deselectElement(event?: any): void {
    if (event && event.itemElement) {
      event.itemElement.classList.remove(selectedClassName);

      if (event.itemElement.parentElement) {
        event.itemElement.parentElement.classList.remove(stateFocused);
      }
    } else if (this.selectedRowElement && this.selectedRowElement.itemElement) {
      this.selectedRowElement.itemElement.classList.remove(selectedClassName);

      if (this.selectedRowElement.itemElement.parentElement) {
        this.selectedRowElement.itemElement.parentElement.classList.remove(stateFocused);
      }
    }
    this.selectedRowElement = undefined;
    this.selectedItemStore.dispatch(fromESActions.foundTrimbleId({ trimbleId: util.emptyString }));
  }

  /**
   * Selectes last element.
   * Should be used only when there is 1 item left in the list
   * and the the selection was made by key press
   */
  selectLast(): void {
    const lastElement = document.getElementsByClassName(treeViewNodeLeaf).item(0).getElementsByClassName(treeViewItem);
    lastElement.item(0).classList.add(selectedClassName);
    this.selectedRowElement = { itemElement: lastElement.item(0) };
  }

  /**
   * Sets the TreeView focus state
   * TreeView canot be focused when there are no items displayed.
   *
   * @param event any
   */
  setTreeViewFocusState(event: any) {
    event.focusStateEnabled = document.getElementsByClassName(treeViewItem).length > 0;
  }
}
