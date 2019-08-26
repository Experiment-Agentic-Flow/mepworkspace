import { ContentDataLoaded, RowItemSelected, GridColumnsLoaded } from './content-data.actions';
import { ContentDataState, initialState, contentDataReducer } from './content-data.reducer';
import { SearchResultsViewModel } from '../models/search-view.model';
import { GridColumn } from '../models/grid-column.model';

describe('ContentData Reducer', () => {
  let createContentData;

  beforeEach(() => {
    createContentData = (
      manufacturerName: string,
      fittingUnitsName: string,
      installType: string,
      longDescription: string,
      materialName: string,
      fittingEntryID: number,
      fittingIDNumber: string,
      productLine: string,
      product: string,
      base64Image: string,
      textMatchScore: number,
      componentGroup: string,
      subProductName: string
    ): SearchResultsViewModel => ({
      manufacturerName: manufacturerName,
      fittingUnitsName: fittingUnitsName,
      installType: installType,
      longDescription: longDescription,
      materialName: materialName,
      fittingEntryID: fittingEntryID,
      fittingIDNumber: fittingIDNumber,
      productLine: productLine,
      product: product,
      base64Image: base64Image,
      textMatchScore: textMatchScore,
      componentGroup: componentGroup,
      subProductName: subProductName
    });
  });

  describe('valid ContentData actions ', () => {
    it('should return set the list of known ContentData', () => {
      const contentDatas = [
        createContentData(
          'manufacturer1',
          'fittingUnitsName1',
          'installtype1',
          'longdescription1',
          'materialname1',
          1,
          'fittingidnumber1',
          'productline1',
          'product1',
          'base64image1',
          1,
          'componentgroup1',
          'subproductname1'
        )
      ];
      const action = new ContentDataLoaded(contentDatas);
      const result: ContentDataState = contentDataReducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(1);
      expect(result.showSearchResults).toBe(true);
    });

    it('should return the item form selected row', () => {
      const selectedItem = '1234';
      const action = new RowItemSelected(selectedItem);
      const state = { list: [], showSearchResults: true, loaded: true, gridColumns: [] };

      const result: ContentDataState = contentDataReducer(state, action);

      expect(result.selectedId).toBe(selectedItem);
    });
  });

  describe('grid Columns action ', () => {
    it('should return a list of grid columns', () => {
      const gridColumns: GridColumn[] = [
        { caption: 'column1', dataField: 'dataField1' },
        { caption: 'column2', dataField: 'dataField2' }
      ];

      const action = new GridColumnsLoaded(gridColumns);
      const storeResult: ContentDataState = contentDataReducer(initialState, action);

      expect(storeResult.gridColumns).toBeDefined;
      expect(storeResult.gridColumns.length).toBe(gridColumns.length);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = contentDataReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
