import * as SearchActions from './search.actions';

describe('Search Actions', () => {
  it('should create loadTreeData action', () => {
    const action = SearchActions.loadTreeData();
    expect(action.type).toBe('[TreeView] Load Tree Data');
  });

  it('should create loadTreeDataSuccess action with payload', () => {
    const nodes = [{ name: 'ABB', folders: [], schedules: null }];
    const action = SearchActions.loadTreeDataSuccess({ nodes });
    expect(action.type).toBe('[TreeView] Load Tree Data Success');
    expect(action.nodes).toEqual(nodes);
  });

  it('should create loadTreeDataFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadTreeDataFailure({ errorMessage });
    expect(action.type).toBe('[TreeView] Load Tree Data Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create loadManufactureSchedule action', () => {
    const action = SearchActions.loadMaterialSchedule({ id: 'revreui2323' });
    expect(action.type).toBe('[TreeView] Load Material Schedule');
  });

  it('should create loadManufactureScheduleSuccess action with payload', () => {
    const schedule = {
      data: {
        id: '1',
        name: 'Steel',
        path: 'ABB\\Steel',
        fittings: [
          {
            fittingEntryId: '',
            fittingIDNumber: '',
            imageBase64: '',
            longDescription: '',
          },
        ],
      },
    };
    const action = SearchActions.loadMaterialScheduleSuccess({ schedule });
    expect(action.type).toBe('[TreeView] Load Material Schedule Success');
    expect(action.schedule).toEqual(schedule);
  });

  it('should create loadManufactureScheduleFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadMaterialScheduleFailure({ errorMessage });
    expect(action.type).toBe('[TreeView] Load Material Schedule Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create toggleTreeView action with payload', () => {
    const toggleTreeView = true;
    const action = SearchActions.toggleTreeView({ toggleTreeView });
    expect(action.type).toBe('[TreeView] Toggle Tree View');
    expect(action.toggleTreeView).toBe(toggleTreeView);
  });

  it('should create selectSchedule action with payload', () => {
    const selectedSchedule = {
      path: 'ABB\\Steel',
      id: '131313',
    };

    const action = SearchActions.selectSchedule({ selectedSchedule });
    expect(action.type).toBe('[TreeView] Select Schedule');
    expect(action.selectedSchedule).toEqual(selectedSchedule);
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
