import { TypicalDefinition, WbsTagForTypical } from '@hcworkspace/hcui/typicals/model';
import { typicalsQuery } from './typicals.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('Typicals Selectors', () => {
  let storeState: {
    typicals: {
      isTypicalSuccessfullyCreated: boolean;
      isTypicalSuccessfullyUpdated: boolean;
      isExistingTypical: boolean;
      isErrorOnTypical: boolean;
      typicalResponse: TypicalDefinition;
    };
  };

  beforeEach(() => {
    storeState = {
      typicals: {
        isTypicalSuccessfullyCreated: false,
        isTypicalSuccessfullyUpdated: false,
        isExistingTypical: true,
        isErrorOnTypical: false,
        typicalResponse: {
          items: [] as EstimateLineItem[],
          tags: [] as WbsTagForTypical[],
          typicalHeaderName: 'typicalHeaderName',
          categoryId: 'categoryId',
          categoryName: 'categoryName',
        } as TypicalDefinition,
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

  it('getTypicalResponse should return typicalResponse', () => {
    const result = typicalsQuery.getTypicalResponse(storeState);

    expect(result).toEqual({
      items: [] as EstimateLineItem[],
      tags: [] as WbsTagForTypical[],
      typicalHeaderName: 'typicalHeaderName',
      categoryId: 'categoryId',
      categoryName: 'categoryName',
    });
  });
});
