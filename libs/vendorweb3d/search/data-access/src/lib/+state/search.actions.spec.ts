import * as SearchActions from './search.actions';

describe('Search Actions', () => {
  it('should return setSearchBreadcrumbs action', () => {
    expect(SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs: [] }).type).toBe('[Search] Set Search BreadCrumbs');
  });

  it('should return addNewBreadcrumb action', () => {
    expect(SearchActions.addNewBreadcrumb({ searchBreadcrumb: { path: '/search', name: 'search' } }).type).toBe(
      '[Search] Add New Breadcrumb'
    );
  });

  it('should return searchBreadcrumbsChanged action', () => {
    expect(SearchActions.searchBreadcrumbsChanged({ index: 1 }).type).toBe('[Search] Search Breadcrumbs Changed');
  });
});
