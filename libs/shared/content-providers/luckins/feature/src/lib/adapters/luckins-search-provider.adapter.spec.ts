import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LuckinsSearchProvider } from './luckins-search-provider.adapter';
import { LuckinsContentSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

describe('LuckinsSearchProvider', () => {
  const luckinsContentSearchServiceStub = <any>{
    search() {}
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSearchProvider,
        { provide: LuckinsContentSearchService, useFactory: () => luckinsContentSearchServiceStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsSearchProvider);

    expect(subject).toBeDefined();
  });

  //This needs improvement in later development.
  it("should return search results", () => {
    const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
    const mockLuckinsContentSearchService = TestBed.get(LuckinsContentSearchService) as LuckinsContentSearchService;
    mockLuckinsContentSearchService.search = jasmine.createSpy('search').and.returnValue(of([1, 2, 3, 4, 5, 6]));

    const emits = [];
    subject.runSearchQuery({ searchTerm: 'searchTerm' }).subscribe(results => emits.push(results));

    expect(emits[0].length).toEqual(5);
    expect(emits[0]).toEqual([1,2,3,4,5]);
  });
});
