import { CIRCLE_STYLES, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import * as stylesActions from './styles.actions';
import { initialState, reducer, StylesState } from './styles.reducer';

describe('styles Reducer', () => {
  beforeEach(() => {});

  const COMPANY_STYLES_MOCK = <any>[
    {
      id: 'some-id',
      name: 'some-name',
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
    },
  ];
  const DEFAULT_COMPANY_STYLE_MOCK: Style = {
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
    industries: [],
  };
  const COMPANY_STYLE_WITH_DEFAULT_NAME_MOCK: Style = {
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
    opacity: 1,
  };
  const COMPANY_STYLES_MOCK_UNORDERED = <any>[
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
  const COMPANY_STYLES_MOCK_ORDERED: Style[] = <any>[
    DEFAULT_COMPANY_STYLE_MOCK,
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

  const JOB_STYLES_MOCK = <any>[
    {
      id: 'some-id',
      jobId: 'job-id',
      name: 'some-name',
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
    },
  ];
  const DEFAULT_JOB_STYLE_MOCK: Style = {
    id: 'default',
    jobId: 'default',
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
    industries: [],
  };
  const JOB_STYLE_WITH_DEFAULT_NAME_MOCK: Style = {
    id: 'some-id',
    jobId: 'job-id',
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
  };
  const JOB_STYLES_MOCK_UNORDERED = <any>[
    {
      id: '132556',
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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
  const JOB_STYLES_MOCK_ORDERED: Style[] = <any>[
    DEFAULT_JOB_STYLE_MOCK,
    {
      id: '132556',
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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
      jobId: 'job-id',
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

  const TRANSPARENCY_TO_OPACITY_TEST_CASES = [
    {
      transparencyValue: null,
      expectedOpacity: 1,
    },
    {
      transparencyValue: 110,
      expectedOpacity: 1,
    },
    {
      transparencyValue: -50,
      expectedOpacity: 1,
    },
    {
      transparencyValue: 60,
      expectedOpacity: 0.4,
    },
  ];

  describe('loadCompanyStyles', () => {
    it('should unset stylesLoaded flag indicating progress', () => {
      const action = stylesActions.loadCompanyStyles();

      const stateWithStylesAlreadyLoaded = { ...initialState, stylesLoaded: true };
      const stateIndicatingProgress = { ...initialState, stylesLoaded: false };
      const result = reducer(stateWithStylesAlreadyLoaded, action);

      expect(result).toEqual(stateIndicatingProgress);
    });
  });

  describe('loadJobStyles', () => {
    it('should unset stylesLoaded flag indicating progress', () => {
      const stateWithStylesAlreadyLoaded = { ...initialState, stylesLoaded: true };
      const stateIndicatingProgress = { ...initialState, stylesLoaded: false };

      const action = stylesActions.loadJobStyles({ jobId: 'job-id' });
      const result = reducer(stateWithStylesAlreadyLoaded, action);

      expect(result).toEqual(stateIndicatingProgress);
    });
  });

  describe('clearJobStyles', () => {
    it('should clear the job styles', () => {
      const stateWithExistingJobStyles = { ...initialState, jobStyles: JOB_STYLES_MOCK };
      const stateWithoutJobStyles = { ...initialState, jobStyles: [] };

      const action = stylesActions.clearJobStyles();
      const result = reducer(stateWithExistingJobStyles, action);

      expect(result).toEqual(stateWithoutJobStyles);
    });
  });

  describe('loadCompanyStylesSuccess', () => {
    it('should set the company styles and active style when default style is missing', () => {
      const companyStylesIncludingDefaultStyle = [DEFAULT_COMPANY_STYLE_MOCK, ...COMPANY_STYLES_MOCK].sort((a, b) =>
        ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z')
      );

      const action = stylesActions.loadCompanyStylesSuccess({ payload: COMPANY_STYLES_MOCK });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual(companyStylesIncludingDefaultStyle);
    });

    it('should set the company styles and active style when default style already exists', () => {
      const companyStylesIncludingDefaultStyle = [COMPANY_STYLE_WITH_DEFAULT_NAME_MOCK, ...COMPANY_STYLES_MOCK];
      const companyStylesIncludingDoubleDefaultStyle = [
        DEFAULT_COMPANY_STYLE_MOCK,
        ...companyStylesIncludingDefaultStyle,
      ];

      const action = stylesActions.loadCompanyStylesSuccess({ payload: companyStylesIncludingDefaultStyle });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).not.toEqual(companyStylesIncludingDoubleDefaultStyle);
      expect(result.companyStyles).toEqual(companyStylesIncludingDefaultStyle);
    });

    TRANSPARENCY_TO_OPACITY_TEST_CASES.forEach((testCase) => {
      it('should set the correct opacity value', () => {
        const COMPANY_STYLES_WITH_CUSTOM_TRANSPARENCY_MOCK: Style[] = <any>[
          {
            id: 'some-id',
            jobId: null,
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
        const COMPANY_STYLES_WITH_CUSTOM_OPACITY_MOCK: Style[] = <any>[
          {
            id: 'some-id',
            jobId: null,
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
            opacity: testCase.expectedOpacity,
          },
        ];
        const action = stylesActions.loadCompanyStylesSuccess({
          payload: COMPANY_STYLES_WITH_CUSTOM_TRANSPARENCY_MOCK,
        });
        const result: StylesState = reducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.companyStyles).toEqual(COMPANY_STYLES_WITH_CUSTOM_OPACITY_MOCK);
        expect(result.companyStyles[0].opacity).toEqual(testCase.expectedOpacity);
      });
    });

    it('should order company styles based on the style name', () => {
      const action = stylesActions.loadCompanyStylesSuccess({ payload: COMPANY_STYLES_MOCK_UNORDERED });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual(COMPANY_STYLES_MOCK_ORDERED);
    });
  });

  describe('loadJobStylesSuccess', () => {
    it('should set the job styles and active style when default style is missing', () => {
      const jobStylesIncludingDefaultStyle = [DEFAULT_JOB_STYLE_MOCK, ...JOB_STYLES_MOCK].sort((a, b) =>
        ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z')
      );

      const action = stylesActions.loadJobStylesSuccess({ payload: JOB_STYLES_MOCK });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(jobStylesIncludingDefaultStyle);
    });

    it('should set the job styles and active style when default style already exists', () => {
      const jobStylesIncludingDefaultStyle = [JOB_STYLE_WITH_DEFAULT_NAME_MOCK, ...JOB_STYLES_MOCK];
      const jobStylesIncludingDoubleDefaultStyle = [DEFAULT_JOB_STYLE_MOCK, ...jobStylesIncludingDefaultStyle];

      const action = stylesActions.loadJobStylesSuccess({ payload: jobStylesIncludingDefaultStyle });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).not.toEqual(jobStylesIncludingDoubleDefaultStyle);
      expect(result.jobStyles).toEqual(jobStylesIncludingDefaultStyle);
    });

    TRANSPARENCY_TO_OPACITY_TEST_CASES.forEach((testCase) => {
      it('should set the correct opacity value', () => {
        const JOB_STYLES_WITH_CUSTOM_TRANSPARENCY_MOCK: Style[] = <any>[
          {
            id: 'some-id',
            jobId: 'job-id',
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
        const JOB_STYLES_WITH_CUSTOM_OPACITY_MOCK: Style[] = <any>[
          {
            id: 'some-id',
            jobId: 'job-id',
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
            opacity: testCase.expectedOpacity,
          },
        ];
        const action = stylesActions.loadJobStylesSuccess({ payload: JOB_STYLES_WITH_CUSTOM_TRANSPARENCY_MOCK });
        const result: StylesState = reducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.jobStyles).toEqual(JOB_STYLES_WITH_CUSTOM_OPACITY_MOCK);
        expect(result.jobStyles[0].opacity).toEqual(testCase.expectedOpacity);
      });
    });

    it('should order job styles based on the style name', () => {
      const action = stylesActions.loadJobStylesSuccess({ payload: JOB_STYLES_MOCK_UNORDERED });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(JOB_STYLES_MOCK_ORDERED);
    });
  });

  describe('loadJobStylesError', () => {
    it('should set styles error', () => {
      const action = stylesActions.loadJobStylesError();

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([]);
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
      const action = stylesActions.createStyle({ style: COMPANY_STYLES_MOCK[0] });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('createStyleSuccess', () => {
    [
      { style: COMPANY_STYLES_MOCK[0], companyStyles: COMPANY_STYLES_MOCK, jobStyles: [] },
      { style: JOB_STYLES_MOCK[0], jobStyles: JOB_STYLES_MOCK, companyStyles: [] },
    ].forEach((createStyleTestCase) =>
      it('should set company/job styles payload and isStyleSaving to true', () => {
        const action = stylesActions.createStyleSuccess({ style: createStyleTestCase.style });

        const result: StylesState = reducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.companyStyles).toEqual(createStyleTestCase.companyStyles);
        expect(result.jobStyles).toEqual(createStyleTestCase.jobStyles);
        expect(result.popupVisible).toBeFalsy();
        expect(result.isStyleSaving).toBeFalsy();
      })
    );

    [
      {
        style: <any>{ id: 'style-id', name: 'name', transparency: 20, opacity: 0.8 },
        companyStylesOutput: [<any>{ id: 'style-id', name: 'name', transparency: 20, opacity: 0.8 }],
        jobStylesOutput: [],
      },
      {
        style: <any>{ id: 'style-id', jobId: 'job-id', name: 'name', transparency: 20, opacity: 0.8 },
        jobStylesOutput: [<any>{ id: 'style-id', jobId: 'job-id', name: 'name', transparency: 20, opacity: 0.8 }],
        companyStylesOutput: [],
      },
    ].forEach((createStyleTestCase) =>
      it('should set opacity for new company/job style', () => {
        const action = stylesActions.createStyleSuccess({ style: createStyleTestCase.style });
        const result: StylesState = reducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.companyStyles).toEqual(createStyleTestCase.companyStylesOutput);
        expect(result.jobStyles).toEqual(createStyleTestCase.jobStylesOutput);
      })
    );
  });

  describe('createStylesError', () => {
    it('should set isStyleSaving to false when creation of company/job styles has errors', () => {
      const action = stylesActions.createStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([]);
      expect(result.jobStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('createCompanyStyleForNewLayerSuccess', () => {
    it('should set company styles payload and isStyleSaving to true, reset layerId and layerName', () => {
      const mockPayload: Style = <any>{ id: 132557, name: '1/39 = 1' };
      const expectedPayload: Style = <any>{ id: 132557, name: '1/39 = 1', opacity: 1 };

      const action = stylesActions.createCompanyStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([expectedPayload]);
      expect(result.popupVisible).toBeFalsy();
      expect(result.isStyleSaving).toBeFalsy();
      expect(result.layerIdForNewStyle).toBe(null);
      expect(result.layerNameForNewStyle).toBe(null);
    });

    it('should set opacity for new company style', () => {
      const mockPayload: Style = <any>{ id: 132557, name: 'test', transparency: 20 };
      const expectedResult: Style = <any>{ id: 132557, name: 'test', transparency: 20, opacity: 0.8 };
      const action = stylesActions.createCompanyStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([expectedResult]);
    });
  });

  describe('createJobStyleForNewLayerSuccess', () => {
    it('should set job styles payload and isStyleSaving to true, reset layerId and layerName', () => {
      const mockPayload: Style = <any>{ id: 132557, name: '1/39 = 1', jobId: 'job-id' };
      const expectedPayload: Style = <any>{ id: 132557, name: '1/39 = 1', opacity: 1, jobId: 'job-id' };

      const action = stylesActions.createJobStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([expectedPayload]);
      expect(result.popupVisible).toBeFalsy();
      expect(result.isStyleSaving).toBeFalsy();
      expect(result.layerIdForNewStyle).toBe(null);
      expect(result.layerNameForNewStyle).toBe(null);
    });

    it('should set opacity for new job style', () => {
      const mockPayload: Style = <any>{ id: 132557, name: 'test', transparency: 20, jobId: 'job-id' };
      const expectedResult: Style = <any>{ id: 132557, name: 'test', transparency: 20, opacity: 0.8, jobId: 'job-id' };
      const action = stylesActions.createJobStyleForNewLayerSuccess({
        style: mockPayload,
        layerId: 'layer-id',
        layerName: 'layer-name',
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([expectedResult]);
    });
  });

  describe('createCompanyStyleForNewLayerError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.createCompanyStyleForNewLayerError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('createJobStyleForNewLayerError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.createJobStyleForNewLayerError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([]);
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
        companyStyles: [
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
        companyStyles: [{ id: 12345, name: 'style', transparency: 50, opacity: 0.5 }],
      };
      const mockPayload: Style = <any>{ id: 12345, name: 'Test edit', transparency: 70 };
      const expectedResult: Style = <any>{ id: 12345, name: 'Test edit', transparency: 70, opacity: 0.3 };
      const result = reducer(<any>state, stylesActions.editStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([expectedResult]);
    });

    [
      {
        style: <any>{ id: 'company-style-id', name: 'New name' },
        companyStylesOutput: [<any>{ id: 'company-style-id', name: 'New name', opacity: 1 }],
        jobStylesOutput: [<any>{ id: 'job-style-id', jobId: 'job-id', name: 'name', opacity: 1 }],
      },
      {
        style: <any>{ id: 'job-style-id', jobId: 'job-id', name: 'New name' },
        companyStylesOutput: [<any>{ id: 'company-style-id', name: 'name', opacity: 1 }],
        jobStylesOutput: [<any>{ id: 'job-style-id', jobId: 'job-id', name: 'New name', opacity: 1 }],
      },
    ].forEach((editStyleTestCase) =>
      it('should edit the company/job style', () => {
        const state = {
          companyStyles: [<any>{ id: 'company-style-id', name: 'name', opacity: 1 }],
          jobStyles: [<any>{ id: 'job-style-id', jobId: 'job-id', name: 'name', opacity: 1 }],
        };
        const result = reducer(<any>state, stylesActions.editStyleSuccess({ style: editStyleTestCase.style }));

        expect(result).toBeDefined();
        expect(result.companyStyles).toEqual(editStyleTestCase.companyStylesOutput);
        expect(result.jobStyles).toEqual(editStyleTestCase.jobStylesOutput);
      })
    );
  });

  describe('editStylesError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.editStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('deleteStyleSuccess', () => {
    it('should delete a company style', () => {
      const COMPANY_STYLE_ID_TO_DELETE = 'some-id';
      const action = stylesActions.deleteStyleSuccess({ styleId: COMPANY_STYLE_ID_TO_DELETE });
      const state = { ...initialState, companyStyles: COMPANY_STYLES_MOCK };
      const expectedCompanyStyles = COMPANY_STYLES_MOCK.filter((style) => style.id !== COMPANY_STYLE_ID_TO_DELETE);

      const result: StylesState = reducer(state, action);

      expect(result).toBeDefined();
      expect(result.selectedStyleId).toBeNull();
      expect(result.companyStyles).toEqual(expectedCompanyStyles);
    });

    it('should delete a job style', () => {
      const JOB_STYLE_ID_TO_DELETE = 'some-id';
      const action = stylesActions.deleteStyleSuccess({ styleId: JOB_STYLE_ID_TO_DELETE });
      const state = { ...initialState, jobStyles: JOB_STYLES_MOCK };
      const expectedJobStyles = JOB_STYLES_MOCK.filter((style) => style.id !== JOB_STYLE_ID_TO_DELETE);

      const result: StylesState = reducer(state, action);

      expect(result).toBeDefined();
      expect(result.selectedStyleId).toBeNull();
      expect(result.jobStyles).toEqual(expectedJobStyles);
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

  it('resetActiveStyle should set the activeStyleId when called from company context', () => {
    const initialState: StylesState = <any>{
      companyStyles: [
        { name: 'Default', id: 'default-style-id' },
        { name: 'Style2', id: '2222' },
      ],
      jobStyles: [],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default-style-id');
  });

  it('resetActiveStyle should set the activeStyleId when called from job context', () => {
    const initialState: StylesState = <any>{
      companyStyles: [],
      jobStyles: [
        { name: 'Default', id: 'default-style-id' },
        { name: 'Style2', id: '2222' },
      ],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default-style-id');
  });

  it('resetActiveStyle should set the default company style as activeStyle when called from company context', () => {
    const initialState: StylesState = <any>{
      companyStyles: [
        { name: 'Style 1', id: '1111' },
        { name: 'Style 2', id: '2222' },
      ],
      jobStyles: [],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default');
  });

  it('resetActiveStyle should set the default job style as activeStyle when called from job context', () => {
    const initialState: StylesState = <any>{
      companyStyles: [],
      jobStyles: [
        { name: 'Style 1', id: '1111', jobId: 'job-id' },
        { name: 'Style 2', id: '2222', jobId: 'job-id' },
      ],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default');
  });

  it('resetActiveStyle should set activeStyleId = "default" if company/job styles are empty', () => {
    const initialState: StylesState = <any>{
      companyStyles: [],
      jobStyles: [],
    };
    const action = stylesActions.resetActiveStyle();
    const result: StylesState = reducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.activeStyleId).toEqual('default');
  });
});
