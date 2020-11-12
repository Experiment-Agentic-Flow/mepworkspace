import { Component, EventEmitter } from '@angular/core';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { EstimatesStateService } from '../../../../../../../../apps/hcui/src/app/module-services/estimates-state.service';
import { ISearchPanelComponent } from '../../interfaces/search-panel-component';

@Component({
  selector: 'mep-content-search-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent implements ISearchPanelComponent {
  searchText = '';
  searchTermChange: EventEmitter<string> = new EventEmitter();
  clearSearch: EventEmitter<void> = new EventEmitter();
  isValidOrPristine = true;
  selectedContentSourceId: string;
  featureFlagData$ = this.estimateStateService.featureFlagData$;

  constructor(private contentProviderFacade: ContentProviderFacade, private estimateStateService: EstimatesStateService) {
    contentProviderFacade.selectedContentProvider$.subscribe(scp => this.selectedContentSourceId = scp?.id);
  }

  onSearch() {
    if(!this.searchText.trim()) {
      this.isValidOrPristine = false;
      return;
    }
    this.searchTermChange.emit(this.searchText);
  }

  onSearchTextChange(searchText) {
    this.isValidOrPristine = searchText.length > 0;
    this.searchText = searchText;
  }

  onClear() {
    this.isValidOrPristine = true;
    this.searchText = '';
    this.clearSearch.emit();
  }

  onContentSourceChange(contentProviderId) {
    // todo - uncomment when the item manager content provider is properly implemented.
    // this.contentProviderFacade.selectContentProvider(contentProviderId);
  }
}
