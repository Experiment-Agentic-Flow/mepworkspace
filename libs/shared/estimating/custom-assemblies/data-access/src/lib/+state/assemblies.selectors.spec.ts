import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ContentList,
  ItemSourceType,
  ListCategories,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ASSEMBLIES_FEATURE_KEY, AssembliesPartialState, initialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('Assemblies Selectors', () => {
  let storeState: AssembliesPartialState;

  beforeEach(() => {
    storeState = {
      assemblies: { ...initialState },
    };
  });

  describe('getSelectedCategories()', () => {
    it('should return the selected categories', () => {
      const expectedSelectedCategories = null;

      const result = assembliesQuery.getSelectedCategories(storeState);

      expect(result).toEqual(expectedSelectedCategories);
    });

    it('should return the selected categories array', () => {
      const expectedSelectedCategories: ListCategories = { rootIdentifier: '123' };
      storeState.assemblies.selectedCategories = expectedSelectedCategories;
      const result = assembliesQuery.getSelectedCategories(storeState);

      expect(result).toEqual(expectedSelectedCategories);
    });
  });

  describe('getTrackingAssemblyItems()', () => {
    it('should return the default tracking assembly items', () => {
      const trackingAssemblyItems = [];

      const result = assembliesQuery.getTrackingAssemblyItems(storeState);

      expect(result).toEqual(trackingAssemblyItems);
    });

    it('should return the selected categories array', () => {
      const trackingAssemblyItems = [
        {
          id: '1',
          itemDescription: 'Item 1',
          quantity: 2,
          price: 10,
          sourceId: '123456',
          source: ItemSourceType.Topaz,
          calculationBase: CalculationBaseType.Count,
          measureType: MeasureType.Count,
          frequency: 1,
          size: '2x2',
          labor: 1,
          priceUnit: 1,
          laborUnit: 1,
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
        },
      ];
      storeState.assemblies.trackingAssemblyItems = trackingAssemblyItems;
      const result = assembliesQuery.getTrackingAssemblyItems(storeState);

      expect(result).toEqual(trackingAssemblyItems);
    });
  });

  it("getAssemblyItems() should return the 'assemblyItems' array", () => {
    const items: AssemblyItemUi[] = [
      {
        id: '1',
        itemDescription: 'Item 1',
        quantity: 2,
        price: 10,
        sourceId: '123456',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        frequency: 1,
        size: '2x2',
        labor: 1,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
      {
        id: '2',
        itemDescription: 'Item 2',
        quantity: 3,
        price: 20,
        sourceId: '12345',
        source: 'contentlistmanager',
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        frequency: 1,
        size: '4x4',
        labor: 1,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    ];
    storeState.assemblies.assemblyItems = items;
    const result = assembliesQuery.getAssemblyItems(storeState);

    expect(result).toEqual(items);
  });

  describe('getSearchForItemsFailedStatus()', () => {
    it(`should return the initial 'getAssemblyItemsLoadedStatus' status`, () => {
      const result = assembliesQuery.getSearchForItemsFailedStatus(storeState);

      expect(result).toBeFalsy();
    });

    [true, false].forEach((value) => {
      it('should return the getAssemblyItemsLoadedStatus value', () => {
        storeState.assemblies.searchForItemsFailed = value;
        const result = assembliesQuery.getSearchForItemsFailedStatus(storeState);

        expect(result).toEqual(value);
      });
    });
  });

  it("getSelectedList should return the 'selectedList'", () => {
    const expectedItem = { id: '1234', description: 'List1' } as ContentList;
    storeState.assemblies.selectedList = expectedItem;

    const result = assembliesQuery.getSelectedList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedAssembly should return the 'selectedAssembly'", () => {
    const expectedItem = { id: '123456' } as Assembly;
    storeState.assemblies.selectedAssembly = expectedItem;

    const result = assembliesQuery.getSelectedAssembly(storeState);

    expect(result).toEqual(expectedItem);
  });

   it("getAssemblyOrchestrationRequest should return the assembly Orchestration Request", () => {
    const expected = <any>{assemblyId: "12345"};
    storeState.assemblies.assemblyOrchestrationRequest = expected;

    const result = assembliesQuery.getAssemblyOrchestrationRequest(storeState);

    expect(result).toEqual(expected);
  });

  it("getError should return the 'error'", () => {
    const expectedItem = {};
    storeState.assemblies.error = {};

    const result = assembliesQuery.getError(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSaveListStatus should return the 'error'", () => {
    const expectedItem = ListStatusMode.Pending;
    storeState.assemblies.saveListStatus = ListStatusMode.Pending;

    const result = assembliesQuery.getSaveListStatus(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible'", () => {
    const expectedItem = true;
    storeState.assemblies.isSpinnerVisible = expectedItem;

    const result = assembliesQuery.getIsSpinnerVisible(storeState);

    expect(result).toEqual(expectedItem);
  });

  describe('getAllAssemblies()', () => {
    it("should return the initial 'assemblies' array", () => {
      const expectedAssemblies = [];

      const result = assembliesQuery.getAllAssemblies(storeState);

      expect(result).toEqual(expectedAssemblies);
    });

    it("should return the 'assemblies' array", () => {
      const expectedAssemblies = [
        { id: '851826', description: 'Drum Assembly' },
        { id: '476952', description: 'Cable Assembly' },
      ] as Assembly[];
      storeState.assemblies.assemblies = expectedAssemblies;
      const result = assembliesQuery.getAllAssemblies(storeState);

      expect(result).toEqual(expectedAssemblies);
    });
  });

  describe('getAssembliesLoadedStatus()', () => {
    it("should return the initial 'getAssembliesLoadedStatus' status", () => {
      const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

      expect(result).toBeFalsy();
    });

    [true, false].forEach((value) => {
      it(`should return the 'getAssembliesLoadedStatus' value`, () => {
        storeState.assemblies.assembliesLoaded = value;
        const result = assembliesQuery.getAssembliesLoadedStatus(storeState);

        expect(result).toEqual(value);
      });
    });
  });

  describe('getSplitterConfigurations', () => {
    it('should get splitter configuration for Assemblies', () => {
      const expected: SplitterConfig = {
        name: 'Assemblies',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [],
          },
        ],
      };

      storeState[ASSEMBLIES_FEATURE_KEY].splitterConfigurations = [expected];
      const result = assembliesQuery.getSplitterConfigurationForAssemblies(storeState);

      expect(result).toEqual(expected);
    });

    it('should get splitter configuration for AssemblyBuilder', () => {
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      storeState[ASSEMBLIES_FEATURE_KEY].splitterConfigurations = [expected];
      const result = assembliesQuery.getSplitterConfigurationForAssemblyBuilder(storeState);

      expect(result).toEqual(expected);
    });
  });

  it("getIsOrderedContentShown should return 'showOrderedContent' value", () => {
    storeState[ASSEMBLIES_FEATURE_KEY].showOrderedContent = true;

    const result = assembliesQuery.getIsOrderedContentShown(storeState);

    expect(result).toBeTruthy();
  });
  
  describe('getAISchedules()', () => {
    it('should return the initial AI schedules array', () => {
      const expected = [];

      const result = assembliesQuery.getAISchedules(storeState);

      expect(result).toEqual(expected);
    });

    it('should return the AI schedules array', () => {
      const expected = [{ id: '1', scheduleName: 'Schedule 1' }, { id: '2', scheduleName: 'Schedule 2' }];
      storeState[ASSEMBLIES_FEATURE_KEY].aiSchedules = <any>expected;
      
      const result = assembliesQuery.getAISchedules(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('getShowAISchedulesPreviewPanel()', () => {
    it('should return the initial show AI schedules preview panel value', () => {
      const result = assembliesQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeFalsy();
    });

    it('should return the show AI schedules preview panel value', () => {
      storeState[ASSEMBLIES_FEATURE_KEY].showAISchedulesPreviewPanel = true;
      
      const result = assembliesQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeTruthy();
    });
  });
});
