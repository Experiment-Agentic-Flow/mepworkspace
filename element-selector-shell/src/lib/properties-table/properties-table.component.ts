import { Component, OnInit } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as fromESState from '../+state/es-shell.reducer';
import * as fromESActions from '../+state/es-shell.actions';
import {
  SelectableProperties,
  SelectableItem,
  readId,
  readAttributeSets,
  readCatalogArticle,
  readData
} from '@contentselectorworkspacenew/es/util';
import { Property } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Subscription } from 'rxjs';
import { MeasureUnit } from '@contentselectorworkspacenew/es/util';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { OnDestroy } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-properties-table',
  templateUrl: './properties-table.component.html',
  styleUrls: ['./properties-table.component.scss']
})
export class PropertiesTableComponent implements OnInit, OnDestroy {
  url: string;
  number = 0;

  selectableProperties: SelectableProperties = {};
  selectedItems: { [propertyName: string]: SelectableItem } = {};
  selectedItem: { value: SelectableItem; property: string };
  properties: Property[] = [];
  sub: Subscription;
  noPlsMessage = 'No product line selected';
  noResultsMessage = 'No results';

  alreadyMadePreselection = false;
  selectedProperties: string[];
  unselectedProperties: string[];
  isDeselection: boolean;

  readonly noPropValue = '-';
  readonly emptyString = '';
  dataLists: any[];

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
    private store: Store<fromESState.SelectablePropertiesState>,
    private service: DataAccessMsdsService
  ) {}

  ngOnInit() {
    this.sub = this.store
      .pipe(select(fromESState.getSelectablePropertiesList))
      .subscribe(data => {
        this.properties = data.selectablePropertiesHeader;
        this.selectableProperties = data.selectablePropertiesContent;
        this.dataLists = data.components;
      });
  }

  isNotPlsSelected(propertyName) {
    return (
      !this.selectableProperties[propertyName] ||
      (this.selectableProperties[propertyName] &&
        this.selectableProperties[propertyName].length < 1)
    );
  }

  ngOnDestroy() {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  selectDeselectProperty(event, property: Property) {
    //this.selectedProperties[property.propertyName] = event.itemData;
    //console.log(event.itemData);
    this.selectedItem = {
      value: event.itemData as SelectableItem,
      property: property.propertyName
    };
    this.updateSelection();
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
      this.store.dispatch(
        fromESActions.foundTrimbleId({
          trimbleId: this.findTrimbleIdBasedOnProperties()
        })
      );
    } else {
      this.store.dispatch(
        fromESActions.foundTrimbleId({ trimbleId: this.emptyString })
      );
    }
  }

  /**
   * Keeps only the selected option in set
   * @param selectableProperty
   */
  private keepOnlySelectedOptionInSet(selectableProperty: string) {
    this.selectableProperties[selectableProperty] = [
      this.selectedItems[selectableProperty]
    ];
  }

  /**
   * Finds trimble id based on  selected properties values
   * @returns trimble id based on properties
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

          let toAddSortingValue: any;
          if (toAddSortingProperty) {
            toAddSortingValue = this.service.getJsonProperty(
              catalogArticle,
              unselectedProperty
            );
          }
          if (toAddItem !== this.noPropValue) {
            const toAddTuple: SelectableItem = {
              value: toAddItem,
              sortingValue: toAddSortingValue,
              measureUnit: measureUnitToAdd,
              displayValue: displayValue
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
   * @param value
   * @returns measure unit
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
}
