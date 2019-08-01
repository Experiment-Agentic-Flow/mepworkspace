import { Component, OnInit } from '@angular/core';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store } from '@ngrx/store';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import * as fromESShellReducer from './../+state/es-shell.reducer';
import * as fromESShellAction from './../+state/es-shell.actions';
import { disciplines } from '@contentselectorworkspacenew/es/util';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'contentselectorworkspacenew-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  categories: FilterItem[] = [];
  disciplines = disciplines;
  searchModeOption = 'startsWith';
  searchExprOption = 'name';
  searchTimeoutOption = 0;
  minSearchLengthOption = 0;
  currentDiscipline = '';
  currentFitting = '';
  showDataBeforeSearchOption = false;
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
    private readonly utilsService: UtilsService,
    private readonly translateService: TranslateService
  ) { }

  ngOnInit() {
    this.categories = this.utilsService.addFittingsCategories();
    if (this.categories && this.categories.length > 0) {
      this.categories.forEach(category => {
        this.translateService
          .get(category.name)
          .subscribe((res: string) => (category.name = res));
      });
    }
  }

  ngAfterViewInit() {
    const fittingClearButton: HTMLElement = document.getElementById('fiitingClearButton');
    fittingClearButton.classList.add('hide-clear-button');
    const disciplineClearButton: HTMLElement = document.getElementById('disciplineClearButton');
    disciplineClearButton.classList.add('hide-clear-button');
  }


  selectDiscipline(event: any) {
    event.element.classList.add('hide-clear-button');
    if (this.currentDiscipline !== event.itemData.name) {
      this.currentDiscipline = event.itemData.name;
      this.filtersStore.dispatch(
        fromESShellAction.changeDiscipline({
          newDiscipline: event.itemData.id
        })
      );
    }
  }

  selectFitting(event: any) {
    event.element.classList.add('hide-clear-button');
    if (this.currentFitting !== event.itemData.name) {
      this.currentFitting = event.itemData.name;
      this.filtersStore.dispatch(
        fromESShellAction.changeFitting({
          newFitting: event.itemData.id
        })
      );
    }

  }

  inputValueChangeforDisciplines(event) {
    event.element.classList.remove('hide-clear-button');
    if (this.disciplines.some(a => a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())) === false) {
      event.element.classList.add('red-margins');
      document.querySelector('.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content').classList.add('red-margins', 'no-top-margin');
    } else {
      event.element.classList.remove('red-margins');
      document.querySelector('.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content').classList.remove('red-margins', 'no-top-margin');
    }
  }

  inputValueChangeforFittings(event) {
    event.element.classList.remove('hide-clear-button');
    if (this.categories.some(a => a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())) === false) {
      event.element.classList.add('red-margins');
      document.querySelector('.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content').classList.add('red-margins', 'no-top-margin');
    } else {
      event.element.classList.remove('red-margins');
      document.querySelector('.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content').classList.remove('red-margins', 'no-top-margin');
    }
  }

}
