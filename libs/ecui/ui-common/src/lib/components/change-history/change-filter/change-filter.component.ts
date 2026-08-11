import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TextInputLogic } from '../../textinput/logic/text-input-logic';
import { SuggestionSelection } from '../../autoComplete/search-provider';
import { NameSearchType } from '../../autoComplete/name-search-type';
import { NameSearchProvider } from '../../autoComplete/name-search-provider';
import { ChangeHistoryGroup } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoDirective } from '@jsverse/transloco';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { NgClass } from '@angular/common';
import { AutoCompleteComponent } from '../../autoComplete/auto-complete.component';

@Component({
  selector: 'twineworkspace-change-filter',
  templateUrl: './change-filter.component.html',
  styleUrls: ['./change-filter.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, ClickOnEnterOrSpaceDirective, NgClass, AutoCompleteComponent],
})
export class ChangeFilterComponent {
  private _group: ChangeHistoryGroup;
  @Input() set group(value: ChangeHistoryGroup) {
    // value is always defined
    this._group = value;
    this.filterProvider.setItems(value.filters);
    this.filterProvider.reloadSuggestions();
  }
  get group() {
    return this._group;
  }

  @Output() sortChanged = new EventEmitter<string>();
  @Output() filterSelected = new EventEmitter<string>();

  filterLogic = new TextInputLogic();
  filterProvider = new NameSearchProvider<{ id: string; name: string }>();

  toggleSortDirection(value: boolean) {
    if (this._group.ascending !== value) {
      this._group.ascending = value;
      this.sortChanged.next(this._group.id);
    }
  }

  private onFilter(key: string) {
    this.group.selectedFilter = key;
    this.filterSelected.next(this._group.id);
  }

  onFilterSelected(filterSelected: SuggestionSelection) {
    const filter = (filterSelected.suggestion as NameSearchType<{ id: string; name: string }>).getValue();
    this.filterLogic.value = Object.throwIfUndefined(filter.name);
    this.onFilter(filter.id);
  }

  onSuggestionEntered(id: string) {
    const item = this.filterProvider.findItem(this.filterLogic.value);
    if (item) {
      const filter = item.getValue();
      if (filter && filter.id && filter.id.length) {
        this.onFilter(filter.id);
      }
    }
  }
}
