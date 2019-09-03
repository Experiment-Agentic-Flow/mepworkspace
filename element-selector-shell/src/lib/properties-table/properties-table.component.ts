/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Component,
  OnInit,
  OnDestroy,
  ViewChildren,
  QueryList
} from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import * as fromESActions from '../+state/es-shell.actions';
import {
  SelectableProperties,
  SelectableItem,
  MeasureUnit,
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

@Component({
  selector: 'app-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit, OnDestroy {
  @ViewChildren(DxListComponent) dxListComponents: QueryList<DxListComponent>;
  showLoadingScreenOnSelectableProperties = false;
  url: string;
  selectableProperties: SelectableProperties = {};
  selectedItems: { [propertyName: string]: SelectableItem } = {};
  selectedItem: { value: SelectableItem; property: string };
  properties: Property[];
  selectablePropertiesSubscription: Subscription;
  loadingScreenSubscription: Subscription;
  noPlsMessage = 'No product line selected';
  noResultsMessage = 'No results';
  dataLists: any[];

  selectedProperties: string[];
  unselectedProperties: string[];
  isDeselection: boolean;
  searchValuesMap: { [property: string]: string } = {};
  noContentWarning: Subscription;
  noDataErrorResponse: HttpErrorResponse = new HttpErrorResponse({
    status: NO_CONTENT
  });
  readonly totalColumnsNumberRef = 3;

  readonly noPropValue = '-';
  readonly emptyString = '';

  private measureUnitRegExMap: Map<MeasureUnit, any> = new Map<
    MeasureUnit,
    any
  >([
    [MeasureUnit.DN, /(?<![wd])DN[0-9]+/im],
    [MeasureUnit.mm, /(?<![wd])[0-9]+MM/im],
    [MeasureUnit.inch, /(?<![wd])[0-9]+''/im],
    [MeasureUnit.m, /(?<![wd])[0-9]+M[^M]*$/im]
  ]);

  constructor(
    private storeSelectableProperties: Store<
      fromESState.SelectablePropertiesState
    >,
    private storeTrimbleId: Store<fromESState.TrimbleIdState>,
    private readonly handlerService: ErrorHandlerService,
    private service: DataAccessMsdsService
  ) {}

  ngOnInit() {
    this.selectablePropertiesSubscription = this.storeSelectableProperties
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.properties = data.selectablePropertiesHeader;
        this.selectableProperties = data.selectablePropertiesContent;
        this.dataLists = data.components;
        this.resetDataAndTrimbleId();
        data.noContent
          ? this.handlerService.noDataError()
          : this.handlerService.noDisplayDataWarning();
      });

    this.loadingScreenSubscription = this.storeSelectableProperties
      .pipe(select(fromESState.getSelectablePropertiesLoadingScreen))
      .subscribe(showState => {
        this.showLoadingScreenOnSelectableProperties = showState;
      });
  }
  resetDataAndTrimbleId() {
    this.storeTrimbleId.dispatch(
      fromESActions.foundTrimbleId({ trimbleId: this.emptyString })
    );

    this.selectedItems = {};
    this.selectedProperties = [];
    this.unselectedProperties = [];
    this.properties.forEach(prop => {
      this.searchValuesMap[prop.propertyName] = '';
    });
  }

  /**
   * Select/Deselect event
   * @param event any
   * @param property Property
   */
  selectDeselectEvent(event: any, property: Property) {
    this.selectDeselectElement(
      event.itemData as SelectableItem,
      property.propertyName
    );
  }

  /**
   * Pass focus to TextBox after selection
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
  noSelectedProductLine(propertyName: string): boolean {
    return (
      !this.selectableProperties[propertyName] ||
      (this.selectableProperties[propertyName] &&
        this.selectableProperties[propertyName].length < 1)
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
    this.searchValuesMap[prop] = event.value;
  }

  /**
   * Event that handles Enter key press on TextBox
   * @param index number
   */
  trySelectOnTextBox(index: number) {
    if (!this.isDeselection) {
      const itemsFromAProp = this.getListComponent(index);

      if (this.hasOneItemLeft(index)) {
        itemsFromAProp.selectedItems = [itemsFromAProp.items[0]];
        this.selectDeselectElement(
          itemsFromAProp.items[0],
          this.properties[index].propertyName
        );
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

    if (
      itemsFromAProp &&
      itemsFromAProp.items &&
      itemsFromAProp.items.length === 1
    ) {
      return true;
    }
    return false;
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
   * On destroy event
   */
  ngOnDestroy() {
    if (this.selectablePropertiesSubscription) {
      this.selectablePropertiesSubscription.unsubscribe();
    }
    if (this.loadingScreenSubscription) {
      this.loadingScreenSubscription.unsubscribe();
    }
    if (this.noContentWarning) {
      this.noContentWarning.unsubscribe();
    }
  }

  /**
   * Select or deselect specified element
   * @param selectedItem SelectableItem
   * @param propertyName string
   */
  private selectDeselectElement(
    selectedItem: SelectableItem,
    propertyName: string
  ) {
    this.selectedItem = {
      value: selectedItem,
      property: propertyName
    };
    this.updateSelection();
    if (this.isDeselection) {
      this.searchValuesMap[propertyName] = this.emptyString;
    }
    this.checkIfAllPropertiesAreSelected();
    this.filterDisplayedLists();
    this.makePreselectionAndSortLists();
  }

  /**
   * Updates selection. If an element is not already selected, it selects it, otherwise it unselects it.
   */
  private updateSelection() {
    if (
      this.selectedItems[this.selectedItem.property] &&
      this.selectedItems[this.selectedItem.property].value ===
        this.selectedItem.value.value
    ) {
      this.isDeselection = true;
      this.selectedItems[this.selectedItem.property].value = undefined;
      this.selectedItems[this.selectedItem.property].sortingValue = undefined;
      this.selectedItems[this.selectedItem.property].displayValue = undefined;
      this.selectedItems[this.selectedItem.property].measureUnit =
        MeasureUnit.none;
    } else {
      this.isDeselection = false;
      this.selectedItems[this.selectedItem.property] = this.selectedItem.value;
    }
  }

  /**
   * Checks if all columns are selected and it emits the corresponding element id to the other components
   */
  private checkIfAllPropertiesAreSelected() {
    let allPropertiesSelected = true;
    this.selectedProperties = [];
    this.unselectedProperties = [];
    for (const selectableProperty of this.properties) {
      if (
        this.selectedItems[selectableProperty.propertyName] !== undefined &&
        this.selectedItems[selectableProperty.propertyName].value !==
          undefined &&
        this.selectedItems[selectableProperty.propertyName].value !==
          this.emptyString
      ) {
        this.keepOnlySelectedOptionInSet(selectableProperty.propertyName);
        this.selectedProperties.push(selectableProperty.propertyName);
      } else {
        allPropertiesSelected = false;
        this.unselectedProperties.push(selectableProperty.propertyName);
      }
    }
    if (allPropertiesSelected) {
      this.storeTrimbleId.dispatch(
        fromESActions.foundTrimbleId({
          trimbleId: this.findTrimbleIdBasedOnProperties()
        })
      );
    } else {
      this.storeTrimbleId.dispatch(
        fromESActions.foundTrimbleId({ trimbleId: this.emptyString })
      );
    }
  }

  /**
   * Keeps only the selected option in set
   * @param selectableProperty string
   */
  private keepOnlySelectedOptionInSet(selectableProperty: string) {
    this.selectableProperties[selectableProperty] = [
      this.selectedItems[selectableProperty]
    ];
  }

  /**
   * Finds trimble id based on selected properties values
   * @returns string (trimble id based on properties)
   */
  private findTrimbleIdBasedOnProperties(): string {
    let validTrimbleId = this.emptyString;
    let validDataListCount = 0;
    for (const dataList of this.dataLists) {
      const catalogArticle =
        dataList[readAttributeSets][readCatalogArticle][readData];

      let validDataList = true;
      for (const selectableProperty of this.properties) {
        if (
          this.selectedItems[selectableProperty.propertyName].value !==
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
   * Filters displayed lists based on selection.
   * If a value in one column is selected, only the values that can be matched with the selected one will be displayed in other columns.
   */
  private filterDisplayedLists() {
    for (const unselectedProperty of this.unselectedProperties) {
      this.selectableProperties[unselectedProperty] = [];
    }
    for (const dataList of this.dataLists) {
      const catalogArticle =
        dataList[readAttributeSets][readCatalogArticle][readData];
      let validDataList = true;
      for (const selectedProperty of this.selectedProperties) {
        if (
          this.service.getJsonProperty(catalogArticle, selectedProperty) !==
          this.selectedItems[selectedProperty].value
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
          const toAddSortingProperty = this.properties.find(
            value => value.propertyName === unselectedProperty
          ).sortingPropertyName;
          const measureUnitToAdd = this.determineMeasureUnit(toAddItem);
          let displayValue = toAddItem.replace(/DN/im, 'DN ');
          displayValue = displayValue.replace(/''/im, ' in');

          let toAddSortingValue: string;
          if (toAddSortingProperty) {
            toAddSortingValue = this.service.getJsonProperty(
              catalogArticle,
              toAddSortingProperty
            );
          }
          if (toAddItem !== this.noPropValue) {
            const toAddTuple: SelectableItem = {
              value: toAddItem,
              sortingValue: toAddSortingValue,
              measureUnit: measureUnitToAdd,
              displayValue
            };
            this.selectableProperties[unselectedProperty].addSelectableItem(
              toAddTuple
            );
          }
        }
      }
    }
  }

  /**
   * Makes preselection and sort lists.
   * If only one item is in list, it will be automatically preselected. - this won't work with deselection
   */
  private makePreselectionAndSortLists() {
    for (const unselectedProperty of this.unselectedProperties) {
      if (this.selectableProperties[unselectedProperty].length < 1) {
        this.selectableProperties[unselectedProperty].push({
          value: '-',
          displayValue: '-',
          measureUnit: MeasureUnit.none
        });
      } else {
        if (this.selectableProperties[unselectedProperty].length === 1) {
          if (this.isDeselection === false) {
            // this is not relevant for soft selection
            const index = this.properties
              .map(prop => prop.propertyName)
              .indexOf(unselectedProperty);

            this.dxListComponents.toArray()[index].selectedItems = [
              this.selectableProperties[unselectedProperty][0]
            ];
            this.selectedItems[unselectedProperty] = this.selectableProperties[
              unselectedProperty
            ][0];
            this.checkIfAllPropertiesAreSelected();
          }
        } else {
          this.selectableProperties[
            unselectedProperty
          ] = this.selectableProperties[
            unselectedProperty
          ].sortSelectableItem();
        }
      }
    }
  }

  /**
   * Determines measure unit
   * @param value string
   * @returns MeasureUnit
   */
  private determineMeasureUnit(value: string): MeasureUnit {
    let measureUnit = MeasureUnit.none;
    for (const key of Array.from(this.measureUnitRegExMap.keys())) {
      if (value.match(this.measureUnitRegExMap.get(key))) {
        measureUnit = key;
      }
    }
    return measureUnit;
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
    this.isDeselection = false;
    this.selectDeselectElement(this.selectedItems[propertyName], propertyName);
    this.searchValuesMap[propertyName] = event.value;
    if (event.event.type === 'keyup') {
      this.passFocus(index);
    }
  }

  /**
   * Handles key up and donwn press for PropertyLists
   * @param event:any
   */
  keyDownEvent(event: any) {
    if (
      event.event.keyCode === this.keyCodes.ArrowUp ||
      event.event.keyCode === this.keyCodes.ArrowDown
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
}
