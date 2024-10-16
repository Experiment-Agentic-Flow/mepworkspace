import { cloneDeep } from 'lodash';
import {
  initialTrimbleContentExplorerState,
  TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY,
  TrimbleContentExplorerPartialState,
  TrimbleContentExplorerState,
} from './trimble-content-explorer.reducer';
import { trimbleContentExplorerQuery } from './trimble-content-explorer.selectors';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';

describe('TrimbleContentExplorer Selectors', () => {
  let storeState: TrimbleContentExplorerPartialState;
  let trimbleContentExplorerState: TrimbleContentExplorerState;

  beforeEach(() => {
    trimbleContentExplorerState = cloneDeep(initialTrimbleContentExplorerState);
    storeState = {
      [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: trimbleContentExplorerState,
    };
  });

  it("getExtendedData should return the 'extendedData", () => {
    const mockStateData = [
      {
        id: '242756',
        itemProps: { netPrice: 8, customLabor: 8, discountMultiplier: 8 },
      },
    ] as TrimbleContentListItem[];
    trimbleContentExplorerState.extendedData = mockStateData;

    const result = trimbleContentExplorerQuery.getExtendedData(storeState);

    expect(result).toEqual(mockStateData);
  });

  it("getListId should return the 'listId'", () => {
    const mockListId = '21757';
    trimbleContentExplorerState.listId = mockListId;

    const result = trimbleContentExplorerQuery.getListId(storeState);

    expect(result).toEqual(mockListId);
  });

  [true, false].forEach(testCase => {
    it('getExtendedDataLoadedSuccessfully should return "extendedDataLoadedSuccessfully"', () => {
      trimbleContentExplorerState.extendedDataLoadedSuccessfully = testCase;
  
      const result = trimbleContentExplorerQuery.getExtendedDataLoadedSuccessfully(storeState);
  
      expect(result).toEqual(testCase);
    });
  }); 
});

