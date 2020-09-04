import { TestBed } from "@angular/core/testing";
import { TopazSearchProvider } from "./topaz-search-provider.adapter";

describe('TopazSearchProvider', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [TopazSearchProvider]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(TopazSearchProvider);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.get(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured with a client page size of 60 results by default', () => {
    const subject = TestBed.get(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.pageSize).toEqual(60);
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.get(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.paginationMode).toEqual('client');
  });

  it('should to run non-paged search results', () => {
    const subject = TestBed.get(TopazSearchProvider) as TopazSearchProvider;
    let results;
    subject.runSearchQuery(<any>{}).subscribe(data => results = data);

    expect(results).toEqual([]);
  });
});