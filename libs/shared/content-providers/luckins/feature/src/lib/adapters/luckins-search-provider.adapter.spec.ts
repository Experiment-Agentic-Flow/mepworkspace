import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LuckinsSearchProvider } from './luckins-search-provider.adapter';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

describe('LuckinsSearchProvider', () => {
  const luckinsSearchServiceStub = <any>{
    getContentData() { }
  };
  beforeEach(() => {
    const contentSearchFacadeStub = <any>{
      searchResults$: of([])
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSearchProvider,
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsSearchProvider);

    expect(subject).toBeDefined();
  });

  //This test needs to be revisited once the Luckins service is finalised; at present, the results returned are open to change
  xit('should return search results', () => {
    const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
    const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
    mockLuckinsSearchService.search = jasmine
      .createSpy('search')
      .withArgs({ searchWords: 'searchTerm' })
      .and.returnValue(of([1, 2, 3, 4, 5, 6]));

    const emits = [];
    subject.runSearchQuery({ searchTerm: 'searchTerm' }).subscribe(results => emits.push(results));
    subject.runSearchQuery({ searchTerm: 'searchTerm' }).subscribe(results => emits.push(results));

    expect(emits[0].length).toEqual(5);
    expect(emits[0]).toEqual([1, 2, 3, 4, 5]);
    expect(emits[1].length).toEqual(6);
    expect(emits[1]).toEqual([1, 2, 3, 4, 5, 6]);
  });

  //TODO: Test runPagedSearchQuery()
  xit('should return paged results', () => {
  });
});
