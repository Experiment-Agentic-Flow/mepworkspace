import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { InsertEstimateItemColumn, InsertColumnCategory, KnownCategory } from '../../../models/estimate-model';
import { ViewState } from '../view/ViewState';
import * as $ from "jquery";

@Component({
  selector: 'hcworkspace-insert-column',
  templateUrl: './insert-column.component.html',
  styleUrls: ['./insert-column.component.scss']
})
export class InsertColumnComponent implements OnInit {

  constructor(private _viewState: ViewState) {

  }
  @ViewChild('insertColumnContainer', { static: false }) insertColumnContainer: ElementRef;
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
      if (!column.disabledColumn && column.category !== KnownCategory.visibleColumns().title) {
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

  onColumnCategoryKeyDown(event: KeyboardEvent, type: string, item?: InsertColumnCategory) {
    event.stopPropagation();
    event.preventDefault();

    if (type === 'category') {
      //keyCode and which are deprecated. we should try to use key and code properties.
      if (event.key == 'ArrowLeft') {
        item.isExpanded = false;
        return;
      }
      else if (event.key == 'ArrowRight') {
        item.isExpanded = true;
        return;
      }
    }

    let element = event.target as HTMLElement;
    let elements = $(this.insertColumnContainer.nativeElement).find('.category-focus');

    if (element && elements && elements.length > 0) {
      let index = elements.index(element);

      if (event.key == 'ArrowUp') {
        index--;
        if (index < 0) {
          index = elements.length - 1;
        }

        $(elements[index]).focus();
      }
      else if (event.key == 'ArrowDown') {
        index++;
        if (index >= elements.length) {
          index = 0;
        }

        $(elements[index]).focus();
      }
    }
  }
}
