import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SearchAdapterRegistryService } from './search-adapter-registry.service';
import { ContentSearchAdapter } from '../models/content-search-adapter';

describe('SearchAdapterResigtryService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchAdapterRegistryService, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchAdapterRegistryService);
    expect(subject).toBeTruthy();
  });

  describe('registerSearchAdapter', () => {
    it('should register a search adapter and retrieve it by provider id', () => {
      const service = TestBed.inject(SearchAdapterRegistryService);
      const providerId = 'providerId';
      const searchAdapter: ContentSearchAdapter = <ContentSearchAdapter>{};

      service.registerSearchAdapter(providerId, searchAdapter);
      expect(service.getSearchAdapter(providerId)).toBe(searchAdapter);
    });
  });

  describe('getSearchAdapter', () => {
    it('should return undefined for unknown provider id', () => {
      const service = TestBed.inject(SearchAdapterRegistryService);
      expect(service.getSearchAdapter('unknown-id')).toBeUndefined();
    });
  });

  describe('removeSearchAdapters', () => {
    it('should clear all registered adapters', () => {
      const service = TestBed.inject(SearchAdapterRegistryService);
      const providerId = 'providerId';
      const searchAdapter: ContentSearchAdapter = <ContentSearchAdapter>{};

      service.registerSearchAdapter(providerId, searchAdapter);
      service.removeSearchAdapters();
      expect(service.getSearchAdapter(providerId)).toBeUndefined();
    });
  });
});
