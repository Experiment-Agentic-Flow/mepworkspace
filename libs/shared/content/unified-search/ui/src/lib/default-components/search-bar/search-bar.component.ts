import { Component, EventEmitter, Input, ChangeDetectionStrategy } from '@angular/core';
import { ISearchPanelComponent } from '../../models/search-panel-component';
import { SearchComponentConfig } from '../../models/search-component-config';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchBarComponent implements ISearchPanelComponent {
  @Input() config: SearchComponentConfig;

  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();
  clearSearch: EventEmitter<void> = new EventEmitter();
  searchProviderChanged: EventEmitter<string> = new EventEmitter();

  searchProviders = new Array<{ id: string; name: string; key?: string }>();
  selectedSearchProviderId = '';
  hideProviderDropdown = false;

  constructor(
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  onSearch() {
    const searchTerm = this.searchText?.trim();
    const searchTermMinLength = this.config?.searchTermMinLength ?? 3;

    if (!searchTerm) {
      this.toastService.error(
        this.translocoService.translate('contentSearch.defaultComponents.searchBar.searchTermRequired')
      );
    } else if (searchTerm.length < searchTermMinLength) {
      this.toastService.error(
        this.translocoService.translate('contentSearch.defaultComponents.searchBar.minSearchTermLength', {
          length: searchTermMinLength,
        })
      );
    } else {
      this.searchTermChange.emit(searchTerm);
    }
  }

  onSearchTextChange(searchText) {
    this.searchText = searchText;
  }

  onClear() {
    this.searchText = '';
    this.clearSearch.emit();
  }

  onContentSourceChange(searchProviderId) {
    this.searchProviderChanged.emit(searchProviderId);
  }

  onShowing(_: any) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }
}
