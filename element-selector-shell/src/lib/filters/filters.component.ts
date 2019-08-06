// Copyright (c) Trimble Inc. All rights reserved.
import { Component, OnInit, ViewChild } from '@angular/core';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import { UtilsService, dropdownContent } from '@contentselectorworkspacenew/es/util';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import * as fromESShellAction from './../+state/es-shell.actions';
import { disciplines } from '@contentselectorworkspacenew/es/util';
import { TranslateService } from '@ngx-translate/core';
import * as util from '@contentselectorworkspacenew/es/util';
import { DxSelectBoxComponent } from 'devextreme-angular/ui/select-box';
import { Observable } from 'rxjs';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { NOT_FOUND } from 'http-status-codes';
import * as fromESState from '../+state/es-shell.reducer';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'contentselectorworkspacenew-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  @ViewChild('fitting', { static: true }) fittingDropdown: DxSelectBoxComponent;
  @ViewChild('discipline', { static: true })
  disciplineDropdown: DxSelectBoxComponent;

  categories: FilterItem[] = [];
  disciplines = disciplines;
  searchModeOption = 'startsWith';
  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  currentDiscipline: FilterItem;
  currentFitting: FilterItem;
  showDataBeforeSearchOption = false;
  currentFittingEvent: any;
  currentDisciplineEvent: any;
  dropdownContentDiscipline: any;
  dropdownContentFitting: any;
  errorData: HttpErrorResponse;

  searchExprOptionItems: Array<any> = [
    {
      name: "'name'",
      value: 'name'
    },
    {
      name: "[',name', 'Category']",
      value: ['name', 'Category']
    }
  ];

  constructor(
    private filtersStore: Store<fromESShellReducer.FiltersState>,
    private readonly productsStore: Store<fromESState.TreeViewState>,
    private readonly utilsService: UtilsService,
    private readonly translateService: TranslateService,
    private readonly handlerService: ErrorHandlerService
  ) { }

  ngOnInit() {
    this.productsStore
      .pipe(select(fromESState.getError))
      .subscribe(data => {
        this.errorData = data;
        this.handlerService.handleError(data);
      });
    this.categories = this.utilsService.addFittingsCategories();
    this.currentFitting = this.categories[0];
    this.currentDiscipline = this.disciplines[0];
    if (this.categories && this.categories.length > 0) {
      this.categories.forEach(category => {
        this.translateService
          .get(category.name)
          .subscribe((res: string) => (category.name = res));
      });
    }
  }

  ngAfterViewInit() {
    const fittingClearButton: HTMLElement = document.getElementById(
      'fiitingClearButton'
    );
    fittingClearButton.classList.add(util.hideClearButton);
    const disciplineClearButton: HTMLElement = document.getElementById(
      'disciplineClearButton'
    );
    disciplineClearButton.classList.add(util.hideClearButton);
  }

  selectDiscipline(event: any) {
    event.element.classList.add(util.hideClearButton);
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

  selectFitting(event: any) {
    event.element.classList.add(util.hideClearButton);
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

  inputValueChangeforDisciplines(event) {
    this.currentDisciplineEvent = event.element.classList;
    this.dropdownContentDiscipline = document.querySelector(
      util.dropdownContent
    ).classList;
    this.currentDisciplineEvent.remove(util.hideClearButton);
    if (
      this.disciplines.some(a =>
        a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
      ) === false
    ) {
      this.currentDisciplineEvent.add(util.redMarginDropdown);
      this.dropdownContentDiscipline.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    } else {
      this.currentDisciplineEvent.remove(util.redMarginDropdown);
      this.dropdownContentDiscipline.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  inputValueChangeforFittings(event) {
    this.currentFittingEvent = event.element.classList;
    this.dropdownContentFitting = document.querySelector(
      util.dropdownContent
    ).classList;
    this.currentFittingEvent.remove(util.hideClearButton);
    if (
      this.categories.some(a =>
        a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
      ) === false
    ) {
      this.currentFittingEvent.add(util.redMarginDropdown);
      this.dropdownContentFitting.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    } else {
      this.currentFittingEvent.remove(util.redMarginDropdown);
      this.dropdownContentFitting.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  resetSearchTextOnCloseDropdownDiscipline() {
    this.disciplineDropdown.instance.reset();
    this.disciplineDropdown.value = this.currentDiscipline.name;
    this.disciplineDropdown.selectedItem = this.currentDiscipline;
    this.currentDisciplineEvent.add(util.hideClearButton);
    this.currentDisciplineEvent.remove(util.redMarginDropdown);
    this.dropdownContentDiscipline.remove(
      util.redMarginDropdown,
      util.noTopMarginDropdown
    );
  }

  resetSearchTextOnCloseDropdownFitting() {
    this.fittingDropdown.instance.reset();
    this.fittingDropdown.value = this.currentFitting.name;
    this.fittingDropdown.selectedItem = this.currentFitting;
    this.currentFittingEvent.add(util.hideClearButton);
    this.currentFittingEvent.remove(util.redMarginDropdown);
    this.dropdownContentFitting.remove(
      util.redMarginDropdown,
      util.noTopMarginDropdown
    );
  }
}
