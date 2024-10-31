import * as SearchActions from './search.actions';
import {
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductDetailsFile,
  PRODUCTS_PAGINATED_OBJECT,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  FILTER_INITIAL_STATE,
  FILTERS_DATA_MOCK,
  GRID_COLUMN_COUNT_THREE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';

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
      schedulePath: '131313',
    };

    const action = SearchActions.selectSchedule({ selectedSchedule });
    expect(action.type).toBe('[TreeView] Select Schedule');
    expect(action.selectedSchedule).toEqual(selectedSchedule);
  });

  it('should create loadProducts action', () => {
    const action = SearchActions.loadProducts({
      mode: SearchLoadTypes.New,
      searchWords: MOCK_SEARCH_KEY,
      pageSize: MOCK_RECORD_COUNT,
      pageNumber: MOCK_START_INDEX,
      filters: [],
    });
    expect(action.type).toBe('[Search] Load Products');
  });

  it('should create loadProductsSuccess action with payload', () => {
    const action = SearchActions.loadProductsSuccess({
      products: PRODUCTS_PAGINATED_OBJECT,
      mode: SearchLoadTypes.New,
    });

    expect(action.type).toBe('[Search] Load Products Success');
    expect(action.products).toEqual(PRODUCTS_PAGINATED_OBJECT);
    expect(action.mode).toEqual(SearchLoadTypes.New);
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
    const productFiles: ProductDetailsFile[] = [
      { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
    ];
    const action = SearchActions.addDownloads({ productFiles });
    expect(action.type).toBe('[Downloads] Add Download');
    expect(action.productFiles).toEqual(productFiles);
  });

  it('should removeDownload action with payload', () => {
    const productFileId = '1';
    const action = SearchActions.removeDownload({ productFileId });
    expect(action.type).toBe('[Downloads] Remove Download');
    expect(action.productFileId).toEqual(productFileId);
  });

  it('should clearDownloadsList action', () => {
    const action = SearchActions.clearDownloadsList();
    expect(action.type).toBe('[Downloads] Clear Downloads List');
  });

  it('should create loadFiltersData action', () => {
    const action = SearchActions.loadFiltersData();
    expect(action.type).toBe('[Filters] Load Filters Data');
  });

  it('should create loadFiltersDataSuccess action with payload', () => {
    const action = SearchActions.loadFiltersDataSuccess({ filters: FILTERS_DATA_MOCK });
    expect(action.type).toBe('[Filters] Load Filters Data Success');
    expect(action.filters).toEqual(FILTERS_DATA_MOCK);
  });

  it('should create loadFiltersDataFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadFiltersDataFailure({ errorMessage });
    expect(action.type).toBe('[Filters] Load Filters Data Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should set filters state action with payload', () => {
    const filtersState = FILTER_INITIAL_STATE;
    const action = SearchActions.setFiltersState({ filtersState: filtersState });
    expect(action.type).toBe('[Filter] Set Filters State');
    expect(action.filtersState).toBe(filtersState);
  });

  it('should create downloadFiles action with payload', () => {
    const params = [{ productId: 1, fileTypes: ['itm'] }];
    const action = SearchActions.downloadFiles({ params });
    expect(action.type).toBe('[DownloadFiles] Download Files');
    expect(action.params).toEqual(params);
  });

  it('should create downloadFilesSuccess action with payload', () => {
    const downloadFiles = [
      {
        productId: 1,
        path: '',
        fileDownloads: [
          {
            fileType: 'itm',
            downloadUrl: '',
            fileName: 'test',
            image: '',
          },
        ],
      },
    ];
    const action = SearchActions.downloadFilesSuccess({ downloadFiles });
    expect(action.type).toBe('[DownloadFiles] Download Files Success');
    expect(action.downloadFiles).toEqual(downloadFiles);
  });

  it('should create downloadFilesFailure action with payload', () => {
    const errorMessage = 'Error downloading files';
    const action = SearchActions.downloadFilesFailure({ errorMessage });
    expect(action.type).toBe('[DownloadFiles] Download Files Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create clearDownloadFiles action', () => {
    const action = SearchActions.clearDownloadFiles();
    expect(action.type).toBe('[DownloadFiles] Clear Download Files');
  });

  it('should create clearDownloadsHistory action', () => {
    const action = SearchActions.clearDownloadsHistory();
    expect(action.type).toBe('[Downloads] Clear Downloads History');
  });

  it('should create downloadCSV action', () => {
    const action = SearchActions.downloadCSV();
    expect(action.type).toBe('[DownloadCSV] Download CSV');
  });

  it('should create downloadCSVSuccess action with payload', () => {
    const text = ''
    const action = SearchActions.downloadCSVSuccess({ text });
    expect(action.type).toBe('[DownloadCSV] Download CSV Success');
    expect(action.text).toEqual(text);
  });

  it('should create downloadCSVFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.downloadCSVFailure({ errorMessage });
    expect(action.type).toBe('[DownloadCSV] Download CSV Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create clearDownloadCSV action', () => {
    const action = SearchActions.clearDownloadCSV();
    expect(action.type).toBe('[ClearDownloadCSV] Clear Download CSV');
  });

});
