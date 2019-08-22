import { contentDataQuery } from './content-data.selectors';
import { SearchResultsViewModel } from '@hcworkspace/content-data';

describe('ContentData Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getContentDataId = it => it['id'];

  let storeState;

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
        loaded: true
      }
    };
  });

  describe('ContentData Selectors', () => {
    it('getAllContentData() should return the list of ContentData', () => {
      const results = contentDataQuery.getAllContentData(storeState);
      const selId = getContentDataId(results[1]);

      expect(results.length).toBe(2);
      expect(selId).toBe(storeState.selectedId);
    });

    it('getSelectedContentData() should return the selected item', () => {
      const result = contentDataQuery.getSelectedContentData(storeState);
      const selId = getContentDataId(result);

      expect(selId).toBe(storeState.selectedId);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = contentDataQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = contentDataQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
