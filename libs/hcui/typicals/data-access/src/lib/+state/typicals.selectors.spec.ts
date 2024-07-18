import { typicalsQuery } from './typicals.selectors';

describe('Typicals Selectors', () => {
  let storeState: {
    typicals: {
      isTypicalSuccessfullyCreated: boolean;
    };
  };

  beforeEach(() => {
    storeState = {
      typicals: {
        isTypicalSuccessfullyCreated: false,
      },
    };
  });

  it('getIsTypicalSuccessfullyCreated should return isTypicalSuccessfullyCreated', () => {
    const result = typicalsQuery.getIsTypicalSuccessfullyCreated(storeState);

    expect(result).toEqual(false);
  });
});
