import { SpinnerState } from './spinner.reducer';
import { spinnerQuery } from './spinner.selector';

describe('SpinnerSelectors', () => {
  let storeState: {
    spinner: SpinnerState;
  };

  beforeEach(() => {
    storeState = {
      spinner: <any>{
        showSpinner: undefined,
      },
    };
  });

  describe('getShowSpinner()', () => {
    [undefined, null].forEach((value) => {
      it(`should return ${value} from store for showSpinner boolean`, () => {
        storeState.spinner.showSpinner = value;

        const result = spinnerQuery.getShowSpinner(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
