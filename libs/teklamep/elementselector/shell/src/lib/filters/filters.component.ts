/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store, select } from '@ngrx/store';
import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import * as fromESShellAction from '../+state/elementselector-shell.actions';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';
import { FilterItem } from '@hcworkspace/teklamep/shared/content-service';
import { Discipline, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { TranslocoService } from '@ngneat/transloco';
import { AptrinsicService } from '@hcworkspace/teklamep/elementselector/gainsight';
import { take } from 'rxjs/operators';
import { sortObjectsArrayByProperties } from '@hcworkspace/teklamep/shared/utils/helpers';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import { ductCategories, getShapes, pipeCategories } from '@hcworkspace/teklamep/elementselector/util';

@Component({
  selector: 'hcworkspace-element-selector-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
})
export class FiltersComponent implements OnInit {
  categories = new Array<FilterItem>();

  disciplines: FilterItem[] = [];
  shapes: FilterItem[] = [];
  searchModeOption = 'contains';

  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  currentDiscipline: FilterItem;
  currentShape: FilterItem;
  currentFitting: FilterItem;
  showDataBeforeSearchOption = false;
  currentElement: any;
  dropdownContent: any;
  errorData: HttpErrorResponse;
  isFitting = true;
  inputContains = true;
  disabledFilters = false;
  constructor(
    private readonly filtersStore: Store<fromESShellReducer.FiltersState>,
    private readonly translocoService: TranslocoService,
    private readonly aptrinsicService: AptrinsicService
  ) {}

  ngOnInit() {
    const receivedDiscipline =
      util.disciplines.find((e) => e.id.toLocaleLowerCase() === UserConfig.Discipline) ?? util.disciplines[0];

    this.disciplines = UserConfig.IsDisciplineGiven ? [receivedDiscipline] : util.disciplines;

    this.filtersStore.dispatch(fromESShellAction.changeDiscipline({ newDiscipline: receivedDiscipline.id }));

    this.filtersStore.pipe(select(fromESShellReducer.getFittings)).subscribe((data) => {
      if (data.fittingsList && data.fittingsList.length > 0) {
        this.populateAndTranslateCategories(data.fittingsList, data.fitting);
      }
    });

    this.filtersStore.pipe(select(fromESShellReducer.getFiltersDisabledStatus)).subscribe((data) => {
      this.disabledFilters = data.areFiltersDisabled;
    });

    this.filtersStore.pipe(select(fromESShellReducer.getDiscipline)).subscribe((data) => {
      if (data.discipline) {
        this.currentDiscipline = this.disciplines.find((e) => e.id === data.discipline);
      }
    });

    this.filtersStore.pipe(select(fromESShellReducer.getShape)).subscribe((data) => {
      if (data.shape) {
        this.currentShape = data.shape;
      }
    });
  }

  /**
   * Populates and translates categories
   */
  private populateAndTranslateCategories(fittingsList: string[], fitting: string) {
    if (fittingsList && fittingsList.length > 0) {
      this.translocoService
        .selectTranslate(fittingsList)
        .pipe(take(1))
        .subscribe((translatedValues) => {
          this.categories = translatedValues.map((translatedValue: string, index: number) => {
            return { id: fittingsList[index], name: translatedValue };
          });
          this.categories = sortObjectsArrayByProperties(this.categories, nameof<FilterItem>('name'));
          if (this.categories && fitting) {
            this.currentFitting =
              this.categories.find((f) => {
                return f.id === fitting;
              }) || this.categories[0];

            if (pipeCategories.has(fitting) || ductCategories.has(fitting)) {
              this.isFitting = false;
            }
            this.shapes = [...util.getShapes(this.currentDiscipline?.name, fitting)];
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

    if (!this.currentDiscipline || (this.currentDiscipline && this.currentDiscipline.name !== event.itemData.name)) {
      this.currentDiscipline = event.itemData;
      this.shapes = getShapes(this.currentDiscipline.name, this.currentFitting.name);
      if (this.currentDiscipline.name === Discipline.Piping) {
        this.currentShape = this.shapes[0];
        this.filtersStore.dispatch(
          fromESShellAction.changeShape({
            newShape: this.currentShape,
          })
        );
      }
      this.filtersStore.dispatch(
        fromESShellAction.changeDiscipline({
          newDiscipline: event.itemData.id,
        })
      );
    }
    this.filtersStore.dispatch(
      fromESShellAction.initializeFilters({
        editComponent: null,
        commonProperties: null,
      })
    );
  }

  /**
   * Selects shape
   */
  selectShape(event: any) {
    if (!event.itemData) {
      return;
    }

    if (!this.currentShape || (this.currentShape && this.currentShape.name !== event.itemData.name)) {
      this.currentShape = event.itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeShape({
          newShape: event.itemData,
        })
      );
    }
    this.filtersStore.dispatch(
      fromESShellAction.initializeFilters({
        editComponent: null,
        commonProperties: null
      })
    );
  }

  /**
   * Selects fitting
   * TO_DO RAI duplicate code with selectDiscipline
   */
  selectFitting(event: any) {
    if (!event.itemData) {
      return;
    }

    if (!this.currentFitting || (this.currentFitting && this.currentFitting.name !== event.itemData.name)) {
      this.currentFitting = event.itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeFitting({
          newFitting: event.itemData.id,
        })
      );

      this.aptrinsicService.aptrinsicTrack(AptrinsicService.changeFitting, {
        [AptrinsicService.newFitting]: this.currentFitting.name,
      });
    }
  }

  /**
   * Input value change
   */
  inputValueChange(event: any, items: FilterItem[]) {
    event.component.open();

    this.currentElement = event.element;
    this.dropdownContent = document.querySelector(util.dropdownContent);

    this.inputContains = items.some((a) => a.name.toUpperCase().includes(event.event.target.value.toUpperCase()));

    if (this.inputContains) {
      this.removeMarginDropdown();
    } else {
      this.dropdownContent.classList.add(util.redMarginDropdown, util.noTopMarginDropdown);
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
      this.inputContains = true;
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
      !this.inputContains;
    return shouldDisplay ? shouldDisplay : false;
  }

  /**
   * Remove all margins from dropdown
   */
  private removeMarginDropdown() {
    if (this.currentElement) {
      this.dropdownContent.classList.remove(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }
}
