import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { Position } from 'devextreme/common';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-results-grid-column-filter',
  templateUrl: './result-grid-column-filter.component.html',
  styleUrl: './result-grid-column-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ResultsGridColumnFilterComponent implements OnChanges {
  @Input() visible: boolean = false;
  @Input() position: Position;
  @Input() filterCategory: ResultFilterCategory;
  @Input() selectedFilterCategories: Array<ResultFilterCategory> = [];
  @Input() resultFilterCategoriesLoading: boolean = true;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() resultFiltersApplied = new EventEmitter<Array<ResultFilterCategory>>();

  searchValue: string = '';
  canApplyFilters: boolean = false;
  filterItems: any[] = [];
  selectedFilterItems: any[] = [];
  filterTitle: string = '';
  isLoading$: Observable<boolean>;
  ignoreChanges: boolean = false; //Used to ignore changes to the filter category when the filter panel is closed and opened again

  @Input() filterKey: string = '';

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    //Only set the filter categpries if the categories have loaded and the filter key is set and the panel is visible
    if (
      !this.resultFilterCategoriesLoading &&
      this.filterKey &&
      (changes.visible?.currentValue === true || (!changes.visible && this.visible === true))
    ) {
      let items = this.filterCategory?.filterItems || [];
      this.filterItems = [
        ...items.map((item) => ({ description: item.description, id: Guid.create(), isSelected: item.isSelected })),
      ];
      this.selectedFilterItems = this.filterItems.filter((item) => item.isSelected);
      this.filterTitle = this.filterCategory?.filterTitle || '';
      this.canApplyFilters = false;
      this.ignoreChanges = this.selectedFilterItems.length > 0;
    }
  }

  applyResultFiltersClicked() {
    const otherSelectedFilterCategories = this.selectedFilterCategories.filter(
      (selectedFilterCategory) => selectedFilterCategory.filterKey !== this.filterKey
    );

    let filterCategories = [...otherSelectedFilterCategories];
    if (this.selectedFilterItems.length > 0) {
      filterCategories.push({
        filterKey: this.filterKey,
        filterTitle: this.filterTitle,
        filterItems: this.selectedFilterItems.map((item) => item.description),
      });
    }

    this.resultFiltersApplied.emit(filterCategories);
    this.visible = false;
    this.visibleChange.emit(false);
  }

  onFilterItemSelectionChanged(e) {
    if (e.addedItems.length > 0) {
      this.selectedFilterItems = [...this.selectedFilterItems, ...e.addedItems];
    }

    if (e.removedItems.length > 0) {
      this.selectedFilterItems = this.selectedFilterItems.filter((item) => !e.removedItems.includes(item));
    }
    const uniqueItems = new Set(this.selectedFilterItems);
    this.selectedFilterItems = Array.from(uniqueItems);
    this.canApplyFilters =
      (!this.ignoreChanges && this.selectedFilterItems.length > 0) || this.filterItems.some((item) => item.isSelected);
    this.ignoreChanges = false;
  }

  onCancel() {
    this.visible = false;
  }

  onPanelClosing(e) {
    this.searchValue = '';
    this.visibleChange.emit(false);
  }

  onKeydown(event: KeyboardEvent) {
    if (this.filterKey && this.visible === true) {
      //Get the search input element of the list box
      const selector = `#${this.filterKey} .dx-texteditor-input`;
      const searchBox = document.querySelector(selector) as HTMLElement;

      // Focus the search input
      if (searchBox) {
        searchBox.focus();
      }
    }
  }
}
