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
  ) {}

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

  selectDiscipline(event) {
    this.filtersStore.dispatch(
      fromESShellAction.changeDiscipline({
        newDiscipline: event.selectedItem.id
      })
    );
  }

  selectFitting(event) {
    this.filtersStore.dispatch(
      fromESShellAction.changeFitting({
        newFitting: event.selectedItem.id
      })
    );
  }
}
