/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store, select } from '@ngrx/store';
import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { DxSelectBoxComponent } from 'devextreme-angular/ui/select-box';

import * as util from '@contentselectorworkspacenew/es/util';
import * as fromESShellAction from './../+state/es-shell.actions';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { FiltersService } from './filters.service';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  @ViewChild('fitting', { static: false })
  fittingDropdown: DxSelectBoxComponent;
  @ViewChild('discipline', { static: false })
  disciplineDropdown: DxSelectBoxComponent;

  categories = new Array<FilterItem>();

  disciplines: FilterItem[] = [];
  searchModeOption = 'startsWith';
  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  currentDiscipline: FilterItem;
  currentFitting: FilterItem;
  showDataBeforeSearchOption = false;
  currentEvent: DOMTokenList;
  dropdownContent: DOMTokenList;
  errorData: HttpErrorResponse;
  noResults = 'noResults';
  disciplineLabel = 'filters.discipline';
  fittings = 'filters.fittings';
  isFitting = true;
  constructor(
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>,
    private readonly filterService: FiltersService
  ) {}

  ngOnInit() {
    this.filtersStore.dispatch(fromESShellAction.initializeFilters());

    this.filtersStore
      .pipe(select(fromESShellReducer.getFittings))
      .subscribe(data => {
        this.filterService
          .translateCategories(data.fittingsList)
          .subscribe(translatedData => {
            this.categories = translatedData;

            if (this.categories && data.fitting) {
              this.currentFitting =
                this.categories.find(f => f.id === data.fitting) ||
                this.categories[0];

              if (UserConfig.pipesCategory === data.fitting) {
                this.isFitting = false;
              }
            }
          });
      });

    if (util.disciplines && util.disciplines.length > 0) {
      this.disciplines = util.disciplines;
      this.currentDiscipline = util.disciplines[0];
    }
  }

  /**
   * Selects discipline
   */
  selectDiscipline(event: any) {
    if (!event.itemData) {
      return;
    }

    if (
      !this.currentDiscipline ||
      (this.currentDiscipline &&
        this.currentDiscipline.name !== event.itemData.name)
    ) {
      this.currentDiscipline = event.itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeDiscipline({
          newDiscipline: event.itemData.id
        })
      );
    }
  }

  /**
   * Selects fitting
   * TO_DO RAI duplicate code with selectDiscipline
   */
  selectFitting(event: any) {
    if (!event.itemData) {
      return;
    }

    if (
      !this.currentFitting ||
      (this.currentFitting && this.currentFitting.name !== event.itemData.name)
    ) {
      this.currentFitting = event.itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeFitting({
          newFitting: event.itemData.id
        })
      );
    }
  }

  /**
   * Input value change
   */
  inputValueChange(event: any, items: FilterItem[]) {
    this.currentEvent = event.element.classList;

    this.dropdownContent = document.querySelector(
      util.dropdownContent
    ).classList;

    const startsWith = items.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (startsWith) {
      this.currentEvent.remove(util.redMarginDropdown);
      this.dropdownContent.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    } else {
      this.currentEvent.add(util.redMarginDropdown);
      this.dropdownContent.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Resets search text on closing the dropdown
   */
  resetSearchTextOnCloseDropdown(
    selectBox: DxSelectBoxComponent,
    selectedItem: FilterItem
  ) {
    const element = selectBox.instance.element().classList;
    if (selectBox.value !== selectedItem.id) {
      selectBox.instance.reset();
      selectBox.value = selectedItem.id;
      selectBox.selectedItem = selectedItem;
    }
    if (element) {
      this.dropdownContent.remove(util.redMarginDropdown);
      element.remove(util.redMarginDropdown, util.noTopMarginDropdown);
    }
    if (selectBox.opened) {
      selectBox.instance.close();
    }
  }

  /**
   * Opens list
   */
  openList(event: any) {
    if (event.event.keyCode === util.keyCodes.Tab) {
      if (!event.component.opened) {
        event.component.field().click();
      }
    }
  }
}
