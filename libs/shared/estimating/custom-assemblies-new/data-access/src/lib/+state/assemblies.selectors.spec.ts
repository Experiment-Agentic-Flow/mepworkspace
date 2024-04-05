import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ItemSourceType,
  ListCategories,
  ListStatusMode,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { ASSEMBLIES_FEATURE_KEY, AssembliesPartialState, initialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('Assemblies Selectors', () => {
  let storeState: AssembliesPartialState;

  beforeEach(() => {
    storeState = {
      assemblies_new: { ...initialState }, // TODO replace with assemblies after flag removal
    };
  });

  describe('getAllLists()', () => {
    it("should return the initial 'lists' array", () => {
      const expectedLists = [];

      const result = assembliesQuery.getAllLists(storeState);

      expect(result).toEqual(expectedLists);
    });

    it("should return the 'lists' array", () => {
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as ContentList[];
      storeState.assemblies_new.lists = expectedLists;
      const result = assembliesQuery.getAllLists(storeState);

      expect(result).toEqual(expectedLists);
    });
  });

  describe('getSelectedCategories()', () => {
    it("should return the selected categories", () => {
      const expectedSelectedCategories = null;

      const result = assembliesQuery.getSelectedCategories(storeState);

      expect(result).toEqual(expectedSelectedCategories);
    });

    it("should return the selected categories array", () => {
      const expectedSelectedCategories: ListCategories = { rootIdentifier: "123" };
      storeState.assemblies_new.selectedCategories = expectedSelectedCategories;
      const result = assembliesQuery.getSelectedCategories(storeState);

      expect(result).toEqual(expectedSelectedCategories);
    });
  });

  describe('getTrackingAssemblyItems()', () => {
    it("should return the default tracking assembly items", () => {
      const trackingAssemblyItems = [];

      const result = assembliesQuery.getTrackingAssemblyItems(storeState);

      expect(result).toEqual(trackingAssemblyItems);
    });

    it("should return the selected categories array", () => {
      const trackingAssemblyItems = [{
        id: '1',
        itemDescription: 'Item 1',
        quantity: 2,
        price: 10,
        sourceId: '123456',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count,
        frequency: 1,
        size: '2x2',
        labor: 1,
        priceUnit: 1,
        laborUnit: 1,
        hasMateria3DImage: false,
      }]
      storeState.assemblies_new.trackingAssemblyItems = trackingAssemblyItems;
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
        frequency: 1,
        size: '2x2',
        labor: 1,
        priceUnit: 1,
        laborUnit: 1,
        hasMateria3DImage: false,
      },
      {
        id: '2',
        itemDescription: 'Item 2',
        quantity: 3,
        price: 20,
        sourceId: '12345',
        source: 'contentlistmanager',
        calculationBase: CalculationBaseType.Length,
        frequency: 1,
        size: '4x4',
        labor: 1,
        priceUnit: 1,
        laborUnit: 1,
        hasMateria3DImage: false,
      },
    ];
    storeState.assemblies_new.assemblyItems = items;
    const result = assembliesQuery.getAssemblyItems(storeState);

    expect(result).toEqual(items);
  });
  it("getSelectedList should return the 'selectedList'", () => {
    const expectedItem = { id: '1234', description: 'List1' } as ContentList;
    storeState.assemblies_new.selectedList = expectedItem;

    const result = assembliesQuery.getSelectedList(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSelectedAssembly should return the 'selectedAssembly'", () => {
    const expectedItem = { id: '123456' } as Assembly;
    storeState.assemblies_new.selectedAssembly = expectedItem;

    const result = assembliesQuery.getSelectedAssembly(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getError should return the 'error'", () => {
    const expectedItem = {};
    storeState.assemblies_new.error = {};

    const result = assembliesQuery.getError(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getSaveListStatus should return the 'error'", () => {
    const expectedItem = ListStatusMode.Pending;
    storeState.assemblies_new.saveListStatus = ListStatusMode.Pending;

    const result = assembliesQuery.getSaveListStatus(storeState);

    expect(result).toEqual(expectedItem);
  });

  it("getIsSpinnerVisible should return the 'isSpinnerVisible'", () => {
    const expectedItem = true;
    storeState.assemblies_new.isSpinnerVisible = expectedItem;

    const result = assembliesQuery.getIsSpinnerVisible(storeState);

    expect(result).toEqual(expectedItem);
  });

  describe('getExpandedListsKeys ', () => {
    it('should get expanded lists keys', () => {
      const expandedListsKeys = ['1', '2', '3'];
      storeState.assemblies_new.expandedListsKeys = expandedListsKeys;

      const result = assembliesQuery.getExpandedListsKeys(storeState);
      expect(result).toEqual(expandedListsKeys);
    });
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
      storeState.assemblies_new.assemblies = expectedAssemblies;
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
      it("should return the 'assemblies' array", () => {
        storeState.assemblies_new.assembliesLoaded = value;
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

  describe('isEditingAssemblyItem', () => {
    [true, false].forEach((value) => {
      it('should get the status of an item/multiple items being edited in the assembly ', () => {
        storeState.assemblies_new.isEditingAssemblyItem = value;

        const result = assembliesQuery.getIsEditingAssemblyItem(storeState);
        expect(result).toEqual(value);
      });
    });
  });

  describe('isSavingAssembly', () => {
    [true, false].forEach((value) => {
      it('should get the status of an assembly being in saving process or not', () => {
        storeState.assemblies_new.isSavingAssembly = value;

        const result = assembliesQuery.getIsSavingAssembly(storeState);
        expect(result).toEqual(value);
      });
    });
  });
});
