import * as SearchActions from './search.actions';

describe('Search Actions', () => {
  it('should create loadNodes action', () => {
    const action = SearchActions.loadNodes({});
    expect(action.type).toBe('[TreeView] Load Nodes');
  });

  it('should create loadNodesSuccess action with payload', () => {
    const nodes = [{ name: 'ABB', folders: [], schedules: null }];
    const action = SearchActions.loadNodesSuccess({ nodes });
    expect(action.type).toBe('[TreeView] Load Nodes Success');
    expect(action.nodes).toEqual(nodes);
  });

  it('should create loadNodesFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadNodesFailure({ errorMessage });
    expect(action.type).toBe('[TreeView] Load Nodes Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create toggleTreeView action with payload', () => {
    const toggleTreeView = true;
    const action = SearchActions.toggleTreeView({ toggleTreeView });
    expect(action.type).toBe('[TreeView] Toggle Tree View');
    expect(action.toggleTreeView).toBe(toggleTreeView);
  });
  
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
