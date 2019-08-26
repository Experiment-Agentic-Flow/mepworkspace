import { GridColumn } from './../models/grid-column.model';
import { contentDataQuery } from './content-data.selectors';
import { SearchResultsViewModel } from '@hcworkspace/content-data';

describe('ContentData Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    const createContentData = (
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

    storeState = {
      contentData: {
        list: [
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
          ),
          createContentData(
            'manufacturer2',
            'fittingUnitsName2',
            'installtype2',
            'longdescription2',
            'materialname2',
            2,
            'fittingidnumber2',
            'productline2',
            'product2',
            'base64image2',
            2,
            'componentgroup2',
            'subproductname2'
          )
        ],
        selectedId: 2,
        error: ERROR_MSG,
        loaded: true,
        gridColumns: [{ caption: 'column1', dataField: 'dataField1' }]
      }
    };

    storeStateNotLoaded = {
      contentData: {
        list: [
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
        ],
        selectedId: 0,
        error: ERROR_MSG,
        loaded: false,
        gridColumns: []
      }
    };
  });

  describe('ContentData Selectors', () => {
    it('getAllContentData() should return the list of ContentData', () => {
      const results = contentDataQuery.getAllContentData(storeState);

      expect(results.length).toBe(2);
    });

    it('getAllContentData() should return an empty list if data is not loaded', () => {
      const results = contentDataQuery.getAllContentData(storeStateNotLoaded);

      expect(results.length).toBe(0);
    });

    it('getSelectedContentData() should return the selected item', () => {
      const result = contentDataQuery.getSelectedContentData(storeState);
      const selId = result.fittingEntryID;

      expect(selId).toBe(2);
    });

    it('getSelectedContentData() should return undefinied', () => {
      const result = contentDataQuery.getSelectedContentData(storeStateNotLoaded);

      expect(result).toBe(undefined);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = contentDataQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = contentDataQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it('getSelectedId() should return the selected item id', () => {
      const result = contentDataQuery.getSelectedId(storeState);

      expect(result).toBe(2);
    });

    it('getGridColumns() should return the grid Columns', () => {
      const result = contentDataQuery.getGridColumns(storeState) as GridColumn[];

      expect(result).toBeDefined;
      expect(result.length).toEqual(1);
    });
  });
});
