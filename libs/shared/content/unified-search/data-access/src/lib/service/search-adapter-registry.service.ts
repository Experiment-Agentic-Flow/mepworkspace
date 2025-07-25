import { Injectable } from '@angular/core';
import { ContentSearchAdapter } from '../models/content-search-adapter';

@Injectable({
  providedIn: 'root',
})
export class SearchAdapterRegistryService {
  private searchAdapterMap = new Map<string, ContentSearchAdapter>();

  registerSearchAdapter(providerId: string, searchAdapter: ContentSearchAdapter) {
    this.searchAdapterMap.set(providerId, searchAdapter);
  }

  getSearchAdapter(searchAdapterId: string): ContentSearchAdapter | undefined {
    return this.searchAdapterMap.get(searchAdapterId);
  }

  removeSearchAdapters() {
    this.searchAdapterMap.clear();
  }
}
