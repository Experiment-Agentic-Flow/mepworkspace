import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import * as SearchActions from './search.actions';
import { MaterialSchedule, Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import {
  MOCK_PRODUCTS,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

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

  it('should create resetToggleTreeView action with payload', () => {
    const action = SearchActions.resetToggleTreeView();
    expect(action.type).toBe('[TreeView] Reset Toggle Tree View');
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

  it('should create loadTreeDataSuccess action with empty payload', () => {
    const nodes: TreeNode[] = [];
    const action = SearchActions.loadTreeDataSuccess({ nodes });
    expect(action.type).toBe('[TreeView] Load Tree Data Success');
    expect(action.nodes).toEqual(nodes);
  });

  it('should create loadTreeDataFailure action with null payload', () => {
    const errorMessage = null;
    const action = SearchActions.loadTreeDataFailure({ errorMessage });
    expect(action.type).toBe('[TreeView] Load Tree Data Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create loadMaterialScheduleSuccess action with empty schedule', () => {
    const schedule: MaterialSchedule = {} as any; // Provide a minimal or empty schedule object
    const action = SearchActions.loadMaterialScheduleSuccess({ schedule });
    expect(action.type).toBe('[TreeView] Load Material Schedule Success');
    expect(action.schedule).toEqual(schedule);
  });

  it('should create selectSchedule action with empty schedule', () => {
    const selectedSchedule: Schedule = {} as any; // Provide a minimal or empty schedule object
    const action = SearchActions.selectSchedule({ selectedSchedule });
    expect(action.type).toBe('[TreeView] Select Schedule');
    expect(action.selectedSchedule).toEqual(selectedSchedule);
  });

  it('should create loadProducts action', () => {
    const action = SearchActions.loadProducts({
      searchWords: MOCK_SEARCH_KEY,
      recordCount: MOCK_RECORD_COUNT,
      startIndex: MOCK_START_INDEX,
    });
    expect(action.type).toBe('[Search] Load Products');
  });

  it('should create loadProductsSuccess action with payload', () => {
    const products = MOCK_PRODUCTS;
    const searchWords = MOCK_SEARCH_KEY;
    const recordCount = MOCK_RECORD_COUNT;
    const startIndex = MOCK_START_INDEX;
    const action = SearchActions.loadProductsSuccess({ products, searchWords, recordCount, startIndex });

    expect(action.type).toBe('[Search] Load Products Success');
    expect(action.products).toEqual(products);
    expect(action.searchWords).toEqual(searchWords);
    expect(action.recordCount).toEqual(recordCount);
    expect(action.startIndex).toEqual(startIndex);
  });

  it('should create loadProductsFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadProductsFailure({ errorMessage });
    expect(action.type).toBe('[Search] Load Products Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create clearSearchResults action', () => {
    const action = SearchActions.clearSearchResults();

    expect(action.type).toBe('[Search] Clear Search Results');
  });

  it('should set gridColumnCount action with payload', () => {
    const gridColumnCount = GRID_COLUMN_COUNT_THREE;
    const action = SearchActions.setGridColumnCount({ count: gridColumnCount });
    expect(action.type).toBe('[Search] Grid Column Count');
    expect(action.count).toBe(gridColumnCount);
  });

  it('should addDownloads action with payload', () => {
    const productFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '60' },
    ];
    const action = SearchActions.addDownloads({ productFiles });
    expect(action.type).toBe('[Downloads] Add Download');
    expect(action.productFiles).toEqual(productFiles);
  });

  it('should removeDownload action with payload', () => {
    const productFileId = 1;
    const action = SearchActions.removeDownload({ productFileId });
    expect(action.type).toBe('[Downloads] Remove Download');
    expect(action.productFileId).toEqual(productFileId);
  });

  it('should clearDownloadsList action with payload', () => {
    const action = SearchActions.clearDownloadsList();
    expect(action.type).toBe('[Downloads] Clear Downloads List');
  });

  it('should set filters action with payload', () => {
    const filters = FILTER_INITIAL_STATE;
    const action = SearchActions.setFilters({ filters: filters });
    expect(action.type).toBe('[Filter] Set Filters');
    expect(action.filters).toBe(filters);
  });

  it('should set hide route folder popup action with payload', () => {
    const value = true;
    const action = SearchActions.setHideRouteFolderPopup({ value: value });
    expect(action.type).toBe('[Setting] Set Hide Route Folder Popup');
    expect(action.value).toBe(value);
  });
});
