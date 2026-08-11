import {
  Component,
  OnInit,
  AfterViewChecked,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { UserAppSettingsSearch } from '@hcworkspace/ecui/ui-common-model';
import { FieldPath, FocusHelper } from '@hcworkspace/ecui/utils-common';
import { TranslocoDirective } from '@jsverse/transloco';
import { BsComboBoxComponent } from '../bs-combobox/bs-combobox.component';
import { IconButtonComponent } from '../buttons/icon-button/icon-button.component';

@Component({
  selector: 'searchbar',
  templateUrl: './searchbar.component.html',
  styleUrls: ['./searchbar.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, BsComboBoxComponent, IconButtonComponent],
})
export class SearchbarComponent implements OnInit, AfterViewChecked {
  @Input() showSearch = false;
  @Input() matchCase = false;
  @Input() matchWholeWord = false;
  @Input() recentTexts: string[] = [];
  @Input() alwaysShowSearch = false;
  @Input() maxNumberOfRecentSearchTexts = 20;

  @Output() searchSettingsChanged = new EventEmitter<{ property: string; value: string | string[] | boolean }>();
  @Output() searchGoClicked = new EventEmitter<{ searchText: string; matchCase: boolean; matchWholeWord: boolean }>();
  @Output() searchClearClicked = new EventEmitter();

  searchInputText = '';
  recentSearchSource: { id: string; name: string }[] = [];
  focusHelper = new FocusHelper();

  constructor() {}

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    if (this.recentTexts) {
      this.recentSearchSource = this.loadRecentSearchSource(this.recentTexts);
    }

    if (this.alwaysShowSearch) {
      this.showSearch = true;
    }
  }

  public getRecentTextsFromSource(): string[] {
    return this.recentSearchSource.map((entry) => entry.name);
  }

  public loadRecentSearchSource(recentSearchTexts: string[]) {
    const recentSearchSource: { id: string; name: string }[] = [];
    if (recentSearchTexts) {
      recentSearchTexts.forEach((text) => {
        if (recentSearchSource.length < this.maxNumberOfRecentSearchTexts) {
          recentSearchSource.push({ id: text, name: text });
        }
      });
    }

    return recentSearchSource;
  }

  public addToRecentText(searchText: string) {
    if (this.recentSearchSource.length === 0 || this.recentSearchSource[0].name !== searchText) {
      const recentSearchSource: { id: string; name: string }[] = [{ id: searchText, name: searchText }]; // the id and name are both the same: the search text
      this.recentSearchSource.forEach((entry) => {
        if (entry.name !== searchText && recentSearchSource.length < this.maxNumberOfRecentSearchTexts) {
          recentSearchSource.push(entry);
        }
      });

      this.recentSearchSource = recentSearchSource;
    }
  }

  public onSearchGo() {
    this.searchGoClicked.emit({
      searchText: this.searchInputText,
      matchCase: this.matchCase,
      matchWholeWord: this.matchWholeWord,
    });
  }

  public onSearchClear() {
    this.searchClearClicked.emit();
  }

  public onToggleSearchClicked(): void {
    this.showSearch = !this.showSearch;

    if (this.showSearch) {
      this.focusHelper.requestFocusOnId('search-combobox' + 'TextInput');
    } else {
      // if the user closes the searchbar, treat that as a clear as well.
      this.searchClearClicked.emit();
    }

    this.searchSettingsChanged.emit({
      property: FieldPath.nameof<UserAppSettingsSearch>('showSearch'),
      value: this.showSearch,
    });
  }

  public onSearchedTextChanged(event: string) {
    const changed = this.searchInputText !== event;
    this.searchInputText = event;
    this.addToRecentText(this.searchInputText);
    if (changed) {
      const recenTexts = this.getRecentTextsFromSource();
      this.searchSettingsChanged.emit({
        property: FieldPath.nameof<UserAppSettingsSearch>('recentTexts'),
        value: recenTexts,
      });
    }
  }

  public onMatchCaseClicked(): void {
    this.matchCase = !this.matchCase;
    this.searchSettingsChanged.emit({
      property: FieldPath.nameof<UserAppSettingsSearch>('matchCase'),
      value: this.matchCase,
    });
  }

  public onMatchWholeWordClicked(): void {
    this.matchWholeWord = !this.matchWholeWord;
    this.searchSettingsChanged.emit({
      property: FieldPath.nameof<UserAppSettingsSearch>('matchWholeWord'),
      value: this.matchWholeWord,
    });
  }
}
