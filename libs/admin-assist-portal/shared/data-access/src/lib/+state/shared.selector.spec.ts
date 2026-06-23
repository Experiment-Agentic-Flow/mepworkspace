import { SharedState } from "./shared.reducer";
import { sharedQuery } from "./shared.selector";

describe('SharedSelectors', () => {
  let storeState: {
    shared: SharedState;
  };

  beforeEach(() => {
    storeState = {
      shared: <any>{
        showModal: undefined
      }
    };
  });

  describe('getShowModal()', () => {
    [undefined, null].forEach((value) => {
      it(`should return ${value} from store for showModal boolean`, () => {
        storeState.shared.showModal = value as any;

        const result = sharedQuery.getShowModal(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});