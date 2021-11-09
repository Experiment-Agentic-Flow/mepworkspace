import { Component, EventEmitter, Output } from '@angular/core';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent {
  @Output() close = new EventEmitter();
  searchResult: SearchResult;
  dateTimeFormat: string;
  isValidDate: boolean;

  constructor(private translocoService: TranslocoService) {
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  onClose() {
    this.close.emit();
  }

  init(selectedSearchResult: SearchResult) {
    this.searchResult = selectedSearchResult;        
    this.isValidDate = this.IsValidDate(this.searchResult.startDate);
  }

  private IsValidDate(date) {
    return (date) && !isNaN(new Date(date).getDate());
  }
}
