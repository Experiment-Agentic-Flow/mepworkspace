import { typicalsQuery } from './typicals.selectors';

describe('Typicals Selectors', () => {
  let storeState: {
    typicals: {
      isTypicalSuccessfullyCreated: boolean;
      isTypicalSuccessfullyUpdated: boolean;
      isExistingTypical: boolean;
      isErrorOnTypical: boolean;
    };
  };

  beforeEach(() => {
    storeState = {
      typicals: {
        isTypicalSuccessfullyCreated: false,
        isTypicalSuccessfullyUpdated: false,
        isExistingTypical: true,
        isErrorOnTypical: false,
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

  it('getIsTypicalSuccessfullyUpdated should return isTypicalSuccessfullyUpdated', () => {
    const result = typicalsQuery.getIsTypicalSuccessfullyUpdated(storeState);

    expect(result).toEqual(false);
  });

  it('getIsErrorOnTypical should return isErrorOnTypical', () => {
    const result = typicalsQuery.getIsErrorOnTypical(storeState);

    expect(result).toEqual(false);
  });
});
