/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store, select } from '@ngrx/store';
import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import * as util from '@contentselectorworkspacenew/es/util';
import * as fromESShellAction from './../+state/es-shell.actions';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { TranslocoService } from '@ngneat/transloco';
import { AptrinsicService } from '@contentselectorworkspacenew/es/gainsight';
import { take } from 'rxjs/operators';
import { sortObjectsArrayByProperties } from '@contentselectorworkspacenew/shared/utils/helpers';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  categories = new Array<FilterItem>();

  disciplines: FilterItem[] = [];
  searchModeOption = 'startsWith';
  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  currentDiscipline: FilterItem;
  currentFitting: FilterItem;
  showDataBeforeSearchOption = false;
  currentElement: any;
  dropdownContent: any;
  errorData: HttpErrorResponse;
  isFitting = true;
  inputStartsWith = true;
  constructor(
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>,
    private translocoService: TranslocoService,
    private readonly aptrinsicService: AptrinsicService
  ) {}

  ngOnInit() {
    this.filtersStore
      .pipe(select(fromESShellReducer.getFittings))
      .subscribe(data => {
        if (data.fittingsList && data.fittingsList.length > 0) {
          this.populateAndTranslateCategories(data.fittingsList, data.fitting);
        }
      });

    if (util.disciplines && util.disciplines.length > 0) {
      this.disciplines = util.disciplines;
      this.currentDiscipline = util.disciplines[0];
    }
  }

  /**
   * Populates and translates categories
   */
  private populateAndTranslateCategories(
    fittingsList: string[],
    fitting: string
  ) {
    if (fittingsList && fittingsList.length > 0) {
      this.translocoService
        .selectTranslate(fittingsList)
        .pipe(take(1))
        .subscribe(translatedValues => {
          this.categories = translatedValues.map(
            (translatedValue: string, index: number) => {
              return { id: fittingsList[index], name: translatedValue };
            }
          );
          this.categories = sortObjectsArrayByProperties(
            this.categories,
            nameof<FilterItem>('name')
          );
          if (this.categories && fitting) {
            this.currentFitting =
              this.categories.find(f => {
                return f.id === fitting;
              }) || this.categories[0];

            if (UserConfig.pipesCategory === fitting) {
              this.isFitting = false;
            }
          }
        });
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

      this.aptrinsicService.aptrinsicTrack(
        this.aptrinsicService.ChangeFitting,
        { [this.aptrinsicService.NewFitting]: this.currentFitting.name }
      );
    }
  }

  /**
   * Input value change
   */
  inputValueChange(event: any, items: FilterItem[]) {
    event.component.open();

    this.currentElement = event.element;
    this.dropdownContent = document.querySelector(util.dropdownContent);

    this.inputStartsWith = items.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (this.inputStartsWith) {
      this.removeMarginDropdown();
    } else {
      this.dropdownContent.classList.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Resets search text on closing the dropdown
   */
  resetSearchTextOnCloseDropdown(selectBox: any, selectedItem: FilterItem) {
    const element = selectBox.instance.element();
    if (selectBox.value !== selectedItem.id) {
      selectBox.instance.reset();
      selectBox.value = selectedItem.id;
      selectBox.selectedItem = selectedItem;
    }
    if (!element || this.currentElement === element) {
      this.inputStartsWith = true;
      this.removeMarginDropdown();
    }
  }

  /**
   * Opens list
   */
  openList(event: any) {
    if (event.event.keyCode === util.keyCodes.Tab && !event.component.opened) {
      event.component.field().click();
      this.currentElement = event.element;
      this.dropdownContent = document.querySelector(util.dropdownContent);
      this.removeMarginDropdown();
    }
  }

  /**
   * Tells if the red border should be displayed for inputs
   */
  public displayRedBorder(event: any): boolean {
    // Do not return the check condition directly or errors will be thrown during Angular lifecycle stages
    const shouldDisplay =
      event &&
      event.instance &&
      event.opened &&
      this.currentElement === event.instance.element() &&
      !this.inputStartsWith;
    return shouldDisplay ? shouldDisplay : false;
  }

  /**
   * Remove all margins from dropdown
   */
  private removeMarginDropdown() {
    if (this.currentElement) {
      this.dropdownContent.classList.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }
}
