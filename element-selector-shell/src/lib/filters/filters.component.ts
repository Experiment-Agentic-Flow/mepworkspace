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
  currentFittingEvent: DOMTokenList;
  currentDisciplineEvent: DOMTokenList;
  dropdownContentDiscipline: DOMTokenList;
  dropdownContentFitting: DOMTokenList;
  errorData: HttpErrorResponse;
  noResults = 'noResults';
  disciplineLabel = 'filters.discipline';
  fittings = 'filters.fittings';
  isFitting = true;
  constructor(
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>, private readonly filterService: FiltersService
  ) { }

  ngOnInit() {
    this.filtersStore.dispatch(fromESShellAction.initiliazeFilters());

    this.filtersStore
      .pipe(select(fromESShellReducer.getFittings))
      .subscribe(data => {
        this.filterService.translateCategories(data.fittingsList).subscribe(translatedData => {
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
   * Inputs value changefor disciplines
   */
  inputValueChangeforDisciplines(event: any) {
    this.currentDisciplineEvent = event.element.classList;

    if (
      !this.disciplineDropdown.opened &&
      !this.currentDisciplineEvent.contains(util.stateDisabled)
    ) {
      this.disciplineDropdown.instance.open();
    }

    this.dropdownContentDiscipline = document.querySelector(
      util.dropdownContent
    ).classList;

    const startsWith = this.disciplines.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (startsWith) {
      this.currentDisciplineEvent.remove(util.redMarginDropdown);
      this.dropdownContentDiscipline.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    } else {
      this.currentDisciplineEvent.add(util.redMarginDropdown);
      this.dropdownContentDiscipline.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Inputs value changefor fittings
   */
  inputValueChangeforFittings(event: any) {
    this.currentFittingEvent = event.element.classList;

    if (
      !this.fittingDropdown.opened &&
      !this.currentFittingEvent.contains(util.stateDisabled)
    ) {
      this.fittingDropdown.instance.open();
    }

    this.dropdownContentFitting = document.querySelector(
      util.dropdownContent
    ).classList;

    const startsWith = this.categories.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (startsWith) {
      this.currentFittingEvent.remove(util.redMarginDropdown);
      this.dropdownContentFitting.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    } else {
      this.currentFittingEvent.add(util.redMarginDropdown);
      this.dropdownContentFitting.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Resets search text on close dropdown discipline
   */
  resetSearchTextOnCloseDropdownDiscipline() {
    if (this.disciplineDropdown.value !== this.currentDiscipline.id) {
      this.disciplineDropdown.instance.reset();
      this.disciplineDropdown.value = this.currentDiscipline.id;
      this.disciplineDropdown.selectedItem = this.currentDiscipline;
    }
    if (this.currentDisciplineEvent) {
      this.currentDisciplineEvent.remove(util.redMarginDropdown);
      this.dropdownContentDiscipline.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Resets search text on close dropdown fitting
   */
  resetSearchTextOnCloseDropdownFitting() {
    if (this.fittingDropdown.value !== this.currentFitting.id) {
      this.fittingDropdown.instance.reset();
      this.fittingDropdown.value = this.currentFitting.id;
      this.fittingDropdown.selectedItem = this.currentFitting;
    }
    if (this.currentFittingEvent) {
      this.currentFittingEvent.remove(util.redMarginDropdown);
      this.dropdownContentFitting.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Opens list
   */
  openList(filterComponent: any) {
    const timeout = 100;
    setTimeout(() => {
      if (!filterComponent.opened) {
        filterComponent.instance.open();
      }
    }, timeout);
  }
}
