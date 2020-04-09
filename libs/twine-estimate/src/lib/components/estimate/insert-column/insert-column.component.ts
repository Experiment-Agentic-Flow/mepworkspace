import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { InsertEstimateItemColumn, InsertColumnCategory, KnownCategory } from '../../../models/estimate-model';
import { ViewState } from '../view/ViewState';

@Component({
  selector: 'hcworkspace-insert-column',
  templateUrl: './insert-column.component.html',
  styleUrls: ['./insert-column.component.scss']
})
export class InsertColumnComponent implements OnInit {

  constructor(private _viewState: ViewState) {

  }

  insertColumns: { [key: string]: InsertEstimateItemColumn[] } = {};
  categories: InsertColumnCategory[] = [];
  @Output() close = new EventEmitter();

  ngOnInit() {
  }

  init() {
    this.formCategories(this._viewState.insertColumns);
  }

  private formCategories(columns: InsertEstimateItemColumn[]) {
    this.insertColumns = {};
    columns.forEach(column => {
      column.isChecked = false;
      if (!column.isAdded) {
        this.insertColumns[column.category] = this.insertColumns[column.category] || [];
        this.insertColumns[column.category].push(column);
      }
    })

    let knownCategoryTitles: string[] = [KnownCategory.visibleColumns().title, KnownCategory.wbsType().title];
    let knownCategories: InsertColumnCategory[] = []
    this.categories = [];

    Object.keys(this.insertColumns).forEach(key => {
      let index = knownCategoryTitles.indexOf(key);
      let category = new InsertColumnCategory(key, this.insertColumns[key][0].icon);
      if (index > -1) {
        knownCategories.splice(index, 0, category);
      }
      else {
        this.categories.push(category);
      }
    })

    this.categories.splice(0, 0, ...knownCategories);
  }

  onInsertColumn() {
    this.selectedColumns.forEach(column => { column.isAdded = true; });
    this._viewState.onInsertColumn(...this.selectedColumns);
    this.onClose();
  }

  onClose() {
    this.close.emit();
  }

  get selectedColumns(): InsertEstimateItemColumn[] {
    if (this.insertColumns && Object.keys(this.insertColumns).length > 0) {
      let columns = [];

      Object.keys(this.insertColumns).forEach(key => {
        columns.push(...this.insertColumns[key].filter(column => column.isChecked));
      });
      
      return columns;
    }
    return [];
  }
}
