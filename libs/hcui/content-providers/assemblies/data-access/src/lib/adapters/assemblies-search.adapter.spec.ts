import { TestBed } from '@angular/core/testing';
import { AssembliesSearchAdapter } from './assemblies-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AssembliesSearchService } from '../services/assemblies-search.service';
import { of } from 'rxjs';

describe('AssembliesSearchAdapter', () => {
  const assembliesSearchSeriveStub = {
    search() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssembliesSearchAdapter,
        { provide: AssembliesSearchService, useFactory: () => assembliesSearchSeriveStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as NOT supporting category search', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(false);
  });

  it('should be configured to support client side paging', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject.paginationMode).toEqual('client');
  });

  describe('search', () => {
    it('should return search results in the correct fromat', () => {
      const subject = TestBed.inject(AssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssembliesSearchService);
      const searchTerm = 'kit';

      spyOn(assemblySearchService, 'search')
        .withArgs({ searchWords: searchTerm })
        .and.returnValue(
          of([
            { id: '1', assemblyName: 'assemblyName 1' },
            { id: '2', assemblyName: 'assemblyName 2' },
          ])
        );

      const emits = [];
      subject.runSearchQuery({ searchTerm }).subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        data: [
          { id: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });
  });
});
