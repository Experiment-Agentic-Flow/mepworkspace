import { typicalsQuery } from './typicals.selectors';

describe('Typicals Selectors', () => {
  let storeState: {
    typicals: {
      isTypicalSuccessfullyCreated: boolean;
      isExistingTypical: boolean;
    };
  };

  beforeEach(() => {
    storeState = {
      typicals: {
        isTypicalSuccessfullyCreated: false,
        isExistingTypical: true
      },
    };
  });

  it('getIsTypicalSuccessfullyCreated should return isTypicalSuccessfullyCreated', () => {
    const result = typicalsQuery.getIsTypicalSuccessfullyCreated(storeState);

    expect(result).toEqual(false);
  });

  it('getIsExistingTypical should return isExistingTypical', () => {
    const result = typicalsQuery.getIsExistingTypical(storeState);

    expect(result).toEqual(true);
  });
});
