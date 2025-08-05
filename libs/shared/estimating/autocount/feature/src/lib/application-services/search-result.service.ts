import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class SearchResultService {
  constructor(private translocoService: TranslocoService) {}

  getSearchTitle(searchResult: { name: string; startDate: string }): string {
    if (!searchResult) {
      return '';
    }

    if (searchResult.name && searchResult.name.length > 0) {
      return searchResult.name;
    }

    if (!searchResult.startDate) {
      return '';
    }

    return this.formatDate(searchResult.startDate + 'Z');
  }

  private formatDate(date: string): string {
    const dateOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    } as Intl.DateTimeFormatOptions;

    const activeLang = this.translocoService.getActiveLang();
    const value = new Intl.DateTimeFormat(activeLang, dateOptions).format(new Date(date));
    return value;
  }
}
