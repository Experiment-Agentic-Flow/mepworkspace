/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChildren, QueryList } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import * as fromESActions from '../+state/es-shell.actions';
import * as util from '@contentselectorworkspacenew/es/util';

import {
  SelectableProperties,
  SelectableItem,
  SelectedItem,
  readId,
  readAttributeSets,
  readCatalogArticle,
  readData,
  keyCodes
} from '@contentselectorworkspacenew/es/util';
import { Subscription } from 'rxjs';
import {
  Property,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { DxListComponent } from 'devextreme-angular';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { HttpErrorResponse } from '@angular/common/http';
import { NO_CONTENT } from 'http-status-codes';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit {
  @ViewChildren(DxListComponent) dxListComponents: QueryList<DxListComponent>;
  showLoadingScreenOnSelectableProperties = false;
  url: string;
  selectableProperties: SelectableProperties = {};
  selectedItems: SelectedItem[] = [];
  selectedItem: SelectedItem;
  properties: Property[];
  selectablePropertiesSubscription: Subscription;
  loadingScreenSubscription: Subscription;
  noPlsMessage = 'noPlsMessage';
  noResultsMessage = 'noResultsMessage';
  noDataToDisplay = 'noDataToDisplay';
  diameterSign = 'Ø';
  diameter = 'Diameter';
  dataLists: any[];
  dataExist = true;
  selectedProperties: string[];
  unselectedProperties: string[];
  isDeselection: boolean;
  selectedProductLineId: string;
  searchValuesMap: { [property: string]: string } = {};
  noDataErrorResponse: HttpErrorResponse = new HttpErrorResponse({
    status: NO_CONTENT
  });
  trySelectTimeout: any;
  readonly totalColumnsNumberRef = 3;

  readonly noPropValue = '-';
  readonly emptyString = '';

  constructor(
    private storeSelectableProperties: Store<
      fromESState.SelectablePropertiesState
    >,
    private readonly filterStore: Store<fromESState.FiltersState>,
    private storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly handlerService: ErrorHandlerService,
    private service: DataAccessMsdsService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.storeSelectableProperties
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.properties = data.selectablePropertiesHeader;
        this.selectableProperties = data.selectablePropertiesContent;
        this.dataLists = data.components;
        this.resetDataAndTrimbleId();
        data.noContent
          ? this.handlerService.noDataError()
          : this.handlerService.noDisplayDataWarning();
        this.dataExist = !data.noContent;
      });

    this.storeSelectableProperties
      .pipe(select(fromESState.getSelectablePropertiesLoadingScreen))
      .subscribe(showState => {
        this.showLoadingScreenOnSelectableProperties = showState;
      });

    this.filterStore
      .pipe(select(fromESState.getFiltersState))
      .subscribe(filter => {
        this.selectedProductLineId = filter.selectedProductLine;
      });
  }
  resetDataAndTrimbleId() {
    this.storeTrimbleId.dispatch(
      fromESActions.foundTrimbleId({ trimbleId: this.emptyString })
    );

    this.selectedItems = [];
    this.selectedProperties = [];
    this.unselectedProperties = [];
    this.properties.forEach(prop => {
      this.searchValuesMap[prop.propertyName] = '';
    });
  }

  /**
   * Set placeholder for lists
   */
  setPlaceholder(): string {
    return this.showLoadingScreenOnSelectableProperties
      ? this.emptyString
      : !this.selectedProductLineId
      ? this.noPlsMessage
      : this.dataExist
      ? this.noResultsMessage
      : this.noDataToDisplay;
  }

  /**
   * Select/Deselect event
   * @param event any
   * @param property Property
   */
  selectDeselectEvent(event: any, property: Property, propertyIndex: number) {
    if (this.trySelectTimeout) {
      clearTimeout(this.trySelectTimeout);
      this.trySelectTimeout = undefined;
    }
    this.selectDeselectElement(
      event.itemData as SelectableItem,
      property.propertyName,
      propertyIndex
    );
  }

  /**
   * Pass focus to TextBox after selection
   * TODO: try to remove the setTimeout call
   * @param index number
   */
  passFocus(index: number) {
    setTimeout(() => {
      const input = document.getElementById('text-box' + index);
      (input
        .getElementsByClassName('dx-texteditor-input')
        .item(0) as HTMLElement).focus();
    }, 10);
  }

  /**
   * Checks if a ProductLine was selected
   * @param propertyName string
   * @returns boolean
   */
  noPropertiesContent(propertyName: string): boolean {
    return (
      !this.selectableProperties[propertyName] ||
      (this.selectableProperties[propertyName] &&
        this.selectableProperties[propertyName].length === 0)
    );
  }
  /**
   * Event that handles TextBox value change
   * @param event any
   * @param prop string
   */
  onTxtBoxChange(event: any, prop: string) {
    if (
      event.event.keyCode !== keyCodes.BackSpace &&
      event.event.keyCode !== keyCodes.Delete
    ) {
      this.isDeselection = false;
    }
  }

  /**
   * Event that handles Enter key press on TextBox
   * @param index number
   * TODO: try to remove the setTimeout call
   */
  trySelectOnTextBox(propertyName: string, index: number) {
    this.trySelectTimeout = setTimeout(() => {
      if (!this.isDeselection) {
        const itemsFromAProp = this.getListComponent(index);

        if (
          this.hasOneItemLeft(index) &&
          this.searchValuesMap[propertyName] !== this.emptyString
        ) {
          const selectionItems = this.getAvailableItems(itemsFromAProp);
          itemsFromAProp.selectedItems = [selectionItems[0]];
          this.selectDeselectElement(
            selectionItems[0],
            this.properties[index].propertyName,
            index
          );
        }
      }
    }, 100);
  }

  /**
   * Event that handles the visual deselect of an option
   * @param index number
   */
  visualDeselect(index: number) {
    if (this.isDeselection) {
      const itemsFromAProp = this.getListComponent(index);
      if (itemsFromAProp) {
        itemsFromAProp.selectedItems = [];

        // first item is on position 1 in elements list
        const firstFocusedItem = 1;
        const elements = document.getElementsByClassName(util.stateFocused);
        if (elements && elements.item(firstFocusedItem)) {
          elements.item(firstFocusedItem).classList.remove(util.stateFocused);
        }
      }
    }
  }

  /**
   * Determines if there is only one item left in the list specified by the index;
   * @param index number
   * @returns boolean
   */
  private hasOneItemLeft(index: number): boolean {
    const itemsFromAProp = this.getListComponent(index);
    const filteredItems = this.getAvailableItems(itemsFromAProp);

    return filteredItems && filteredItems.length === 1 ? true : false;
  }

  /**
   * Return all elements from the list that are not disabled;
   * @param componentList DxListComponent
   * @returns Array<any>
   */
  private getAvailableItems(componentList: DxListComponent) {
    return componentList && componentList.items
      ? componentList.items.filter(item => {
          return !item.disabled;
        })
      : [];
  }

  /**
   * Returns specified DxListComponent
   * @param index number
   * @returns DxListComponent
   */
  private getListComponent(index: number): DxListComponent {
    return this.dxListComponents && this.dxListComponents.length >= index
      ? this.dxListComponents.toArray()[index]
      : undefined;
  }

  /**
   * Select or deselect specified element
   * @param selectedItem SelectableItem
   * @param propertyName string
   * @param propertyIndex number
   */
  private selectDeselectElement(
    selectedItem: SelectableItem,
    propertyName: string,
    propertyIndex: number
  ) {
    if (
      selectedItem &&
      selectedItem.value &&
      selectedItem.value !== this.noPropValue
    ) {
      this.selectedItem = {
        selectedValue: selectedItem,
        property: propertyName
      };
      this.clearPreviousFilters();
      this.updateSelection(propertyIndex);
      this.filterUnselectedColumns();
      this.filterSelectedColumns();
      this.makeSoftSelection();

      this.searchValuesMap[propertyName] = this.emptyString;
    }
  }

  /**
   * Clears previous filters
   */
  private clearPreviousFilters() {
    for (const property of this.properties) {
      this.selectableProperties[property.propertyName].forEach(
        selectableProperty => {
          selectableProperty.disabled = false;
          selectableProperty.softSelected = false;
        }
      );
    }
  }

  /**
   * Updates selection
   * @param propertyIndex property index
   */
  private updateSelection(propertyIndex: number) {
    let selectedItemsIndex: number = this.selectedItems.findIndex(
      value =>
        value.property === this.selectedItem.property &&
        value.selectedValue.value === this.selectedItem.selectedValue.value
    );

    this.isDeselection = selectedItemsIndex !== -1;
    if (this.isDeselection) {
      this.selectedItems.splice(selectedItemsIndex, 1);
      this.visualDeselect(propertyIndex);
    } else {
      selectedItemsIndex = this.selectedItems.findIndex(
        value => value.property === this.selectedItem.property
      );
      if (selectedItemsIndex === -1) {
        this.selectedItems.push(this.selectedItem);
      } else {
        this.selectedItems[selectedItemsIndex] = this.selectedItem;
      }
    }

    this.selectedProperties = this.selectedItems.map(
      selectedItem => selectedItem.property
    );
    this.unselectedProperties = this.properties
      .map(property => property.propertyName)
      .filter(
        propertyName =>
          !this.selectedProperties.find(
            selectedproperty => selectedproperty === propertyName
          )
      );
  }

  /**
   * Filters displayed lists based on selection.
   * If a value in one column is selected, only the values that can be matched with the selected one will be displayed in other columns.
   */
  private filterUnselectedColumns() {
    if (this.unselectedProperties.length > 0) {
      for (const unselectedProperty of this.unselectedProperties) {
        this.selectableProperties[unselectedProperty].forEach(
          selectableProperty => (selectableProperty.disabled = true)
        );
      }
      for (const dataList of this.dataLists) {
        const catalogArticle =
          dataList[readAttributeSets][readCatalogArticle][readData];
        let validDataList = true;
        for (const selectedProperty of this.selectedProperties) {
          if (
            this.service.getJsonProperty(catalogArticle, selectedProperty) !==
            this.selectedItems.find(
              selectedItem => selectedItem.property === selectedProperty
            ).selectedValue.value
          ) {
            validDataList = false;
          }
        }
        if (validDataList) {
          for (const unselectedProperty of this.unselectedProperties) {
            const toAddItem = this.service.getJsonProperty(
              catalogArticle,
              unselectedProperty
            );
            if (toAddItem !== this.noPropValue) {
              this.selectableProperties[unselectedProperty].find(
                selectableProperty => selectableProperty.value === toAddItem
              ).disabled = false;
            }
          }
        }
      }
    }
  }

  /**
   * Filters displayed lists of already selected column based on selection.
   * If a value in one column is selected, only the values that can be matched with the selected one will be displayed in other columns.
   */
  private filterSelectedColumns() {
    if (this.selectedProperties.length > 1) {
      for (const selectedProperty of this.selectedProperties) {
        this.selectableProperties[selectedProperty].forEach(
          selectableProperty => {
            if (
              !this.selectedItems.find(
                selectedItem =>
                  selectedItem.property === selectedProperty &&
                  selectedItem.selectedValue.value === selectableProperty.value
              )
            ) {
              selectableProperty.disabled = true;
            }
          }
        );

        for (const dataList of this.dataLists) {
          const catalogArticle =
            dataList[readAttributeSets][readCatalogArticle][readData];
          let validDataList = true;
          for (const selProperty of this.selectedProperties.filter(
            property => property !== selectedProperty
          )) {
            if (
              this.service.getJsonProperty(catalogArticle, selProperty) !==
              this.selectedItems.find(
                selectedItem => selectedItem.property === selProperty
              ).selectedValue.value
            ) {
              validDataList = false;
            }
          }
          if (validDataList) {
            const toAddItem = this.service.getJsonProperty(
              catalogArticle,
              selectedProperty
            );
            if (toAddItem !== this.noPropValue) {
              this.selectableProperties[selectedProperty].find(
                selectableProperty => selectableProperty.value === toAddItem
              ).disabled = false;
            }
          }
        }
      }
    }
  }

  /**
   * Makes soft selection
   */
  private makeSoftSelection() {
    let allUnselectedColumnsAreSoftSelected = true;
    const softSelectedItems: SelectedItem[] = [];
    for (const unselectedProperty of this.unselectedProperties) {
      if (
        this.selectableProperties[unselectedProperty].filter(
          selectableProperty => selectableProperty.disabled === false
        ).length === 1 &&
        this.selectableProperties[unselectedProperty][0].value !==
          this.noPropValue
      ) {
        const softSelectedItem = this.selectableProperties[
          unselectedProperty
        ].find(selectableProperty => selectableProperty.disabled === false);
        softSelectedItem.softSelected = true;
        softSelectedItems.push({
          property: unselectedProperty,
          selectedValue: softSelectedItem
        });
      } else {
        allUnselectedColumnsAreSoftSelected = false;
      }
    }

    if (allUnselectedColumnsAreSoftSelected) {
      this.storeTrimbleId.dispatch(
        fromESActions.foundTrimbleId({
          trimbleId: this.findTrimbleIdBasedOnProperties(softSelectedItems)
        })
      );
    } else {
      this.storeTrimbleId.dispatch(
        fromESActions.foundTrimbleId({ trimbleId: this.emptyString })
      );
    }
  }

  /**
   * Finds trimble id based on properties
   * @param softSelectedItems soft selected items
   * @returns trimble id based on properties
   */
  private findTrimbleIdBasedOnProperties(
    softSelectedItems: SelectedItem[]
  ): string {
    let validTrimbleId = this.emptyString;
    let validDataListCount = 0;
    for (const dataList of this.dataLists) {
      const catalogArticle =
        dataList[readAttributeSets][readCatalogArticle][readData];

      let validDataList = true;
      for (const selectableProperty of this.properties) {
        let selecteddItem = this.selectedItems.find(
          selectedItem =>
            selectedItem.property === selectableProperty.propertyName
        );
        if (!selecteddItem) {
          selecteddItem = softSelectedItems.find(
            selectedItem =>
              selectedItem.property === selectableProperty.propertyName
          );
        }
        if (
          selecteddItem &&
          selecteddItem.selectedValue.value !==
            this.service.getJsonProperty(
              catalogArticle,
              selectableProperty.propertyName
            )
        ) {
          validDataList = false;
        }
      }

      if (validDataList) {
        validDataListCount++;
        const foundTrimbleId = this.service.getJsonProperty(dataList, readId);
        validTrimbleId =
          foundTrimbleId !== this.noPropValue
            ? foundTrimbleId
            : this.emptyString;
      }
    }
    return validTrimbleId;
  }

  /**
   * Handle Enter key press
   * @param index number
   */
  onEnterPress(index: number) {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement && this.hasOneItemLeft(index)) {
      this.isDeselection = false;
      activeElement.blur();
    }
  }

  /**
   * Handle clear event for TextBox
   * @param event:any
   * @param propertyName:string
   * @param index:number
   */
  onRemove(event: any, propertyName: string, index: number) {
    if (event.event) {
      this.isDeselection = false;
      this.selectDeselectElement(
        this.selectedItems.find(
          selectedItem => selectedItem.property === propertyName
        ).selectedValue,
        propertyName,
        index
      );
      this.searchValuesMap[propertyName] = event.value;
      if (event.event.type === 'keyup') {
        this.passFocus(index);
      }
    }
  }

  /**
   * Handles key up and donwn press for PropertyLists
   * @param event:any
   */
  keyDownEvent(event: any) {
    if (
      event.event.keyCode === keyCodes.ArrowUp ||
      event.event.keyCode === keyCodes.ArrowDown
    ) {
      event.element.nextElementSibling.focus();
    }
  }

  noResultsDisplayed(index: number): boolean {
    const searchResult = this.getListComponent(index);
    return searchResult &&
      searchResult.items.length === 0 &&
      searchResult.noDataText === this.noResultsMessage
      ? true
      : false;
  }

  /**
   * Should search appear
   * @param propertyName propertyName
   * @returns true if search appear
   */
  shouldSearchAppear(propertyName: string): boolean {
    if (this.selectedItems && this.selectedItems.length > 0) {
      const foundSelectedItem = this.selectedItems.find(
        selectedItem => selectedItem.property === propertyName
      );
      return foundSelectedItem === undefined
        ? true
        : foundSelectedItem.selectedValue === undefined
        ? true
        : foundSelectedItem.selectedValue.displayValue === undefined
        ? true
        : false;
    }
    return true;
  }

  /**
   * Gets selected value
   * @param propertyName propertyName
   * @returns selected value
   */
  getSelectedValue(propertyName: string): string {
    if (this.selectedItems && this.selectedItems.length > 0) {
      const foundSelectedItem = this.selectedItems.find(
        selectedItem => selectedItem.property === propertyName
      );
      return foundSelectedItem === undefined
        ? undefined
        : foundSelectedItem.selectedValue === undefined
        ? undefined
        : foundSelectedItem.selectedValue.displayValue === undefined
        ? undefined
        : foundSelectedItem.selectedValue.displayValue;
    }
    return undefined;
  }

  /**
   * Check if searchbox for property has a perfect match with an available item
   * @param index number
   * @param propertyName string
   * @returns boolean
   */
  isPerfectMatch(propertyName: string, index: number): boolean {
    const itemsFromAProp = this.getListComponent(index);
    const filteredItems = this.getAvailableItems(itemsFromAProp);

    const matchingItems = filteredItems.filter(item => {
      return (
        item.value.toLocaleLowerCase() ===
          this.searchValuesMap[propertyName].toLocaleLowerCase() ||
        item.displayValue.toLocaleLowerCase() ===
          this.searchValuesMap[propertyName].toLocaleLowerCase()
      );
    });

    return matchingItems.length === 1;
  }
}
