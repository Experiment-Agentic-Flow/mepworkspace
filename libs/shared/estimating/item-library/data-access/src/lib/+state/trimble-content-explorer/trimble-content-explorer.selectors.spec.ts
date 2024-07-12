import cloneDeep from 'lodash/cloneDeep';
import { initialTrimbleContentExplorerState, TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY, TrimbleContentExplorerPartialState, TrimbleContentExplorerState } from "./trimble-content-explorer.reducer";
import { trimbleContentExpolorerQuery } from "./trimble-content-explorer.selectors";
  TrimbleContentExplorerPartialState,
  TrimbleContentExplorerState,
} from './trimble-content-explorer.reducer';
import cloneDeep from 'lodash/cloneDeep';
import { trimbleContentExpolorerQuery } from './trimble-content-explorer.selectors';

describe('TrimbleContentExplorer Selectors', () => {
  let storeState: TrimbleContentExplorerPartialState;
  let trimbleContentExplorerState: TrimbleContentExplorerState;

  beforeEach(() => {
    trimbleContentExplorerState = cloneDeep(initialTrimbleContentExplorerState);
    storeState = {
      [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: trimbleContentExplorerState,
    };
  });

  it("getCustomData should return the 'customData", () => {
    const mockStateData = [
      {
        id: '242756',
        topazId: '04757',
        discountMultiplier: 2,
        netPrice: 36,
        customLabor: 1,
      },
    ];
    trimbleContentExplorerState.customData = mockStateData;

    const result = trimbleContentExpolorerQuery.getCustomData(storeState);

    expect(result).toEqual(mockStateData);
  });
});
