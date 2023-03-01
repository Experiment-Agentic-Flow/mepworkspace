import { CIRCLE_STYLES, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import * as stylesActions from './styles.actions';
import { initialState, reducer, StylesState } from './styles.reducer';

describe('styles Reducer', () => {
  beforeEach(() => {});

  describe('loadStylesSuccess', () => {
    it('should set loadstylesSuccess and stylesLoaded to true', () => {
      const mockPayload: Style[] = <any>[
        {
          id: '132556',
          name: 'CUSTOM RANK',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
      ];
      const defaultStyle: Style = {
        id: 'default',
        name: 'Default',
        pointStyle: CIRCLE_STYLES.circle,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        strokeWidth: 3,
        highlighterWidth: 20,
        pointColor: '#084a91',
        fillColor: '#084a91',
        lineColor: '#084a91',
        highlighterColor: '#ffff00',
        transparency: 0,
        opacity: 1,
        industries: []
      };
      const allStyles = [defaultStyle, ...mockPayload].sort((a, b) => ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z'));
      const action = stylesActions.loadStylesSuccess({ payload: mockPayload });
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).toEqual(allStyles);
    });

    it('should not load default style on loadStylesSuccess has style in default style name and stylesLoaded to true', () => {
      const mockPayload: Style[] = <any>[
        {
          id: '132556',
          name: 'CUSTOM RANK',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
        {
          id: 'some-id',
          name: 'Default',
          pointStyle: CIRCLE_STYLES.circle,
          linePattern: LinePatternType.Solid,
          pointSize: 3,
          strokeWidth: 3,
          highlighterWidth: 20,
          pointColor: '#084a91',
          fillColor: '#084a91',
          lineColor: '#084a91',
          highlighterColor: '#ffff00',
          transparency: 0,
        },
      ];
      const defaultStyle: Style = {
        id: 'default',
        name: 'Default',
        pointStyle: CIRCLE_STYLES.circle,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        strokeWidth: 3,
        highlighterWidth: 20,
        pointColor: '#084a91',
        fillColor: '#084a91',
        lineColor: '#084a91',
        highlighterColor: '#ffff00',
        transparency: 0,
      };
      const allStyles = [defaultStyle, ...mockPayload];
      const withoutDefaultStyle = [...mockPayload];
      const action = stylesActions.loadStylesSuccess({ payload: mockPayload });
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).not.toEqual(allStyles);
      expect(result.styles).toEqual(withoutDefaultStyle);
    });

    [
      {
        transparencyValue: null,
        expectedOpacity: 1
      },
      {
        transparencyValue: 110,
        expectedOpacity: 1
      },
      {
        transparencyValue: -50,
        expectedOpacity: 1
      },
      {
        transparencyValue: 60,
        expectedOpacity: 0.40
      },
    ].forEach((testCase) => {
      it('should set the correct opacity value', () => {
        const mockPayload: Style[] = <any>[
          {
            id: 'some-id',
            name: 'Default',
            pointStyle: CIRCLE_STYLES.circle,
            linePattern: LinePatternType.Solid,
            pointSize: 3,
            strokeWidth: 3,
            highlighterWidth: 20,
            pointColor: '#084a91',
            fillColor: '#084a91',
            lineColor: '#084a91',
            highlighterColor: '#ffff00',
            transparency: testCase.transparencyValue,
          },
        ];
        const action = stylesActions.loadStylesSuccess({ payload: mockPayload });
        const result: StylesState = reducer(initialState, action);
        expect(result).toBeDefined();
        expect(result.styles).toEqual(mockPayload);
        expect(result.styles[0].opacity).toEqual(testCase.expectedOpacity);
      });
    });

    it('should order styles based on the style name', () => {
      const mockPayload: Style[] = <any>[
        {
          id: '132556',
          name: 'Rank Z',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
        {
          id: '132556',
          name: 'Rank A',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
        {
          id: '132556',
          name: null,
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
        {
          id: '132556',
          name: 'Rank B',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
        {
          id: '132556',
          name: undefined,
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
        },
      ];

      const defaultStyle: Style = {
        id: 'default',
        name: 'Default',
        pointStyle: CIRCLE_STYLES.circle,
        linePattern: LinePatternType.Solid,
        pointSize: 3,
        strokeWidth: 3,
        highlighterWidth: 20,
        pointColor: '#084a91',
        fillColor: '#084a91',
        lineColor: '#084a91',
        highlighterColor: '#ffff00',
        transparency: 0,
        opacity: 1,
        industries: []
      };

      const expectedStyles: Style[] = <any>[
        defaultStyle,
        {
          id: '132556',
          name: 'Rank A',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
          opacity: 1,
        },
        {
          id: '132556',
          name: 'Rank B',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
          opacity: 1,
        },
        {
          id: '132556',
          name: 'Rank Z',
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
          opacity: 1,
        },
        {
          id: '132556',
          name: null,
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
          opacity: 1,
        },
        {
          id: '132556',
          name: undefined,
          pointStyle: '',
          strokeWidth: 25,
          highlighterWidth: 8,
          linePattern: 'Solid',
          pointSize: 15,
          lineColor: '',
          highlighterColor: '',
          opacity: 1,
        },
      ];
      const action = stylesActions.loadStylesSuccess({ payload: mockPayload });
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).toEqual(expectedStyles);
    })
  });

  describe('loadStylesError', () => {
    it('should set loadStylesError to false', () => {
      const action = stylesActions.loadStylesError();
      const result: StylesState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.styles).toEqual([]);
      expect(result.error).toBeTruthy();
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);
      expect(result).toBe(initialState);
    });
  });

  describe('toggleCreateStyleDialog', () => {
    it('should set popupVisible to true', () => {
      const action = stylesActions.toggleCreateStyleDialog({ payload: true });
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeTruthy();
      expect(result.layerIdForNewStyle).toBe(null);
      expect(result.layerNameForNewStyle).toBe(null);
    });

    it('should set popupVisible to false', () => {
      const action = stylesActions.toggleCreateStyleDialog({ payload: false });
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeFalsy();
      expect(result.layerIdForNewStyle).toBe(null);
      expect(result.layerNameForNewStyle).toBe(null);
    });
  });

  describe('toggleCreateStyleForLayerDialog', () => {
    it('should set popupVisible to true, layerId and layerName for new style', () => {
      const action = stylesActions.toggleCreateStyleForLayerDialog({
        layerId: 'layer-id',
        layerName: 'layer-name',
        toggleDialog: true,
      });
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeTruthy();
      expect(result.layerIdForNewStyle).toEqual('layer-id');
      expect(result.layerNameForNewStyle).toEqual('layer-name');
    });

    it('should set popupVisible to false', () => {
      const action = stylesActions.toggleCreateStyleForLayerDialog({
        layerId: 'layer-id',
        layerName: 'layer-name',
        toggleDialog: false,
      });
      const result: StylesState = reducer(initialState, action);

      expect(result.popupVisible).toBeFalsy();
      expect(result.layerIdForNewStyle).toEqual('layer-id');
      expect(result.layerNameForNewStyle).toEqual('layer-name');
    });
  });

  describe('createStyle', () => {
    it('should set isStyleSaving to true', () => {
      const mockPayload: Style = <any>{ id: 132557, name: 'test 1' };
      const action = stylesActions.createStyle({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('createStyleSuccess', () => {
    it('should set styles payload and isStyleSaving to true', () => {
      const mockPayload: Style = <any>{ id: 132557, name: '1/39 = 1' };
      const expectedPayload: Style = <any>{ id: 132557, name: '1/39 = 1', opacity: 1 };
      const action = stylesActions.createStyleSuccess({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([mockPayload]);
      expect(result.popupVisible).toBeFalsy();
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity for new style', () => {
      const mockPayload: Style = <any>{ id: 132557, name: 'new style', transparency: 20 };
      const expectedResult: Style = <any>{ id: 132557, name: 'new style', transparency: 20, opacity: 0.80 };
      const action = stylesActions.createStyleSuccess({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([expectedResult]);
    });
  });

  describe('createStylesError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.createStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('createStyleForNewLayerSuccess', () => {
    it('should set styles payload and isStyleSaving to true, reset layerId and layerName', () => {
      const mockPayload: Style = <any>{ id: 132557, name: '1/39 = 1' };
      const expectedPayload: Style = <any>{ id: 132557, name: '1/39 = 1', opacity: 1 };
      const action = stylesActions.createStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([expectedPayload]);
      expect(result.popupVisible).toBeFalsy();
      expect(result.isStyleSaving).toBeFalsy();
      expect(result.layerIdForNewStyle).toBe(null);
      expect(result.layerNameForNewStyle).toBe(null);
    });

    it('should set opacity for new style', () => {
      const mockPayload: Style = <any>{ id: 132557, name: 'test', transparency: 20 };
      const expectedResult: Style = <any>{ id: 132557, name: 'test', transparency: 20, opacity: 0.80 };
      const action = stylesActions.createStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([expectedResult]);
    });
  });

  describe('createStyleForNewLayerError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.createStyleForNewLayerError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('setSelectedStyle', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.setSelectedStyle({ styleId: 'id-123' });
      const result: StylesState = reducer(initialState, action);

      expect(result.selectedStyleId).toEqual('id-123');
    });
  });

  describe('clearSelectedStyle', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.clearSelectedStyle();
      const result: StylesState = reducer(initialState, action);

      expect(result.selectedStyleId).toBeNull();
    });
  });

  describe('editStyle', () => {
    it('should set isStyleSaving to true', () => {
      const mockPayload: Style = <any>{ id: 'Test12', name: 'Test' };
      const action = stylesActions.editStyle({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('editStyleSuccess', () => {
    it('should set styles payload and isStyleSaving to true', () => {
      const state = {
        styles: [
          { id: 'Test12', name: 'style' },
          { id: 'Test123', name: 'style2' },
        ],
      };
      const mockPayload: Style = <any>{ style: { id: 132557, name: 'Test' } };
      const result = reducer(<any>state, stylesActions.editStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.popupVisible).toBeFalsy();
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity when editing style', () => {
      const state = {
        styles: [
          { id: 12345, name: 'style', transparency: 50, opacity: 0.50 },
        ],
      };
      const mockPayload: Style = <any>{ id: 12345, name: 'Test edit',transparency: 70  };
      const expectedResult: Style = <any>{ id: 12345, name: 'Test edit',transparency: 70, opacity: 0.30 };
      const result = reducer(<any>state, stylesActions.editStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.styles).toEqual([expectedResult]);
    });
  });

  describe('editStylesError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.editStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.styles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('deleteStyleSuccess', () => {
    it('should clear the selected', () => {
      const action = stylesActions.deleteStyleSuccess({ styleId: 'test-id' });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.selectedStyleId).toBeNull();
      expect(result.styles).toEqual(result.styles.filter((x) => x.id !== 'test-id'));
    });

    it('should remove a style id in the list of styles', () => {
      const initialState: StylesState = <any>{
        styles: [
          { name: 'Style1', id: '1111' },
          { name: 'Style2', id: '2222' },
        ],
      };
      const initialAction = stylesActions.deleteStyleSuccess({ styleId: '1111' });
      const newState: StylesState = reducer(initialState, initialAction);

      expect(newState.styles.length).toBe(1);
      expect(newState.selectedStyleId).toBeNull();
    });
  });

  it('setSelectedStyle should set the selected style id', () => {
    const action = stylesActions.setSelectedStyle({ styleId: '1' });
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.selectedStyleId).toEqual('1');
  });

  it('setActiveStyle should set the activeStyleId', () => {
    const action = stylesActions.setActiveStyle({ styleId: '1' });
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('1');
  });

  it('resetActiveStyle should set the activeStyleId', () => {
    const initialState: StylesState = <any>{
      styles: [
        { name: 'Default', id: 'default-style-id' },
        { name: 'Style2', id: '2222' },
      ],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default-style-id');
  });

  it('resetActiveStyle should set the default style as activeStyle', () => {
    const initialState: StylesState = <any>{
      styles: [
        { name: 'Style 1', id: '1111' },
        { name: 'Style 2', id: '2222' },
      ],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default');
  });

  it('resetActiveStyle should set activeStyleId = "default" if styles are empty', () => {
    const initialState: StylesState = <any>{
      styles: [],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default');
  });
});
