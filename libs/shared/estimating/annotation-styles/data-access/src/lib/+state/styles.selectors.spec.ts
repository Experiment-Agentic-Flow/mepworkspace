import {
  DEFAULT_STYLE_ID,
  DEFAULT_STYLE_NAME,
  LinePatternType,
  PopupType,
  Style,
} from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { initialState, StylesPartialState } from './styles.reducer';
import { stylesQuery } from './styles.selectors';

describe('Styles Selectors', () => {
  let storeState: StylesPartialState;

  const DEFAULT_COMPANY_STYLE: Style = {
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
  };

  const COMPANY_STYLES_MOCK: Style[] = [
    DEFAULT_COMPANY_STYLE,
    {
      id: '1',
      name: 'test',
      pointStyle: CircleStyle.circle,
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
    {
      id: '0',
      name: '',
      pointStyle: CircleStyle.circle,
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
    {
      id: '2',
      name: '',
      pointStyle: CircleStyle.circle,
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

  const DEFAULT_JOB_STYLE_MOCK = {
    id: 'default',
    jobId: 'job-id',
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
  };
  const JOB_STYLES_MOCK = [
    DEFAULT_JOB_STYLE_MOCK,
    {
      id: '1',
      jobId: 'job-id',
      name: 'test',
      pointStyle: CircleStyle.circle,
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
    {
      id: '0',
      jobId: 'job-id',
      name: '',
      pointStyle: CircleStyle.circle,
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
    {
      id: '2',
      jobId: 'job-id',
      name: '',
      pointStyle: CircleStyle.circle,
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

  describe('Styles Selectors', () => {
    it('isStylesLoading() should return true when loading completed', () => {
      storeState = {
        styles: {
          ...initialState,
          stylesLoaded: true,
        },
      };
      const result = stylesQuery.isStylesLoaded(storeState);
      expect(result).toEqual(true);
    });

    it('getCompanyStyles() should return company styles', () => {
      storeState = {
        styles: {
          ...initialState,
          companyStyles: COMPANY_STYLES_MOCK,
        },
      };

      const result = stylesQuery.getCompanyStyles(storeState);
      expect(result).toEqual(COMPANY_STYLES_MOCK);
    });

    it('getJobStyles() should return job styles', () => {
      storeState = {
        styles: {
          ...initialState,
          jobStyles: JOB_STYLES_MOCK,
        },
      };

      const result = stylesQuery.getJobStyles(storeState);
      expect(result).toEqual(JOB_STYLES_MOCK);
    });

    it('isStyleSaving() should return true when saving', () => {
      storeState = {
        styles: {
          ...initialState,
          isStyleSaving: true,
        },
      };
      const result = stylesQuery.isStyleSaving(storeState);
      expect(result).toEqual(true);
    });

    it('activePopupType() should return the CreateStyleDialog when set', () => {
      storeState = {
        styles: {
          ...initialState,
          activePopupType: PopupType.CreateStyleDialog,
        },
      };
      const result = stylesQuery.activePopupType(storeState);
      expect(result).toEqual(PopupType.CreateStyleDialog);
    });

    describe('getActiveStyleId()', () => {
      it('should return the selected job style id', () => {
        storeState = {
          styles: {
            ...initialState,
            jobStyles: [
              {
                id: 'style-id-1',
                name: 'active-style-name',
              } as Style,
              {
                id: 'style-id-2',
                name: 'other-style-name',
              } as Style,
            ],
            activeStyleName: 'active-style-name',
          },
        };

        const result = stylesQuery.getActiveStyleId(storeState);

        expect(result).toEqual('style-id-1');
      });
    });

    describe('getActiveStyleName()', () => {
      it('should return the active style name from state', () => {
        storeState = {
          styles: {
            ...initialState,
            activeStyleName: 'active-style-name',
          },
        };

        const result = stylesQuery.getActiveStyleName(storeState);

        expect(result).toEqual('active-style-name');
      });
    });

    describe('getActiveStyle()', () => {
      it('should return the default job style object when activeStyleName cannot be found in styles list', () => {
        storeState = {
          styles: {
            ...initialState,
            companyStyles: COMPANY_STYLES_MOCK,
            jobStyles: [
              {
                id: 'style-id-1',
                name: 'style-name-1',
              } as Style,
              {
                id: 'style-id-2',
                name: 'style-name-2',
              } as Style,
              {
                id: DEFAULT_STYLE_ID,
                name: DEFAULT_STYLE_NAME,
              } as Style,
            ],
            activeStyleName: 'active-style-name',
          },
        };

        const result = stylesQuery.getActiveStyle(storeState);

        expect(result).toEqual({
          id: DEFAULT_STYLE_ID,
          name: DEFAULT_STYLE_NAME,
        } as Style);
      });

      it('should return the selected job style object when activeStyleName matches', () => {
        storeState = {
          styles: {
            ...initialState,
            companyStyles: COMPANY_STYLES_MOCK,
            jobStyles: [
              {
                id: 'style-id-1',
                name: 'active-style-name',
              } as Style,
              {
                id: 'style-id-2',
                name: 'other-style-name',
              } as Style,
            ],
            activeStyleName: 'active-style-name',
          },
        };

        const result = stylesQuery.getActiveStyle(storeState);

        expect(result).toEqual({
          id: 'style-id-1',
          name: 'active-style-name',
        } as Style);
      });
    });
  });

  it('getSelectedStyleId() should return selected style id', () => {
    storeState = {
      styles: {
        ...initialState,
        selectedStyleId: '123',
      },
    };
    const result = stylesQuery.getSelectedStyleId(storeState);
    expect(result).toEqual('123');
  });

  it('menuItemDisabled() should return the true when selectedStyleId is null', () => {
    storeState = {
      styles: {
        ...initialState,
        selectedStyleId: null,
      },
    };
    const result = stylesQuery.menuItemDisabled(storeState);
    expect(result).toEqual(true);
  });

  it('getLayerIdForNewStyle() should return the layer id for the newly created style', () => {
    storeState = {
      styles: {
        ...initialState,
        layerIdForNewStyle: 'layer-id',
      },
    };
    const result = stylesQuery.getLayerIdForNewStyle(storeState);
    expect(result).toEqual('layer-id');
  });

  it('getLayerNameForNewStyle() should return the layer id for the newly created style', () => {
    storeState = {
      styles: {
        ...initialState,
        layerNameForNewStyle: 'layer-name',
      },
    };
    const result = stylesQuery.getLayerNameForNewStyle(storeState);
    expect(result).toEqual('layer-name');
  });
});
