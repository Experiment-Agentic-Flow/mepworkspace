import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  ListCategories,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesState, reducer, initialState as defaultInitialState } from './assemblies.reducer';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('Assemblies Reducer', () => {
  let initialState: AssembliesState;
  const mockCategories: ListCategories = {
    region: 'dummyRegion',
    rootIdentifier: 'dummyRootIdentifier',
  };

  beforeEach(() => {
    initialState = {
      lists: [],
      assemblyItems: [],
      selectedCategories: {} as ListCategories,
      selectedList: null,
      selectedAssembly: {} as Assembly,
      error: {},
      saveListStatus: ListStatusMode.None,
      topazItems: [],
      isSpinnerVisible: false,
      expandedListsKeys: [],
      assemblies: [],
      assembliesLoaded: false,
      splitterConfigurations: [],
      isEditingAssemblyItem: false,
      isSavingAssembly: false,
    };
  });

  describe('setSelectedCategories', () => {
    it('should set the categories to the selection', () => {
      const categories : ListCategories = {
        region: 'DummyRegion',
        rootIdentifier: 'DummyRootIdentifier'
      };
      const setSelectedCategoriesAction = AssembliesActions.setSelectedCategories({categories});
      initialState.selectedCategories = null;

      const newState = reducer(initialState, setSelectedCategoriesAction);
      expect(newState).toEqual({ ...initialState, selectedCategories: categories });
    });
  });

  describe('loadListsSuccess', () => {
    it('should not update state for lists, update only the spinner if no lists are received from action', () => {
      const state = Object.freeze({ ...initialState });
      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: [],
      });

      const newState = reducer(state, loadListsAction);

      expect(newState).toEqual({ ...state, isSpinnerVisible: false });
      expect(newState.lists).toEqual(state.lists);
    });

    it('should set lists received from action', () => {
      const state = Object.freeze({ ...initialState });
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as ContentList[];
      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...state, lists: expectedLists });
    });

    it('should remove duplicate lists', () => {
      const initialLists = [{ id: '123', description: 'List1' }] as ContentList[];
      const expectedLists = [
        { id: '123', description: 'List1' },
        { id: '1234', description: 'List2' },
      ] as ContentList[];
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const loadListsAction = AssembliesActions.loadListsSuccess({
        lists: expectedLists,
      });

      const newState = reducer(state, loadListsAction);
      expect(newState).toEqual({ ...state, lists: expectedLists, isSpinnerVisible: false });
    });
  });

  it('loadLists - should put isSpinnerVisible on true ', () => {
    initialState.isSpinnerVisible = false;
    const state = Object.freeze({ ...initialState });

    const loadListsAction = AssembliesActions.loadLists({ categories: mockCategories, parentListId: '123' });

    const newState = reducer(state, loadListsAction);
    expect(newState).toEqual({
      ...state,
      isSpinnerVisible: true,
    });
  });

  it('loadListsFailure - should put isSpinnerVisible on false ', () => {
    initialState.isSpinnerVisible = true;
    const state = Object.freeze({ ...initialState });

    const loadListsActionFailureAction = AssembliesActions.loadListsFailure({ error: 'error}' });

    const newState = reducer(state, loadListsActionFailureAction);
    expect(newState).toEqual({
      ...state,
      isSpinnerVisible: false,
    });
  });

  describe('createListSuccess', () => {
    it('should add top level list', () => {
      const initialLists = [
        { id: '1', description: 'List1', hasChildren: false }
      ] as ContentList[];
      const expectedLists = [
        { id: '1', description: 'List1', hasChildren: false },
        { id: '2', description: 'List2', hasChildren: false },
      ] as ContentList[];
      const createListAction = AssembliesActions.createListSuccess({
        categories: mockCategories,
        newList: { id: '2', description: 'List2', hasChildren: false } as ContentList,
      });
      initialState.lists = initialLists;

      const newState = reducer(initialState, createListAction);
      expect(newState).toEqual({
        ...initialState,
        lists: expectedLists,
        error: null,
        saveListStatus: ListStatusMode.Done,
        isSpinnerVisible: false,
      });
    });

    it('should add child list', () => {
      const initialLists = [
        { id: '1', description: 'List1', parentId: null, hasChildren: false }
      ] as ContentList[];
      const expectedLists = [
        { id: '1', description: 'List1', parentId: null, hasChildren: true },
        { id: '2', description: 'List2', parentId: '1',  hasChildren: false },
      ] as ContentList[];
      const createListAction = AssembliesActions.createListSuccess({
        categories: mockCategories,
        newList: { id: '2', description: 'List2', parentId: '1', hasChildren: false } as ContentList,
      });
      initialState.lists = initialLists;

      const newState = reducer(initialState, createListAction);
      expect(newState).toEqual({
        ...initialState,
        lists: expectedLists,
        error: null,
        saveListStatus: ListStatusMode.Done,
        isSpinnerVisible: false,
      });
    });
  });

  it('editList - should  set error null, saveListStatus : ListStatusMode.None and start spinner', () => {
    const list: ContentList = {
      id: '123',
      description: 'List1',
      parentId: '25',
      hasChildren: true,
      isSeeded: false,
    };
    const editListAction = AssembliesActions.renameList({
      selectedList: list,
      newListDescription: '',
    });

    const newState = reducer(initialState, editListAction);
    expect(newState).toEqual({
      ...initialState,
      error: null,
      saveListStatus: ListStatusMode.None,
      isSpinnerVisible: true,
    });
  });

  it('editListSuccess - should  set the edited list', () => {
    const editedList: ContentList = {
      id: '123',
      parentId: '25',
      description: 'new name',
      hasChildren: true,
      isSeeded: false,
    };
    const editListSuccessAction = AssembliesActions.renameListSuccess({
      editedListId: editedList.id,
      newListDescription: editedList.description,
    });
    const lists: ContentList[] = [
      {
        id: '123',
        parentId: '25',
        description: 'name',
        hasChildren: true,
        isSeeded: false,
      },
      {
        id: '1234',
        parentId: '25',
        description: 'name 2',
        hasChildren: true,
        isSeeded: false,
      },
    ];
    const expectedLists: ContentList[] = [
      {
        id: '123',
        parentId: '25',
        description: 'new name',
        hasChildren: true,
        isSeeded: false,
      },
      {
        id: '1234',
        parentId: '25',
        description: 'name 2',
        hasChildren: true,
        isSeeded: false,
      },
    ];
    initialState.lists = lists;

    const newState = reducer(initialState, editListSuccessAction);
    expect(newState).toEqual({
      ...initialState,
      lists: expectedLists,
      error: null,
      saveListStatus: ListStatusMode.Done,
      isSpinnerVisible: false,
    });
  });

  it('editListFailure - should  set error and and saveListStatus : ListStatusMode.Pending', () => {
    const editListFailureAction = AssembliesActions.renameListFailure({
      error: { error: 'error' },
    });
    initialState.error = null;

    const newState = reducer(initialState, editListFailureAction);
    expect(newState).toEqual({
      ...initialState,
      error: { error: 'error' },
      saveListStatus: ListStatusMode.Pending,
      isSpinnerVisible: false,
    });
  });

  describe('deleteListSuccess', () => {
    it('should unload deleted list and all its children from state and update selectedLists', () => {
      const initialLists = [
        { id: '1', description: 'ParentList1', parentId: '0', hasChildren: true },
        { id: '2', description: 'ParentList2', parentId: '0', hasChildren: true },
        { id: '3', description: 'ParentList3', parentId: '0', hasChildren: true },
        { id: '1-1', description: 'ChildList1-1', parentId: '1', hasChildren: false },
        { id: '1-6', description: 'ChildList1-6', parentId: '1', hasChildren: false },
        { id: '1-3', description: 'ChildList1-3', parentId: '1', hasChildren: false },
        { id: '3-1', description: 'ChildList3-1', parentId: '3', hasChildren: false },
        { id: '1-2', description: 'ChildList1-2', parentId: '1', hasChildren: false },
        { id: '1-4', description: 'ChildList1-4', parentId: '1', hasChildren: false },
      ] as ContentList[];
      const expectedLists = [
        { id: '2', description: 'ParentList2', parentId: '0', hasChildren: true },
        { id: '3', description: 'ParentList3', parentId: '0', hasChildren: true },
        { id: '3-1', description: 'ChildList3-1', parentId: '3', hasChildren: false },
      ] as ContentList[];
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const deleteListAction = AssembliesActions.deleteListSuccess({
        listId: '1',
      });

      const newState = reducer(state, deleteListAction);
      expect(newState).toEqual({
        ...state,
        lists: expectedLists,
        selectedAssembly: null,
        selectedList: undefined,
      });
    });

    it('deleteListSuccess - should not set hasChildren to false if only one of the child is deleted', () => {
      const initialLists = [
        { id: '1', description: 'ParentList1', parentId: null, hasChildren: true },
        { id: '2', description: 'ParentList2', parentId: null, hasChildren: true },
        { id: '1-1', description: 'ChildList1-1', parentId: '1', hasChildren: false },
        { id: '1-2', description: 'ChildList1-2', parentId: '1', hasChildren: false },
        { id: '2-1', description: 'ChildList2-1', parentId: '2', hasChildren: false },
      ] as ContentList[];
      const expectedLists = [
        { id: '1', description: 'ParentList1', parentId: null, hasChildren: true },
        { id: '2', description: 'ParentList2', parentId: null, hasChildren: true },
        { id: '1-2', description: 'ChildList1-2', parentId: '1', hasChildren: false },
        { id: '2-1', description: 'ChildList2-1', parentId: '2', hasChildren: false },
      ]
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const deleteListAction = AssembliesActions.deleteListSuccess({
        listId: '1-1',
      });

      const newState = reducer(state, deleteListAction);
      expect(newState).toEqual({
        ...state,
        lists: expectedLists,
        selectedAssembly: null,
        selectedList: undefined,
      });
    });

    it('deleteListSuccess - should set hasChildren to false if the last child is deleted', () => {
      const initialLists = [
        { id: '1', description: 'ParentList1', parentId: '0', hasChildren: true },
        { id: '2', description: 'ParentList2', parentId: '0', hasChildren: true },
        { id: '1-1', description: 'ChildList1-1', parentId: '1', hasChildren: false },
        { id: '2-1', description: 'ChildList2-1', parentId: '2', hasChildren: false },
      ] as ContentList[];
      const expectedLists = [
        { id: '1', description: 'ParentList1', parentId: '0', hasChildren: false },
        { id: '2', description: 'ParentList2', parentId: '0', hasChildren: true },
        { id: '2-1', description: 'ChildList2-1', parentId: '2', hasChildren: false },
      ]
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const deleteListAction = AssembliesActions.deleteListSuccess({
        listId: '1-1',
      });

      const newState = reducer(state, deleteListAction);
      expect(newState).toEqual({
        ...state,
        lists: expectedLists,
        selectedAssembly: null,
        selectedList: undefined,
      });
    });
  });

  describe('loadAssemblyItems', () => {
    it('should reset assembliesItems, topazItems and make visible the spinner', () => {
      initialState.isSpinnerVisible = false;
      initialState.assemblyItems = [
        {
          id: '1',
          topazId: '1topazId',
          base: CalculationBaseType.Count,
          quantity: 4,
        },
      ];
      initialState.topazItems = [{ id: 'topazItemId' } as TopazItem];
      const loadAssemblyItemsAction = AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' });

      const newState = reducer(initialState, loadAssemblyItemsAction);
      expect(newState).toEqual({ ...initialState, assemblyItems: [], topazItems: [], isSpinnerVisible: true });
    });
  });

  describe('loadAssemblyItemsSuccess', () => {
    it('should set the initialization of creator on true', () => {
      initialState.assemblyItems = [];

      const assemblyItems = [
        {
          'id': '1',
        }
      ] as AssemblyItem[];
      const loadAssemblyItemsSuccessAction = AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: 'id', items: assemblyItems});

      const newState = reducer(initialState, loadAssemblyItemsSuccessAction);
      expect(newState).toEqual({ ...initialState, assemblyItems: assemblyItems });
    });
  });

  describe('loadAssemblyItemsFailure', () => {
    it('should hide the spinner ', () => {
      initialState.isSpinnerVisible = true;

      const newState = reducer(initialState, AssembliesActions.loadAssemblyItemsFailure);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });
  });

  it('selectList - should set the selected list', () => {
    const selectedList = { id: '123456', description: 'List1' } as ContentList;
    initialState.selectedList = {} as ContentList;
    const state = Object.freeze({ ...initialState });
    const selectListItemsAction = AssembliesActions.selectList({
      selectedList: selectedList,
    });

    const newState = reducer(state, selectListItemsAction);
    expect(newState).toEqual({ ...state, selectedList: selectedList });
  });

  it('createListFailure - should  set error', () => {
    const createListFailureAction = AssembliesActions.createListFailure({
      error: { error: 'error' },
    });
    initialState.error = null;

    const newState = reducer(initialState, createListFailureAction);
    expect(newState).toEqual({
      ...initialState,
      error: { error: 'error' },
      saveListStatus: ListStatusMode.Pending,
      isSpinnerVisible: false,
    });
  });

  it('createList - should  set error null and saveListStatus : ListStatusMode.None', () => {
    const newList = { id: '123456', description: 'List1' } as ContentList;

    const createListAction = AssembliesActions.createList({
      categories: mockCategories,
      contentList: newList,
    });
    initialState.error = null;

    const newState = reducer(initialState, createListAction);
    expect(newState).toEqual({
      ...initialState,
      error: null,
      saveListStatus: ListStatusMode.None,
      isSpinnerVisible: true,
    });
  });

  it('resetError - should  set error on null and saveListStatus to None', () => {
    const resetErrorAction = AssembliesActions.resetError();
    initialState.error = { error: 'error' };

    const newState = reducer(initialState, resetErrorAction);
    expect(newState).toEqual({ ...initialState, error: null, saveListStatus: ListStatusMode.None });
  });

  describe('createAssembly', () => {
    it('should set selectedAssembly null, clear assemblyItems and topaz items lists', () => {
      const createAssemblyAction = AssembliesActions.createAssembly();
      initialState.selectedAssembly = {
        id: '1',
        created: new Date(),
        modified: new Date(),
        description: 'name',
      };
      initialState.assemblyItems = [
        {
          id: '1',
          topazId: '1topazId',
          base: CalculationBaseType.Count,
          quantity: 4,
        },
      ];
      initialState.topazItems = [{ id: 'topazItemId' } as TopazItem];

      const newState = reducer(initialState, createAssemblyAction);
      expect(newState).toEqual({ ...initialState, selectedAssembly: null, assemblyItems: [], topazItems: [] });
    });
  });

  describe('searchForTopazItemsFailure', () => {
    it('should hide the spinner', () => {
      initialState.isSpinnerVisible = true;

      const action = AssembliesActions.searchForTopazItemsFailure;
      const newState = reducer(initialState, action);

      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });

  });

  describe('addTopazItem', () => {
    it('should hide the spinner', () => {
      initialState.isSpinnerVisible = true;

      const action = AssembliesActions.addTopazItem({ topazItems: [] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });

    it('should add a new TopazItem to state', () => {
      const newTopazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        labor: 2,
        price: 1,
        priceUnit: 1,
        laborUnit: 10,
        size: '2',
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      initialState.topazItems = [
        {
          id: '2',
          itemDescription: 'description2',
          labor: 2,
          price: 1,
          priceUnit: 1,
          laborUnit: 10,
          size: '2',
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ];
      const action = AssembliesActions.addTopazItem({ topazItems: [newTopazItem] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        topazItems: [
          {
            id: '1',
            itemDescription: 'description',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: false,
          },
          {
            id: '2',
            itemDescription: 'description2',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: true,
          },
        ],
      });
    });

    it('should not add a TopazItem to state if it is not new', () => {
      const newTopazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        labor: 2,
        price: 1,
        priceUnit: 1,
        laborUnit: 10,
        size: '2',
        measureType: MeasureType.Count,
        hasMateria3DImage: true,
      };
      initialState.topazItems = [
        {
          id: '1',
          itemDescription: 'description',
          labor: 2,
          price: 1,
          priceUnit: 1,
          laborUnit: 10,
          size: '2',
          measureType: MeasureType.Count,
          hasMateria3DImage: true,
        },
      ];
      const action = AssembliesActions.addTopazItem({ topazItems: [newTopazItem] });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        topazItems: [
          {
            id: '1',
            itemDescription: 'description',
            labor: 2,
            price: 1,
            priceUnit: 1,
            laborUnit: 10,
            size: '2',
            measureType: MeasureType.Count,
            hasMateria3DImage: true,
          },
        ],
      });
    });
  });

  describe('addAssemblyItem', () => {
    it('should a new AssemblyItem to state', () => {
      const newAssemblyItem: AssemblyItem = {
        id: '1',
        base: CalculationBaseType.Count,
        quantity: 1,
        topazId: '2',
      };
      const action = AssembliesActions.addAssemblyItem({ assemblyItem: newAssemblyItem });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: [
          {
            id: '1',
            base: CalculationBaseType.Count,
            quantity: 1,
            topazId: '2',
          },
        ],
      });
    });
  });

  describe('saveAssemblySuccess', () => {
    it('should set selectAssembly and update assemblies list on update action', () => {
      const expectedItem = { id: '1' } as Assembly;
      const assemblies = [
        { id: '1', description: 'Dimmer Assembly' },
        { id: '2', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [
        { id: '1' },
        { id: '2', description: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        assemblies: expectedAssemblies,
      });
    });

    it('should set selectAssembly and add new assembly in assemblies list on create action', () => {
      const expectedItem = { id: '1' } as Assembly;
      const assemblies = [
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });

      const expectedAssemblies = [
        expectedItem,
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        assemblies: expectedAssemblies,
      });
    });

    it('should set isSavingAssembly on false (saving assembly finalized) ', () => {
      const expectedItem = { id: '1' } as Assembly;
      const assemblies = [
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      initialState.isSavingAssembly = true;
      const state = Object.freeze({ ...initialState });

      const expectedAssemblies = [
        expectedItem,
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];

      const selectAssemblyAction = AssembliesActions.saveAssemblySuccess({ assembly: expectedItem });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: expectedItem,
        isSpinnerVisible: false,
        isSavingAssembly: false,
        assemblies: expectedAssemblies,
      });
    });
  });

  describe('saveAssembly', () => {
    it('should set isSpinnerVisible on true', () => {
      const expectedItem = true;
      const selectAssemblyAction = AssembliesActions.saveAssembly({ name: 'name' });

      const newState = reducer(initialState, selectAssemblyAction);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: expectedItem });
    });
  });

  describe('saveAssemblyFailure', () => {
    it('should stop spinner', () => {
      const saveAssemblyAction = AssembliesActions.saveAssemblyFailure({ error: { error: 'error' } });

      const newState = reducer(initialState, saveAssemblyAction);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });
  });

  describe('updateAssemblyItem', () => {
    it('should update the quantity', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 20,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.updateAssemblyItem({ id: '1', quantity: 20 });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: expectedAssemblyItems,
      });
    });
  });

  describe('updateAssemblyItems', () => {
    it('should update the assemblies items', () => {
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
      });
    });

    it('should set isEditingAssemblyItems to false (edit finalized) when save assembly button was clicked and the assembly items have been updated via the creator', () => {
      initialState.isEditingAssemblyItem = true;
      initialState.isSavingAssembly = true;
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
        isEditingAssemblyItem: false,
      });
    });

    it('should keep isEditingAssemblyItems to true (edit not yet finalized) when an item/multiple items have been edited, save assembly button was not clicked and the assembly items have been updated via the creator', () => {
      initialState.isEditingAssemblyItem = true;
      initialState.isSavingAssembly = false;
      const assemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 4,
          topazId: '2topazId',
        },
      ];

      const expectedAssemblyItems: AssemblyItem[] = [
        {
          id: '1',
          base: CalculationBaseType.Count,
          quantity: 40,
          topazId: '1topazId',
        },
        {
          id: '2',
          base: CalculationBaseType.Count,
          quantity: 50,
          topazId: '2topazId',
        },
      ];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
        isEditingAssemblyItem: true,
      });
    });
  });

  describe('moveAssembly', () => {
    it('should set isSpinnerVisible to true', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });
      const replaceAssemblyRequest = {
        description: 'description',
        listId: 'listId'
      };

      const action = AssembliesActions.moveAssembly({
        assemblyId: '1',
        moveRequest: replaceAssemblyRequest,
      });
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('moveAssemblySuccess', () => {
    it('should set isSpinnerVisible to false', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.isSpinnerVisible).toBe(false);
    });

    it('should set selectedAssembly to null,', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
    });

    it('should update assemblies list', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const assemblies = [
        { id: '11', description: 'Dimmer Assembly' },
        { id: '2345', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [{ id: '2345', description: 'Pipe Assembly' }] as Assembly[];

      const action = AssembliesActions.moveAssemblySuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
      expect(newState.assemblies).toEqual(expectedAssemblies);
    });
  });

  describe('moveAssemblyFailure', () => {
    it('should set isSpinnerVisible to false and selectedAssembly to null', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblyFailure();
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('moveListSuccess', () => {
    it('should update list list after a list is moved', () => {
      const lists: ContentList[] = [
        {
          id: '1',
          parentId: 'pId',
          description: 'name',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '3',
          parentId: '2',
          description: 'name2-1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '2',
          parentId: 'pId',
          description: 'name2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: 'pId2',
          parentId: 'id',
          description: 'parent2',
          hasChildren: true,
          isSeeded: false,
        },
      ];
      const expectedLists: ContentList[] = [
        {
          id: '1',
          parentId: 'pId',
          description: 'name',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '3',
          parentId: '2',
          description: 'name2-1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '2',
          parentId: 'pId2',
          description: 'name2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: 'pId2',
          parentId: 'id',
          description: 'parent2',
          hasChildren: true,
          isSeeded: false,
        },
      ];
      const movedList: ContentList = {
        id: '2',
        parentId: 'pId2',
        description: 'name2',
        hasChildren: true,
        isSeeded: false,
      };
      const moveListSuccessAction = AssembliesActions.moveListSuccess({
        categories: mockCategories,
        listId: movedList.id,
        newParentId: movedList.parentId,
      });
      initialState.lists = lists;

      const newState = reducer(initialState, moveListSuccessAction);
      expect(newState.lists).toEqual(expectedLists);
    });

    it('should update the descriptions of both the moved list and its hierarchy of children', () => {
      const lists: ContentList[] = [
        {
          id: '1',
          parentId: 'pId',
          description: 'list',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '11',
          parentId: '1',
          description: 'f2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '111',
          parentId: '11',
          description: 'level1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '1111',
          parentId: '111',
          description: 'l1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '1112',
          parentId: '111',
          description: 'l2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '11121',
          parentId: '1112',
          description: 'l',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '112',
          parentId: '11',
          description: 'level2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '2',
          parentId: 'pId',
          description: 'list2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '3',
          parentId: '2',
          description: 'destination',
          hasChildren: true,
          isSeeded: false,
        },
      ];
      const expectedLists: ContentList[] = [
        {
          id: '1',
          parentId: 'pId',
          description: 'list',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '11',
          parentId: '3',
          description: 'f2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '111',
          parentId: '11',
          description: 'level1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '1111',
          parentId: '111',
          description: 'l1',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '1112',
          parentId: '111',
          description: 'l2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '11121',
          parentId: '1112',
          description: 'l',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '112',
          parentId: '11',
          description: 'level2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '2',
          parentId: 'pId',
          description: 'list2',
          hasChildren: true,
          isSeeded: false,
        },
        {
          id: '3',
          parentId: '2',
          description: 'destination',
          hasChildren: true,
          isSeeded: false,
        },
      ];
      const movedList: ContentList = {
        id: '11',
        parentId: '3',
        description: 'f2',
        hasChildren: true,
        isSeeded: false,
      };
      const moveListSuccessAction = AssembliesActions.moveListSuccess({
        categories: mockCategories,
        listId: movedList.id,
        newParentId: movedList.parentId,
      });
      initialState.lists = lists;

      const newState = reducer(initialState, moveListSuccessAction);
      expect(newState.lists).toEqual(expectedLists);
    });

    // TODO - verify this scenario in practice
    // it('should stop spinner when a list is moved successfully, set selectedList to moved one and add the parentId to expandedListsKeys', () => {
    //   initialState.isSpinnerVisible = true;
    //   initialState.selectedRootListId = 'rootId2';
    //   initialState.selectedLists = { rootId2: '75321', rootId1: '123' } as { [key: string]: string };
    //   const expectedSelectedLists = { rootId2: '2', rootId1: '123' } as { [key: string]: string };
    //   const state = Object.freeze({ ...initialState });
    //   const movedList: ContentList = {
    //     id: '2',
    //     description: 'description/parent2/name2',
    //     parentId: 'pId2',
    //     description: 'name2',
    //     hasChildren: true,
    //   };
    //   const moveListSuccessAction = AssembliesActions.moveListSuccess({
    //     movedList: movedList,
    //   });

    //   const newState = reducer(state, moveListSuccessAction);
    //   expect(newState.isSpinnerVisible).toBe(false);
    //   expect(newState.selectedLists).toEqual(expectedSelectedLists);
    // });
  });

  describe('moveList', () => {
    it('should start spinner when a list is moved', () => {
      initialState.isSpinnerVisible = false;
      const listId = 'id';
      const destinationListId = 'destinationListId';
      const moveListAction = AssembliesActions.moveList({
        categories: mockCategories,
        listId,
        destinationListId,
      });

      const newState = reducer(initialState, moveListAction);
      expect(newState.isSpinnerVisible).toBe(true);
    });
  });

  describe('moveListFailure', () => {
    it('should stop spinner when a list is not successfully moved', () => {
      initialState.isSpinnerVisible = true;
      const moveListFailureAction = AssembliesActions.moveListFailure();

      const newState = reducer(initialState, moveListFailureAction);

      expect(newState.isSpinnerVisible).toBe(false);
    });
  });

  describe('loadAssemblies', () => {
    it('should set assembliesLoaded to false', () => {
      initialState.assembliesLoaded = true;
      const state = Object.freeze({ ...initialState });
      const loadassembliesAction = AssembliesActions.loadAssemblies({ listId: '123' });

      const newState = reducer(state, loadassembliesAction);
      expect(newState).toEqual({ ...state, assembliesLoaded: false, isSpinnerVisible: true });
    });
  });

  describe('loadAssembliesSuccess', () => {
    it('should set assemblies received from action', () => {
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({
        ...state,
        assemblies: expectedAssemblies,
        assembliesLoaded: true,
        isSpinnerVisible: false,
      });
    });

    it('should set assembliesLoaded to true', () => {
      const state = Object.freeze({ ...initialState });
      const expectedAssemblies = [];
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
    });

    it('should overwrite assemblies from state with assemblies received from action', () => {
      const expectedAssemblies = [
        { id: '254815', description: 'Dimmer Assembly' },
        { id: '741292', description: 'Pipe Assembly' },
      ] as Assembly[];
      initialState.assemblies = [
        {
          id: '514723',
          description: 'Duct Assembly',
        },
      ] as Assembly[];
      const state = Object.freeze({ ...initialState });
      const loadAssembliesAction = AssembliesActions.loadAssembliesSuccess({
        assemblies: expectedAssemblies,
      });

      const newState = reducer(state, loadAssembliesAction);
      expect(newState).toEqual({ ...state, assemblies: expectedAssemblies, assembliesLoaded: true });
    });
  });

  describe('loadAssembliesFailure', () => {
    it('should set the error message', () => {
      const loadAssembliesFailureAction = AssembliesActions.loadAssembliesFailure({
        error: { error: 'error' },
      });
      initialState.error = null;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, loadAssembliesFailureAction);
      expect(newState).toEqual({
        ...state,
        error: { error: 'error' },
      });
    });

    it('should set the assemblies to empty array', () => {
      const loadAssembliesFailureAction = AssembliesActions.loadAssembliesFailure({
        error: { error: 'error' },
      });
      initialState.error = null;
      initialState.assemblies = [
        {
          id: '422875',
          description: 'New Assembly',
        },
        {
          id: '367155',
          description: 'Screw Assembly',
        },
      ] as Assembly[];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, loadAssembliesFailureAction);
      expect(newState).toEqual({
        ...state,
        assemblies: [],
        error: { error: 'error' },
      });
    });
  });

  describe('addExpandedListKey', () => {
    it('should add expanded list key', () => {
      initialState.expandedListsKeys = ['1', '2'];
      const expectedExpandedListsKeys = ['3', '1', '2'];
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, AssembliesActions.addExpandedListKey({categories: mockCategories, listKey: '3' }));
      expect(newState).toEqual({ ...state, expandedListsKeys: expectedExpandedListsKeys, isSpinnerVisible: true });
    });
  });

  describe('removeExpandedListKey', () => {
    it('should remove expanded list key and also remove child when the parent is the key', () => {
      initialState.expandedListsKeys = ['1', '2'];
      const expectedExpandedListsKeys = [];
      const initialLists = [
        { id: '1', description: 'List1', parentId: '0' },
        { id: '2', description: 'List2', parentId: '1' },
        { id: '3', description: 'List3', parentId: '1' },
        { id: '4', description: 'List4', parentId: '2' },
      ] as ContentList[];
      initialState.lists = initialLists;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, AssembliesActions.removeExpandedListKey({ listKey: '1' }));
      expect(newState).toEqual({ ...state, expandedListsKeys: expectedExpandedListsKeys });
    });
  });

  describe('deleteAssembly', () => {
    it('should put isSpinnerVisible on true ', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const deleteAssemblyAction = AssembliesActions.deleteAssembly({ assemblyId: '123' });

      const newState = reducer(state, deleteAssemblyAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('deleteAssemblyFailure', () => {
    it('should put isSpinnerVisible on false ', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });

      const deleteAssemblyFailureAction = AssembliesActions.deleteAssemblyFailure();

      const newState = reducer(state, deleteAssemblyFailureAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('deleteAssemblySuccess', () => {
    it('should put isSpinnerVisible on false and remove the assembly ', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [
        { id: '123', description: 'Dimmer Assembly' },
        { id: '2345', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const expectedAssemblies = [{ id: '2345', description: 'Pipe Assembly' }] as Assembly[];
      const state = Object.freeze({ ...initialState });

      const deleteAssemblySuccessAction = AssembliesActions.deleteAssemblySuccess({ assemblyId: '123' });

      const newState = reducer(state, deleteAssemblySuccessAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: null,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });
  });

  describe('duplicateAssembly', () => {
    it('should put isSpinnerVisible on true ', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const createAssemblyRequest = {
        description: 'description',
        listId: 'listId',
        assemblyId: 'assemblyId',
      };

      const duplicateAssemblyAction = AssembliesActions.duplicateAssembly({ createAssemblyRequest });

      const newState = reducer(state, duplicateAssemblyAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('duplicateAssemblyFailure', () => {
    it('should put isSpinnerVisible on false ', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });

      const duplicateAssemblyFailureAction = AssembliesActions.duplicateAssemblyFailure();

      const newState = reducer(state, duplicateAssemblyFailureAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('duplicateAssemblySuccess', () => {
    it('should put isSpinnerVisible on false and duplicate the assembly ', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [{ id: '1', description: 'Dimmer Assembly' }] as Assembly[];

      initialState.assemblies = assemblies;
      const duplicateAssembly = { id: '2', description: 'Dimmer Assembly' } as Assembly;
      const expectedAssemblies = [
        duplicateAssembly,
        { id: '1', description: 'Dimmer Assembly' },
      ] as Assembly[];

      const state = Object.freeze({ ...initialState });

      const duplicateAssemblySuccessAction = AssembliesActions.duplicateAssemblySuccess({
        assembly: duplicateAssembly,
      });

      const newState = reducer(state, duplicateAssemblySuccessAction);
      expect(newState).toEqual({
        ...state,
        selectedAssembly: duplicateAssembly,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });
  });

  describe('splitter Configurations', () => {
    it('should have defaults ', () => {
      expect(defaultInitialState.splitterConfigurations.length).toEqual(2);

      expect(defaultInitialState.splitterConfigurations[0].name).toEqual('Assemblies');
      expect(defaultInitialState.splitterConfigurations[0].columns.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[0].columns[0].size).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[0].columns[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[0].columns[1].size).toEqual(75);
      expect(defaultInitialState.splitterConfigurations[0].columns[1].minSize).toEqual(25);

      expect(defaultInitialState.splitterConfigurations[1].name).toEqual('AssemblyBuilder');
      expect(defaultInitialState.splitterConfigurations[1].columns.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[1].columns[0].size).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].size).toEqual(75);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows.length).toEqual(2);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[0].size).toEqual(50);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[0].minSize).toEqual(25);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[1].size).toEqual(50);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].rows[1].minSize).toEqual(25);
    });

    describe('saveSplitterConfiguration', () => {
      it('should replace changed configuration', () => {
        const state = Object.freeze({ ...defaultInitialState });

        const splitterConfig: SplitterConfig = {
          name: 'AssemblyBuilder',
          columns: [
            { size: 35, minSize: 20, rows: [] },
            {
              size: 65,
              minSize: 15,
              rows: [
                { size: 45, minSize: 33 },
                { size: 55, minSize: 22 },
              ],
            },
          ],
        };

        const saveSplitterConfigurationAction = AssembliesActions.saveSplitterConfiguration({
          config: splitterConfig,
        });

        const expanded = [defaultInitialState.splitterConfigurations[0], splitterConfig];

        const newState = reducer(state, saveSplitterConfigurationAction);

        expect(newState).toEqual({
          ...state,
          splitterConfigurations: expanded,
        });
      });
    });

    describe('setIsEditingAssemblyItem', () => {
      [true, false].forEach((value) => {
        it('should set isEditingAssemblyItem', () => {
          initialState.isEditingAssemblyItem = !value;
          const state = Object.freeze({ ...initialState });
          const action = AssembliesActions.setIsEditingAssemblyItem({ isEditingAssemblyItem: value });
          const newState = reducer(state, action);

          expect(newState).toEqual({
            ...state,
            isEditingAssemblyItem: value,
          });
        });
      });
    });

    describe('setIsSavingAssembly', () => {
      [true, false].forEach((value) => {
        it('should set isSavingAssembly', () => {
          initialState.isSavingAssembly = !value;
          const state = Object.freeze({ ...initialState });
          const action = AssembliesActions.setIsSavingAssembly({ isSavingAssembly: value });
          const newState = reducer(state, action);

          expect(newState).toEqual({
            ...state,
            isSavingAssembly: value,
          });
        });
      });
    });
  });
});
