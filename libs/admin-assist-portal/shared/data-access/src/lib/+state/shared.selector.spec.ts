import { SharedState } from './shared.reducer';
import { sharedQuery } from './shared.selector';

describe('SharedSelectors', () => {
  let storeState: {
    shared: SharedState;
  };

  beforeEach(() => {
    storeState = {
      shared: <any>{
        infoModal: undefined,
      },
    };
  });

  describe('getInfoModal()', () => {
    [undefined, null].forEach((value) => {
      it(`should return ${value} from store for infoModal`, () => {
        storeState.shared.infoModal = value as any;

        const result = sharedQuery.getInfoModal(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
