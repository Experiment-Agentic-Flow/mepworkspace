/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChildren, QueryList, AfterViewInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { DxListComponent } from 'devextreme-angular/ui/list';
import { TranslocoService } from '@ngneat/transloco';
import * as _ from 'lodash';

import * as fromESState from '../+state/elementselector-shell.reducer';
import * as fromESActions from '../+state/elementselector-shell.actions';
import * as util from '@hcworkspace/teklamep/elementselector/util';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import {
  Property,
  DataAccessMsdsService,
  id,
  attributeSetsCatalogData,
} from '@hcworkspace/teklamep/shared/data-access-msds';

import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService, EType, IContentService } from '@hcworkspace/teklamep/shared/content-service';

@Component({
  selector: 'hcworkspace-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss'],
})
export class PropertiesTableComponent implements OnInit, AfterViewInit {
  @ViewChildren(DxListComponent) dxListComponents: QueryList<DxListComponent>;

  get DxListComponents() {
    return this.dxListComponents;
  }
  private service: IContentService;

  showLoadingScreenOnSelectableProperties = false;
  url: string;
  selectableProperties: util.SelectableProperties = {};
  selectedItems: util.SelectedItem[] = [];
  selectedItem: util.SelectedItem;
  properties: Property[];
  selectablePropertiesSubscription: Subscription;
  loadingScreenSubscription: Subscription;
  dataLists: any[];
  dataExist = true;
  selectedProperties: string[];
  unselectedProperties: string[];
  isDeselection: boolean;
  selectedProductLineId: string;
  searchValuesMap: { [property: string]: string } = {};
  trySelectTimeout: any;

  // edit mode
  private initialPreselection = false;
  private countPreselect = 0;
  private editcomponentId: any;
  private editElement: any;

  readonly totalColumnsNumberRef = 3;
  readonly diameterSign = 'Ø';
  readonly diameter = 'Diameter';

  constructor(
    private readonly storeSelectableProperties: Store<fromESState.SelectablePropertiesState>,
    private readonly filterStore: Store<fromESState.FiltersState>,
    private readonly storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly editComponentStore: Store<fromESState.EditComponentState>,
    private readonly selectedItemStore: Store<fromESState.SelectedItemState>,
    private readonly handlerService: ErrorHandlerService,
    private readonly msdsService: DataAccessMsdsService,
    private readonly contentService: ContentService,
    private readonly utilService: util.UtilsService,
    private readonly translate: TranslocoService
  ) {}

  ngOnInit() {
    this.service = UserConfig.UseTopazV3 ? this.contentService : this.msdsService;
    this.storeSelectableProperties.pipe(select(fromESState.getSelectablePropertiesList)).subscribe((result) => {
      if (!result) {
        return;
      }
      const data = _.cloneDeep(result);

      this.properties = data.selectablePropertiesHeader;
      this.selectableProperties = data.selectablePropertiesContent;
      this.dataLists = data.components;
      this.resetDataAndTrimbleId();
      if (this.selectedProductLineId) {
        data.noContent
          ? // show warning
            this.handlerService.toggleWarning(errorUtil.noDataWarning)
          : // close warning
            this.handlerService.toggleWarning(errorUtil.noDataWarning, true);
      }
      this.dataExist = !data.noContent;
      if (Object.keys(this.selectableProperties).length > 0) {
        this.storeTrimbleId.dispatch(fromESActions.foundTrimbleId({ trimbleId: util.emptyString }));
      }
    });

    this.storeSelectableProperties
      .pipe(select(fromESState.getSelectablePropertiesLoadingScreen))
      .subscribe((showState) => {
        this.showLoadingScreenOnSelectableProperties = showState;
      });

    this.filterStore.pipe(select(fromESState.getFiltersState)).subscribe((filter) => {
      this.selectedProductLineId = filter.selectedProductLine;
    });
  }

  /**
   * after content init read edit element from store
   */
  ngAfterViewInit(): void {
    this.editComponentStore.pipe(select(fromESState.getEditComponent)).subscribe((editComponent) => {
      if (!editComponent) {
        this.initialPreselection = false;
        return;
      }
      this.initialPreselection = true;
      this.editElement = editComponent;
      this.editcomponentId = editComponent.id;
    });
  }

  /**
   * Preselects element in Edit mode
   * @param event event
   * @param property selectableProperty
   * @param propertyIndex index of selectableProperty
   */
  preselectElement(event: any, property: Property, propertyIndex: number) {
    if (!this.initialPreselection) {
      return;
    }

    const renderedItems: Array<util.SelectableItem> = event.component.option('items');
    const dataSource: Array<util.SelectableItem> = event.component.option('dataSource');

    // in the datasource or the renderedItems are not available yet return
    if (!dataSource || !renderedItems || dataSource.length < 1 || renderedItems.length < 1) {
      return;
    }

    // if the rendered items lenght doesn't match the datasource length
    // it means that not all the elements in the list are rendred yet
    if (renderedItems.length !== dataSource.length) {
      event.component.scrollTo(dataSource.length);
      return;
    }

    const selectableProps: util.SelectableProperties = {};
    selectableProps[property.propertyName] = new Array<util.SelectableItem>();
    selectableProps[property.propertyName].addSelectableItem(
      this.utilService.populatePropertySet(property, this.editElement)
    );

    if (!selectableProps[property.propertyName]) {
      return;
    }

    const elementToPreselect = selectableProps[property.propertyName][0];
    this.selectDeselectElement(elementToPreselect, property.propertyName, propertyIndex);

    const propertyListIndex = renderedItems.findIndex((item) => item.value === elementToPreselect.value);

    // if the item is not rendered yet return
    if (propertyListIndex === -1) {
      return;
    }

    // select element
    event.component.selectItem(propertyListIndex);

    // scroll to element if the list is longer
    event.component.scrollToItem(propertyListIndex);

    // increase this count to know when all the lists finish the preselection done
    this.countPreselect++;

    // set preselection boolean to false
    // if all the selectable properties lists finished preselection
    if (this.countPreselect === Object.keys(this.selectableProperties).length) {
      this.initialPreselection = false;
    }
  }

  /**
   * Resets data and trimble id
   */
  resetDataAndTrimbleId() {
    this.selectedItems = [];
    this.selectedProperties = [];
    this.unselectedProperties = [];
    if (this.properties && this.properties.length > 0) {
      this.properties.forEach((prop) => {
        this.searchValuesMap[prop.propertyName] = '';
      });
    }
  }

  /**
   * Set placeholder for lists
   */
  setPlaceholder(): string {
    let message = this.showLoadingScreenOnSelectableProperties
      ? util.emptyString
      : !this.selectedProductLineId
      ? util.noProductLinesMessage
      : this.dataExist
      ? util.noResults
      : util.noDataToDisplay;

    if (message === util.emptyString) {
      return message;
    }
    this.translate.selectTranslateObject(message).subscribe((translatedMessage) => {
      message = translatedMessage;
    });

    return message;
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
    this.selectDeselectElement(event.itemData as util.SelectableItem, property.propertyName, propertyIndex);
  }

  /**
   * Pass focus to TextBox after selection
   * TODO: try to remove the setTimeout call
   * @param index number
   */
  passFocus(index: number) {
    const timeout = 10;
    setTimeout(() => {
      const input = document.getElementById(`text-box${index}`);
      (input.getElementsByClassName('dx-texteditor-input').item(0) as HTMLElement).focus();
    }, timeout);
  }

  /**
   * Checks if a ProductLine was selected
   * @param propertyName string
   * @returns boolean
   */
  noPropertiesContent(propertyName: string): boolean {
    return (
      !this.selectableProperties[propertyName] ||
      (this.selectableProperties[propertyName] && this.selectableProperties[propertyName].length === 0)
    );
  }
  /**
   * Event that handles TextBox value change
   * @param event any
   * @param prop string
   */
  onTxtBoxChange(event: any) {
    if (event.event.keyCode !== util.keyCodes.BackSpace && event.event.keyCode !== util.keyCodes.Delete) {
      this.isDeselection = false;
    }
  }

  /**
   * Event that handles Enter key press on TextBox
   * @param index number
   * TODO: try to remove the setTimeout call
   */
  trySelectOnTextBox(propertyName: string, index: number) {
    const timeout = 100;
    this.trySelectTimeout = setTimeout(() => {
      if (!this.isDeselection) {
        const itemsFromAProp = this.getListComponent(index);

        if (this.hasOneItemLeft(index) && this.searchValuesMap[propertyName] !== util.emptyString) {
          const selectionItems = this.getAvailableItems(itemsFromAProp);
          itemsFromAProp.selectedItems = [selectionItems[0]];
          this.selectDeselectElement(selectionItems[0], this.properties[index].propertyName, index);
        }
      }
    }, timeout);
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

        const firstFocusedItem = 0;
        const selectebaleList = document.getElementById(`${util.listId}${index}`);
        if (selectebaleList) {
          const elements = selectebaleList.getElementsByClassName(util.focusedListItem);
          if (elements && elements.item(firstFocusedItem)) {
            elements.item(firstFocusedItem).classList.remove(util.stateFocused);
          }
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

    return filteredItems && filteredItems.length === 1;
  }

  /**
   * Return all elements from the list that are not disabled;
   * @param componentList DxListComponent
   * @returns Array<any>
   */
  private getAvailableItems(componentList: DxListComponent) {
    return componentList && componentList.items
      ? componentList.items.filter((item) => {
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
    return this.DxListComponents && this.DxListComponents.length >= index
      ? this.DxListComponents.toArray()[index]
      : undefined;
  }

  /**
   * Select or deselect specified element
   * @param selectedItem SelectableItem
   * @param propertyName string
   * @param propertyIndex number
   */
  private selectDeselectElement(item: util.SelectableItem, propertyName: string, propertyIndex: number) {
    if (item && item.value && item.value !== util.noPropValue) {
      this.selectedItem = {
        selectedValue: _.cloneDeep(item),
        property: propertyName,
      };
      this.selectedItemStore.dispatch(
        fromESActions.changeSelectedItemProperties({
          item: this.selectedItem,
        })
      );
      this.clearPreviousFilters();
      this.updateSelection(propertyIndex);
      this.filterUnselectedColumns();
      this.filterSelectedColumns();
      this.makeSoftSelection();
      this.searchValuesMap[propertyName] = util.emptyString;
    }
  }

  /**
   * Clears previous filters
   */
  private clearPreviousFilters() {
    for (const property of this.properties) {
      if (
        this.selectableProperties[property.propertyName] &&
        this.selectableProperties[property.propertyName].length > 0
      ) {
        this.selectableProperties[property.propertyName].forEach((selectableProperty) => {
          selectableProperty.disabled = false;
          selectableProperty.softSelected = false;
        });
      }
    }
  }

  /**
   * Updates selection
   * @param propertyIndex property index
   */
  private updateSelection(propertyIndex: number) {
    let selectedItemsIndex: number = this.selectedItems.findIndex(
      (value) =>
        value.property === this.selectedItem.property &&
        value.selectedValue.value === this.selectedItem.selectedValue.value
    );

    this.isDeselection = selectedItemsIndex !== -1;
    if (this.isDeselection) {
      this.selectedItems.splice(selectedItemsIndex, 1);
      this.visualDeselect(propertyIndex);
    } else {
      selectedItemsIndex = this.selectedItems.findIndex((value) => value.property === this.selectedItem.property);
      if (selectedItemsIndex === -1) {
        this.selectedItems.push(this.selectedItem);
      } else {
        this.selectedItems[selectedItemsIndex] = this.selectedItem;
      }
    }

    this.selectedProperties = this.selectedItems.map((selectedItem) => selectedItem.property);
    this.unselectedProperties = this.properties
      .map((property) => property.propertyName)
      .filter((propertyName) => !this.selectedProperties.find((selectedproperty) => selectedproperty === propertyName));
  }

  /**
   * Filters displayed lists based on selection.
   * If a value in one column is selected, only the values that can be matched with the selected one will be displayed in other columns.
   */
  private filterUnselectedColumns() {
    if (this.unselectedProperties.length === 0) {
      return;
    }
    for (const unselectedProperty of this.unselectedProperties) {
      this.selectableProperties[unselectedProperty].forEach(
        (selectableProperty) => (selectableProperty.disabled = true)
      );
    }
    for (const dataList of this.dataLists) {
      const catalogArticleData = UserConfig.UseTopazV3
        ? `contributors[${dataList.contributors.findIndex(
            (item) => item.provider === 'stabi'
          )}].data.templateAttributes`
        : attributeSetsCatalogData;
      const typeCatalogArticleData = 'product';
      const catalogArticle = this.service.getJsonProperty(dataList, catalogArticleData, EType.String);
      const typeCatalogArticle = this.service.getJsonProperty(dataList, typeCatalogArticleData, EType.String);

      const validDataList = this.validateDataListForUnselectedColumns(catalogArticle, typeCatalogArticle);
      if (validDataList) {
        for (const unselectedProperty of this.unselectedProperties) {
          this.enableSelectedProperty(catalogArticle, typeCatalogArticle, unselectedProperty);
        }
      }
    }
  }

  /**
   * Checks if the dataList is valid for filtering the unselected columns
   * @param catalogArticle a catalog article containing the properties
   * @returns boolean
   */
  private validateDataListForUnselectedColumns(catalogArticle: any, typeCatalogArticle: any) {
    for (const selectedProperty of this.selectedProperties) {
      let jsonProperty: any;
      if (selectedProperty === 'type' && UserConfig.UseTopazV3) {
        jsonProperty = this.service.getJsonProperty(typeCatalogArticle, 'name', EType.String); // will be removed with topaz v3 architectural changes
      } else {
        jsonProperty = this.service.getJsonProperty(catalogArticle, selectedProperty, EType.String);
      }

      if (
        jsonProperty !==
        this.selectedItems.find((selectedItem) => selectedItem.property === selectedProperty).selectedValue.value
      ) {
        return false;
      }
    }
    return true;
  }

  /**
   * Filters displayed lists of already selected column based on selection.
   * If a value in one column is selected, only the values that can be matched with the selected one will be displayed in other columns.
   */
  private filterSelectedColumns() {
    if (this.selectedProperties.length > 1) {
      for (const selectedProperty of this.selectedProperties) {
        this.disableSelectedProperties(selectedProperty);
        for (const dataList of this.dataLists) {
          const catalogArticleData = UserConfig.UseTopazV3
            ? `contributors[${dataList.contributors.findIndex(
                (item) => item.provider === 'stabi'
              )}].data.templateAttributes`
            : attributeSetsCatalogData;
          const typeCatalogArticleData = 'product';
          const catalogArticle = this.service.getJsonProperty(dataList, catalogArticleData, EType.String);
          const typeCatalogArticle = this.service.getJsonProperty(dataList, typeCatalogArticleData, EType.String);

          const validDataList = this.validateDataListForSelectedColumns(
            catalogArticle,
            typeCatalogArticle,
            selectedProperty
          );
          if (validDataList) {
            this.enableSelectedProperty(catalogArticle, typeCatalogArticle, selectedProperty);
          }
        }
      }
    }
  }

  /**
   * disabled the selectable properties that match the given argument
   * @param selectedProperty the selected property that should be disabled
   */
  private disableSelectedProperties(selectedProperty: string) {
    this.selectableProperties[selectedProperty].forEach((selectableProperty) => {
      if (
        !this.selectedItems.find(
          (selectedItem) =>
            selectedItem.property === selectedProperty && selectedItem.selectedValue.value === selectableProperty.value
        )
      ) {
        selectableProperty.disabled = true;
      }
    });
  }

  /**
   * Enables the given selectable property
   * @param catalogArticle a catalog article containing the properties
   * @param property the proberty that should be enabled
   */
  private enableSelectedProperty(catalogArticle: any, typeCatalogArticle: any, property: string) {
    let toAddItem: any;
    if (property === 'type' && UserConfig.UseTopazV3) {
      toAddItem = this.service.getJsonProperty(typeCatalogArticle, 'name', EType.String);
    } else {
      toAddItem = this.service.getJsonProperty(catalogArticle, property, EType.String);
    }

    if (toAddItem !== util.noPropValue) {
      this.selectableProperties[property].find(
        (selectableProperty) => selectableProperty.value === toAddItem
      ).disabled = false;
    }
  }

  /**
   * Checks if the dataList is valid for filtering the selected columns
   * @param catalogArticle a catalog article containing the properties
   * @param selectedProperty the selected property after which we should validate the catalog
   * @returns boolean
   */
  private validateDataListForSelectedColumns(
    catalogArticle: any,
    typeCatalogArticle: any,
    selectedProperty: string
  ): boolean {
    for (const selProperty of this.selectedProperties.filter((property) => property !== selectedProperty)) {
      let jsonProperty: any;
      if (selProperty === 'type' && UserConfig.UseTopazV3) {
        jsonProperty = this.service.getJsonProperty(typeCatalogArticle, 'name', EType.String);
      } else {
        jsonProperty = this.service.getJsonProperty(catalogArticle, selProperty, EType.String);
      }

      if (
        jsonProperty !==
        this.selectedItems.find((selectedItem) => selectedItem.property === selProperty).selectedValue.value
      ) {
        return false;
      }
    }
    return true;
  }

  /**
   * Makes soft selection
   */
  private makeSoftSelection() {
    let allUnselectedColumnsAreSoftSelected = true;
    const softSelectedItems: util.SelectedItem[] = [];
    for (const unselectedProperty of this.unselectedProperties) {
      if (
        this.selectableProperties[unselectedProperty].filter(
          (selectableProperty) => selectableProperty.disabled === false
        ).length === 1 &&
        this.selectableProperties[unselectedProperty][0].value !== util.noPropValue
      ) {
        const softSelectedItem = this.selectableProperties[unselectedProperty].find(
          (selectableProperty) => selectableProperty.disabled === false
        );
        softSelectedItem.softSelected = true;
        const item: util.SelectedItem = {
          property: unselectedProperty,
          selectedValue: _.cloneDeep(softSelectedItem),
        };
        this.selectedItemStore.dispatch(fromESActions.changeSelectedItemProperties({ item }));
        softSelectedItems.push(item);
      } else {
        allUnselectedColumnsAreSoftSelected = false;
      }
    }

    if (allUnselectedColumnsAreSoftSelected) {
      this.storeTrimbleId.dispatch(
        fromESActions.foundTrimbleId({
          trimbleId: this.findTrimbleIdBasedOnProperties(softSelectedItems),
        })
      );
    } else {
      this.storeTrimbleId.dispatch(fromESActions.foundTrimbleId({ trimbleId: util.emptyString }));
    }
  }

  /**
   * Finds trimble id based on properties
   * @param softSelectedItems soft selected items
   * @returns trimble id based on properties
   */
  private findTrimbleIdBasedOnProperties(softSelectedItems: util.SelectedItem[]): string {
    let validTrimbleId = util.emptyString;
    for (const dataList of this.dataLists) {
      const catalogArticleData = UserConfig.UseTopazV3
        ? `contributors[${dataList.contributors.findIndex(
            (item) => item.provider === 'stabi'
          )}].data.templateAttributes`
        : attributeSetsCatalogData;
      const typeCatalogArticleData = 'product';
      const catalogArticle = this.service.getJsonProperty(dataList, catalogArticleData, EType.String);
      const typeCatalogArticle = this.service.getJsonProperty(dataList, typeCatalogArticleData, EType.String);

      const validDataList = this.validateDataListForTrimbleId(
        catalogArticle,
        typeCatalogArticle,
        softSelectedItems
      );
      const productId = UserConfig.UseTopazV3 ? 'componentId' : id;
      if (validDataList) {
        const foundTrimbleId = this.service.getJsonProperty(dataList, productId, EType.String);
        validTrimbleId = foundTrimbleId !== util.noPropValue ? foundTrimbleId : util.emptyString;
      }
    }
    return this.editcomponentId && this.editcomponentId === validTrimbleId ? util.emptyString : validTrimbleId;
  }

  /**
   * Check if the dataList is valid for finding the trimble id based on properties
   * @param catalogArticle a catalog article containing the properties
   * @param softSelectedItems a list of soft selected items
   * @return boolean
   */
  private validateDataListForTrimbleId(
    catalogArticle: any,
    typeCatalogArticle: any,
    softSelectedItems: util.SelectedItem[]
  ): boolean {
    for (const selectableProperty of this.properties) {
      let selectedItem = this.selectedItems.find(
        (selectedItem) => selectedItem.property === selectableProperty.propertyName
      );
      if (!selectedItem) {
        selectedItem = softSelectedItems.find(
          (selectedItem) => selectedItem.property === selectableProperty.propertyName
        );
      }

      let jsonProperty: any;
      if (selectedItem.property === 'type' && UserConfig.UseTopazV3) {
        jsonProperty = this.service.getJsonProperty(typeCatalogArticle, 'name', EType.String);
      } else {
        jsonProperty = this.service.getJsonProperty(catalogArticle, selectableProperty.propertyName, EType.String);
      }
      
      if (selectedItem && selectedItem.selectedValue.value !== jsonProperty) {
        return false;
      }
    }
    return true;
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
        this.selectedItems.find((selectedItem) => selectedItem.property === propertyName).selectedValue,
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
    if (event.event.keyCode === util.keyCodes.ArrowUp || event.event.keyCode === util.keyCodes.ArrowDown) {
      event.element.nextElementSibling.focus();
    }
  }

  /**
   * no results displayed
   */
  noResultsDisplayed(index: number): boolean {
    const searchResult = this.getListComponent(index);
    let noResultsMessage: string;
    this.translate.selectTranslateObject(util.noResults).subscribe((translatedText) => {
      noResultsMessage = translatedText;
    });

    return !!(searchResult && searchResult.items.length === 0 && searchResult.noDataText === noResultsMessage);
  }

  /**
   * Should search appear
   * @param propertyName propertyName
   * @returns true if search appear
   */
  shouldSearchAppear(propertyName: string): boolean {
    if (this.selectedItems && this.selectedItems.length > 0) {
      const foundSelectedItem = this.selectedItems.find((selectedItem) => selectedItem.property === propertyName);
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
      const foundSelectedItem = this.selectedItems.find((selectedItem) => selectedItem.property === propertyName);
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
}
