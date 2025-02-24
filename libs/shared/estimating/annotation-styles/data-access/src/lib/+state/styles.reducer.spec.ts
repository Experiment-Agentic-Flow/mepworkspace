import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LinePatternType, PopupType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import * as stylesActions from './styles.actions';
import { initialState, reducer, StylesState } from './styles.reducer';

describe('styles Reducer', () => {
  const COMPANY_STYLES_MOCK: Style[] = [
    {
      id: 'some-id',
      name: 'some-name',
      pointStyle: CircleStyle.circle,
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
    pointStyle: CircleStyle.circle,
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
    pointStyle: CircleStyle.circle,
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
  const COMPANY_STYLES_MOCK_UNORDERED: Style[] = [
    {
      id: '132556',
      name: 'Rank Z',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: 'Rank A',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: null,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: 'Rank B',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: undefined,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
  ];
  const COMPANY_STYLES_MOCK_ORDERED: Style[] = [
    DEFAULT_COMPANY_STYLE_MOCK,
    {
      id: '132556',
      name: 'Rank A',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: 'Rank B',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: 'Rank Z',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: null,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      name: undefined,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
  ];

  const JOB_STYLES_MOCK = <any>[
    {
      id: 'some-id',
      jobId: 'job-id',
      name: 'some-name',
      pointStyle: CircleStyle.circle,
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
    pointStyle: CircleStyle.circle,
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
    pointStyle: CircleStyle.circle,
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
  const JOB_STYLES_MOCK_UNORDERED: Style[] = [
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank Z',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank A',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: null,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank B',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: undefined,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
  ];
  const JOB_STYLES_MOCK_ORDERED: Style[] = [
    DEFAULT_JOB_STYLE_MOCK,
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank A',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank B',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: 'Rank Z',
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: null,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
    },
    {
      id: '132556',
      jobId: 'job-id',
      name: undefined,
      pointStyle: '',
      strokeWidth: 25,
      highlighterWidth: 8,
      linePattern: LinePatternType.Solid,
      pointSize: 15,
      lineColor: '',
      highlighterColor: '',
      opacity: 1,
      fillColor: 'fill-color',
      pointColor: 'point-color',
      transparency: 0,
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

  describe('stylesEffectsInit', () => {
    it('should set activePopupType to None', () => {
      const action = stylesActions.stylesEffectsInit();
      const result = reducer({ ...initialState, activePopupType: PopupType.None }, action);

      expect(result.activePopupType).toEqual(PopupType.None);
    });
  });

  describe('loadCompanyStyles', () => {
    it('should unset stylesLoaded flag indicating progress', () => {
      const action = stylesActions.loadCompanyStyles({ region: 'US' });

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
      const JOB_ID = 'job-id';

      const action = stylesActions.loadJobStyles({ jobId: JOB_ID, industry: DiscriminatorIndustry.Electrical });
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
    it('should set the company styles with default company style when it is missing', () => {
      const companyStylesIncludingDefaultStyle = [DEFAULT_COMPANY_STYLE_MOCK, ...COMPANY_STYLES_MOCK].sort((a, b) =>
        ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z')
      );

      const action = stylesActions.loadCompanyStylesSuccess({ payload: COMPANY_STYLES_MOCK });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual(companyStylesIncludingDefaultStyle);
    });

    it('should set the company styles when default style already exists', () => {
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
            pointStyle: CircleStyle.circle,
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
            pointStyle: CircleStyle.circle,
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
    it('should set the job styles with default job style when it is missing', () => {
      const jobStylesIncludingDefaultStyle = [DEFAULT_JOB_STYLE_MOCK, ...JOB_STYLES_MOCK].sort((a, b) =>
        ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z')
      );
      const JOB_ID = 'job-id';

      const action = stylesActions.loadJobStylesSuccess({
        payload: JOB_STYLES_MOCK,
        jobId: JOB_ID,
        industry: DiscriminatorIndustry.Electrical,
      });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(jobStylesIncludingDefaultStyle);
    });

    it('should set the job styles when default style already exists', () => {
      const jobStylesIncludingDefaultStyle = [JOB_STYLE_WITH_DEFAULT_NAME_MOCK, ...JOB_STYLES_MOCK];
      const jobStylesIncludingDoubleDefaultStyle = [DEFAULT_JOB_STYLE_MOCK, ...jobStylesIncludingDefaultStyle];
      const JOB_ID = 'job-id';

      const action = stylesActions.loadJobStylesSuccess({
        payload: jobStylesIncludingDefaultStyle,
        jobId: JOB_ID,
        industry: DiscriminatorIndustry.Electrical,
      });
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
            pointStyle: CircleStyle.circle,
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
            pointStyle: CircleStyle.circle,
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
        const JOB_ID = 'job-id';

        const action = stylesActions.loadJobStylesSuccess({
          payload: JOB_STYLES_WITH_CUSTOM_TRANSPARENCY_MOCK,
          jobId: JOB_ID,
          industry: DiscriminatorIndustry.Electrical,
        });
        const result: StylesState = reducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.jobStyles).toEqual(JOB_STYLES_WITH_CUSTOM_OPACITY_MOCK);
        expect(result.jobStyles[0].opacity).toEqual(testCase.expectedOpacity);
      });
    });

    it('should order job styles based on the style name', () => {
      const JOB_ID = 'job-id';
      const action = stylesActions.loadJobStylesSuccess({
        payload: JOB_STYLES_MOCK_UNORDERED,
        jobId: JOB_ID,
        industry: DiscriminatorIndustry.Electrical,
      });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(JOB_STYLES_MOCK_ORDERED);
    });
  });

  describe('copyCompanyStylesToJobSuccess', () => {
    it('should copy the company styles to job', () => {
      const jobStylesIncludingDefaultStyle = [DEFAULT_JOB_STYLE_MOCK, ...JOB_STYLES_MOCK].sort((a, b) =>
        ((a && a.name) || 'Z').localeCompare((b && b.name) || 'Z')
      );

      const action = stylesActions.copyCompanyStylesToJobSuccess({ styles: JOB_STYLES_MOCK, stylesMap: {} });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(jobStylesIncludingDefaultStyle);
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
    [
      { initialActivePopupTypeValue: PopupType.None, expectedPopupTypeValue: PopupType.CreateStyleDialog },
      { initialActivePopupTypeValue: PopupType.CreateStyleDialog, expectedPopupTypeValue: PopupType.None },
    ].forEach((testcase) => {
      it(`should set activePopupType to ${testcase.expectedPopupTypeValue}`, () => {
        const action = stylesActions.toggleCreateStyleDialog();

        initialState.activePopupType = testcase.initialActivePopupTypeValue;
        const result: StylesState = reducer(initialState, action);

        expect(result.activePopupType).toBe(testcase.expectedPopupTypeValue);
        expect(result.layerIdForNewStyle).toBe(null);
        expect(result.layerNameForNewStyle).toBe(null);
      });
    });
  });

  describe('toggleAddCompanyStylesDialog', () => {
    [
      { initialActivePopupTypeValue: PopupType.None, expectedPopupTypeValue: PopupType.AddStyleDialog },
      { initialActivePopupTypeValue: PopupType.AddStyleDialog, expectedPopupTypeValue: PopupType.None },
    ].forEach((testcase) => {
      it(`should set activePopupType to ${testcase.expectedPopupTypeValue}`, () => {
        const action = stylesActions.toggleAddCompanyStylesDialog();

        initialState.activePopupType = testcase.initialActivePopupTypeValue;
        const result: StylesState = reducer(initialState, action);

        expect(result.activePopupType).toBe(testcase.expectedPopupTypeValue);
      });
    });
  });

  describe('toggleCreateStyleForLayerDialog', () => {
    [
      { initialActivePopupTypeValue: PopupType.None, expectedPopupTypeValue: PopupType.CreateStyleDialog },
      { initialActivePopupTypeValue: PopupType.CreateStyleDialog, expectedPopupTypeValue: PopupType.None },
    ].forEach((testcase) => {
      it(`should set activePopupType to  ${testcase.expectedPopupTypeValue}, layerId and layerName for new style`, () => {
        const action = stylesActions.toggleCreateStyleForLayerDialog({
          layerId: 'layer-id',
          layerName: 'layer-name',
        });

        initialState.activePopupType = testcase.initialActivePopupTypeValue;
        const result: StylesState = reducer(initialState, action);

        expect(result.activePopupType).toBe(testcase.expectedPopupTypeValue);
        expect(result.layerIdForNewStyle).toEqual('layer-id');
        expect(result.layerNameForNewStyle).toEqual('layer-name');
      });
    });
  });

  describe('forceClosePopupDialogs', () => {
    it('should set activePopupType to None', () => {
      const action = stylesActions.forceClosePopupDialogs();

      initialState.activePopupType = PopupType.CreateStyleDialog;
      const result: StylesState = reducer(initialState, action);

      expect(result.activePopupType).toBe(PopupType.None);
    });
  });

  describe('createCompanyStyle', () => {
    it('should set isStyleSaving to true', () => {
      const action = stylesActions.createCompanyStyle({ style: COMPANY_STYLES_MOCK[0] });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('createJobStyle', () => {
    it('should set isStyleSaving to true', () => {
      const action = stylesActions.createJobStyle({ style: JOB_STYLES_MOCK[0] });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('createCompanyStyleSuccess', () => {
    it('should set company styles payload and isStyleSaving to true', () => {
      const action = stylesActions.createCompanyStyleSuccess({ style: COMPANY_STYLES_MOCK[0] });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual(COMPANY_STYLES_MOCK);
      expect(result.jobStyles).toEqual([]);
      expect(result.activePopupType).toBe(PopupType.None);
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity for new company style', () => {
      const mockPayload: Style = <any>{
        id: 'style-id',
        name: 'name',
        transparency: 20,
        opacity: 0.8,
      };
      const action = stylesActions.createCompanyStyleSuccess({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([mockPayload]);
      expect(result.jobStyles).toEqual([]);
    });
  });

  describe('createJobStyleSuccess', () => {
    it('should set job styles payload and isStyleSaving to true', () => {
      const action = stylesActions.createJobStyleSuccess({ style: JOB_STYLES_MOCK[0] });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(JOB_STYLES_MOCK);
      expect(result.companyStyles).toEqual([]);
      expect(result.activePopupType).toBe(PopupType.None);
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity for new job style', () => {
      const mockPayload: Style = <any>{
        id: 'style-id',
        jobId: 'job-id',
        name: 'name',
        transparency: 20,
        opacity: 0.8,
      };
      const action = stylesActions.createJobStyleSuccess({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([mockPayload]);
      expect(result.companyStyles).toEqual([]);
    });
  });

  describe('createCompanyStylesError', () => {
    it('should set isStyleSaving to false when creation of company styles has errors', () => {
      const action = stylesActions.createCompanyStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('createJobStylesError', () => {
    it('should set isStyleSaving to false when creation of job styles has errors', () => {
      const action = stylesActions.createJobStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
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
      expect(result.activePopupType).toBe(PopupType.None);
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
      expect(result.activePopupType).toBe(PopupType.None);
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

  describe('editCompanyStyle', () => {
    it('should set isStyleSaving to true', () => {
      const mockPayload: Style = <any>{ id: 'Test12', name: 'Test' };
      const action = stylesActions.editCompanyStyle({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('editJobStyle', () => {
    it('should set isStyleSaving to true', () => {
      const mockPayload: Style = <any>{ id: 'id', jobId: 'job-id', name: 'Test' };
      const action = stylesActions.editJobStyle({ style: mockPayload });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.isStyleSaving).toBeTruthy();
    });
  });

  describe('editCompanyStyleSuccess', () => {
    it('should set styles payload and isStyleSaving to true', () => {
      const state = {
        companyStyles: [
          { id: 'Test12', name: 'style' },
          { id: 'Test123', name: 'style2' },
        ],
      };
      const mockPayload: Style = <any>{ style: { id: 132557, name: 'Test' } };
      const result = reducer(<any>state, stylesActions.editCompanyStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.activePopupType).toBe(PopupType.None);
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity when editing style', () => {
      const state = {
        companyStyles: [{ id: 12345, name: 'style', transparency: 50, opacity: 0.5 }],
      };
      const mockPayload: Style = <any>{ id: 12345, name: 'Test edit', transparency: 70 };
      const expectedResult: Style = <any>{ id: 12345, name: 'Test edit', transparency: 70, opacity: 0.3 };
      const result = reducer(<any>state, stylesActions.editCompanyStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([expectedResult]);
    });
  });

  describe('editJobStyleSuccess', () => {
    it('should set styles payload and isStyleSaving to true', () => {
      const state = {
        jobStyles: [
          { id: 'Test12', jobId: 'job-id-1', name: 'style' },
          { id: 'Test123', jobId: 'job-id-2', name: 'style2' },
        ],
      };
      const mockPayload: Style = <any>{ style: { id: 132557, name: 'Test' } };
      const result = reducer(<any>state, stylesActions.editJobStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.activePopupType).toBe(PopupType.None);
      expect(result.isStyleSaving).toBeFalsy();
    });

    it('should set opacity when editing style', () => {
      const state = {
        jobStyles: [{ id: 12345, jobId: 'job-id', name: 'style', transparency: 50, opacity: 0.5 }],
      };
      const mockPayload: Style = <any>{ id: 12345, jobId: 'job-id', name: 'Test edit', transparency: 70 };
      const expectedResult: Style = <any>{
        id: 12345,
        jobId: 'job-id',
        name: 'Test edit',
        transparency: 70,
        opacity: 0.3,
      };
      const result = reducer(<any>state, stylesActions.editJobStyleSuccess({ style: mockPayload }));

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([expectedResult]);
    });
  });

  describe('editCompanyStylesError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.editCompanyStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.companyStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('editJobStylesError', () => {
    it('should set isStyleSaving to false', () => {
      const action = stylesActions.editJobStyleError();
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([]);
      expect(result.isStyleSaving).toBeFalsy();
    });
  });

  describe('deleteCompanyStyleSuccess', () => {
    it('should delete a company style', () => {
      const COMPANY_STYLE_ID_TO_DELETE = 'some-id';
      const action = stylesActions.deleteCompanyStyleSuccess({ styleId: COMPANY_STYLE_ID_TO_DELETE });
      const state = { ...initialState, companyStyles: COMPANY_STYLES_MOCK };
      const expectedCompanyStyles = COMPANY_STYLES_MOCK.filter((style) => style.id !== COMPANY_STYLE_ID_TO_DELETE);

      const result: StylesState = reducer(state, action);

      expect(result).toBeDefined();
      expect(result.selectedStyleId).toBeNull();
      expect(result.companyStyles).toEqual(expectedCompanyStyles);
    });
  });

  describe('deleteJobStyleSuccess', () => {
    it('should delete a job style', () => {
      const JOB_STYLE_ID_TO_DELETE = 'some-id';
      const action = stylesActions.deleteJobStyleSuccess({ styleId: JOB_STYLE_ID_TO_DELETE });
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

  describe('addCompanyStylesToJobSuccess', () => {
    it('should set job styles payload and stylesLoaded to true', () => {
      const action = stylesActions.addCompanyStylesToJobSuccess({ styles: JOB_STYLES_MOCK });

      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual(JOB_STYLES_MOCK);
      expect(result.activePopupType).toBe(PopupType.None);
      expect(result.stylesLoaded).toBeTruthy();
    });

    it('should set opacity for new job styles', () => {
      const mockPayload: Style = <any>{
        id: 'style-id',
        jobId: 'job-id',
        name: 'name',
        transparency: 20,
        opacity: 0.8,
      };
      const action = stylesActions.addCompanyStylesToJobSuccess({ styles: [mockPayload] });
      const result: StylesState = reducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.jobStyles).toEqual([mockPayload]);
    });
  });
});
