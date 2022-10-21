import { CIRCLE_STYLES, LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { stylesQuery } from './styles.selectors';

describe('Styles Selectors', () => {
  let storeState;
  const defaultStyle = {
    id: 'default',
    name: 'Default',
    pointStyle: null,
    linePattern: LinePatternType.Solid,
    pointSize: 10,
    strokeWidth: 7,
    highlighterWidth: 20,
    pointColor: '#084a91',
    fillColor: '#084a91',
    lineColor: '#084a91',
    highlighterColor: '#ffff00',
    pointText: '',
    transparency: 0,
    opacity: 1,
  };
  const mockStyles = [
    defaultStyle,
    {
      id: '1',
      name: 'test',
      pointStyle: CIRCLE_STYLES.circle,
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
      selectedStyle: null,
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
          styles: [
            {
              id: '0',
              name: '',
              pointStyle: CIRCLE_STYLES.circle,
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
              opacity: 0.77,
            },
            ...mockStyles,
            {
              id: '2',
              name: '',
              pointStyle: CIRCLE_STYLES.circle,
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
              opacity: 0.77,
            },
          ],
        },
      };

      const expectedStyles = [
        defaultStyle,
        {
          id: '1',
          name: 'test',
          pointStyle: CIRCLE_STYLES.circle,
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
          opacity: 0.77,
        },
        {
          id: '0',
          name: '',
          pointStyle: CIRCLE_STYLES.circle,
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
          opacity: 0.77,
        },
        {
          id: '2',
          name: '',
          pointStyle: CIRCLE_STYLES.circle,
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
          opacity: 0.77,
        },
      ];
      const result = stylesQuery.getStyles(storeState);
      expect(result).toEqual(expectedStyles);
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

    it('getActiveStyleId() should return the selected style id', () => {
      storeState = {
        styles: {
          styles: [...storeState.styles],
          activeStyleId: '1',
        },
      };
      const result = stylesQuery.getActiveStyleId(storeState);
      expect(result).toEqual('1');
    });

    it('getActiveStyle() should return the default style object', () => {
      storeState = {
        styles: {
          styles: [...storeState.styles],
          activeStyleId: '2',
        },
      };
      const result = stylesQuery.getActiveStyle(storeState);
      expect(result).toEqual(defaultStyle);
    });

    it('getActiveStyle should return the selected style object', () => {
      storeState = {
        styles: {
          styles: [...storeState.styles],
          activeStyleId: '1',
        },
      };
      const result = stylesQuery.getActiveStyle(storeState);
      expect(result).toEqual(mockStyles[1]);
    });

    it('getActiveStyle should return null when no styles are present', () => {
      storeState = {
        styles: {
          styles: [],
          activeStyleId: 'default',
        },
      };
      const result = stylesQuery.getActiveStyle(storeState);
      expect(result).toEqual(null);
    });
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

  it('getLayerIdForNewStyle() should return the layer id for the newly created style', () => {
    storeState = {
      styles: {
        styles: [...storeState.styles],
        layerIdForNewStyle: 'layer-id',
      },
    };
    const result = stylesQuery.getLayerIdForNewStyle(storeState);
    expect(result).toEqual('layer-id');
  });

  it('getLayerNameForNewStyle() should return the layer id for the newly created style', () => {
    storeState = {
      styles: {
        styles: [...storeState.styles],
        layerNameForNewStyle: 'layer-name',
      },
    };
    const result = stylesQuery.getLayerNameForNewStyle(storeState);
    expect(result).toEqual('layer-name');
  });
});
