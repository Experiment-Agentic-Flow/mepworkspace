import { LinePatternType, PointStyleType } from '@hcworkspace/data-models/estimate-models';
import { stylesQuery } from './styles.selectors';

describe('Styles Selectors', () => {
  let storeState;
  const mockStyles = [
    {
      id: '1',
      name: 'test',
      pointStyle: PointStyleType.Circle,
      strokeWidth: 12,
      highlighterWidth: 23,
      linePattern: LinePatternType.Dashed,
      pointSize: 11,
      lineColor: '134',
      highlighterColor: '213',
      pointText: 'text',
      transparency: 23,
      pointColor: '124',
      fillColor: '123',
    },
  ];
  beforeEach(() => {
    storeState = {
      styles: mockStyles,
      stylesLoaded: false,
      error: false,
      popupVisible: false,
      createSuccess: false,
      isStyleSaving: false,
    };
  });

  describe('Styles Selectors', () => {
    it('isStylesLoading() should return true when loading completed', () => {
      storeState = {
        styles: {
          stylesLoaded: true,
        },
      };
      const result = stylesQuery.isStylesLoaded(storeState);
      expect(result).toEqual(true);
    });

    it('getStyles() should return styles', () => {
      storeState = {
        styles: {
          styles: mockStyles,
        },
      };
      const result = stylesQuery.getStyles(storeState);
      expect(result).toEqual(mockStyles);
    });
  });

  it('isStyleSaving() should return true when saving', () => {
    storeState = {
      styles: {
        isStyleSaving: true,
      },
    };
    const result = stylesQuery.isStyleSaving(storeState);
    expect(result).toEqual(true);
  });

  it('isPopupVisible() should return the true when set', () => {
    storeState = {
      styles: {
        popupVisible: true,
      },
    };
    const result = stylesQuery.isPopupVisible(storeState);
    expect(result).toEqual(true);
  });

  it('getSelectedStyleId() should return selected style id', () => {
    storeState = {
      styles: {
        selectedStyleId: '123',
      },
    };
    const result = stylesQuery.getSelectedStyleId(storeState);
    expect(result).toEqual('123');
  });

  it('menuItemDisabled() should return the true when selectedStyleId is null', () => {
    storeState = {
      styles: {
        selectedStyleId: null,
      },
    };
    const result = stylesQuery.menuItemDisabled(storeState);
    expect(result).toEqual(true);
  });
  
});
