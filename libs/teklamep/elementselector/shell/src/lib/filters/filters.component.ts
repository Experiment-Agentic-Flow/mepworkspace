/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store, select } from '@ngrx/store';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import * as util from '@hcworkspace/teklamep/elementselector/util';
import * as fromESShellAction from '../+state/elementselector-shell.actions';
import * as fromESShellReducer from '../+state/elementselector-shell.reducer';
import { FilterItem, Property } from '@hcworkspace/teklamep/shared/content-service';
import { ElementSelectorConfig, OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';
import { sortObjectsArrayByProperties } from '@hcworkspace/teklamep/shared/utils/helpers';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';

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
    private readonly aptrinsicService: AptrinsicService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.filtersStore
      .pipe(select(fromESShellReducer.getAvailableDisciplines))
      .pipe(filter((data) => data.disciplines && !!data.disciplines.length))
      .subscribe((data) => {
        this.disciplines = data.disciplines;
        this.currentDiscipline = this.disciplines[0];
      });

    this.filtersStore.pipe(select(fromESShellReducer.getAvailableShapes)).subscribe((data) => {
      if (data.shapes && !!data.shapes.length && !data.shapes.every((shape) => this.shapes.includes(shape))) {
        this.shapes = data.shapes;
      }
    });

    this.filtersStore.pipe(select(fromESShellReducer.getShape)).subscribe((data) => {
      this.currentShape = data.shape;
    });

    this.filtersStore.pipe(select(fromESShellReducer.getFittings)).subscribe((data) => {
      if (data.fittingsMap && data.fittingsMap.size > 0) {
        this.populateAndTranslateFittingsCategories(data.fittingsMap, data.fitting);
      }
    });

    this.filtersStore.pipe(select(fromESShellReducer.getFiltersDisabledStatus)).subscribe((data) => {
      this.disabledFilters = data.areFiltersDisabled;
    });
  }

  /**
   * Populates and translates categories
   */
  private populateAndTranslateFittingsCategories(fittingsMap: Map<string, Property[]>, fitting: string) {
    if (fittingsMap && fittingsMap.size > 0) {
      const fittingsList = [...fittingsMap.keys()];
      this.translocoService
        .selectTranslate(fittingsList)
        .pipe(take(1))
        .subscribe((translatedValues) => {
          this.categories = translatedValues.map((translatedValue: string, index: number) => ({
            id: fittingsList[index],
            name: translatedValue,
          }));
          this.categories = sortObjectsArrayByProperties(this.categories, nameof<FilterItem>('name'));
          if (this.categories && fitting) {
            this.currentFitting =
              this.categories.find((category) => fitting.includes(category.id)) || this.categories[0];
            this.isFitting =
              (UserConfig.getPortalConfig<ElementSelectorConfig>()?.openMode ?? UserConfig.OpenMode) ===
              OpenMode.ForFittings;
          }
          this.changeDetectorRef.detectChanges();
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
      this.filtersStore.dispatch(
        fromESShellAction.changeDiscipline({
          newDiscipline: event.itemData.id,
        })
      );

      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: util.emptyString,
        })
      );
    }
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

      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: util.emptyString,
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

    if (!this.currentFitting || (this.currentFitting && this.currentFitting.name !== event.itemData.name)) {
      this.currentFitting = event.itemData;
      this.filtersStore.dispatch(
        fromESShellAction.changeFitting({
          newFitting: event.itemData.id,
        })
      );

      this.filtersStore.dispatch(
        fromESShellAction.changeProductLine({
          newSelectedProductLine: util.emptyString,
        })
      );

      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.changeFitting, {
        [AptrinsicConstants.newFitting]: this.currentFitting.name,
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
