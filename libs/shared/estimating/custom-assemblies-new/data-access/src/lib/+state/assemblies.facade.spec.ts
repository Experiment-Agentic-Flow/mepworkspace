import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  Assembly,
  AssemblyItemUi,
  CalculationBaseType,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
  ListCategories,
  ReplaceAssemblyRequest,
  ItemSourceType,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesPartialState, AssembliesState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('AssembliesFacade', () => {
  const initialState: AssembliesState = {
    lists: [],
    assemblyItems: [],
    selectedCategories: {} as ListCategories,
    selectedList: null,
    selectedAssembly: undefined,
    error: null,
    saveListStatus: null,
    isSpinnerVisible: false,
    expandedListsKeys: [],
    assemblies: [],
    assembliesLoaded: false,
    splitterConfigurations: [],
    isEditingAssemblyItem: false,
    isSavingAssembly: false,
    trackingAssemblyItems: []
  };

  const mockCategories: ListCategories = {
    rootIdentifier: 'dummyRootIdentifier',
  };

  const assemblyItems: AssemblyItemUi[] = [
    {
      id: '1',
      itemDescription: 'Item 1',
      sourceId: 'sourceId1',
      source: 'source1',
      calculationBase: CalculationBaseType.Count,
      quantity: 1,
      frequency: 2,
      size: 'small',
      price: 10,
      labor: 5,
      priceUnit: 2,
      laborUnit: 1,
      hasMateria3DImage: true
    },
    {
      id: '2',
      itemDescription: 'Item 2',
      sourceId: 'sourceId2',
      source: 'source2',
      calculationBase: CalculationBaseType.Length,
      quantity: 3,
      frequency: 4,
      size: 'medium',
      price: 20,
      labor: 10,
      priceUnit: 4,
      laborUnit: 2,
      hasMateria3DImage: false
    },
    {
      id: '3',
      itemDescription: 'Item 3',
      sourceId: 'sourceId3',
      source: 'source3',
      calculationBase: CalculationBaseType.Absolute,
      quantity: 5,
      frequency: 6,
      size: 'large',
      price: 30,
      labor: 15,
      priceUnit: 6,
      laborUnit: 3,
      hasMateria3DImage: true
    },
  ];

  const router: Router = {
    navigate: () => { },
  } as any;
  let store: MockStore<AssembliesPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AssembliesFacade, provideMockStore({ initialState }), { provide: Router, useFactory: () => router }],
    });

    store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesFacade);
    expect(subject).toBeTruthy();
  });

  it('lists$ should return lists', () => {
    const expectedLists = [
      { id: '123', name: 'List', path: '/root' },
      { id: '1234', name: 'List3', path: '/root/GUI' },
      { id: '1235', name: 'List2', path: '/root/TREE' },
    ];
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getAllLists) {
        return of(expectedLists);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.lists$.subscribe((lists) => emits.push(lists));
    expect(emits[0]).toEqual(expectedLists);
  });

  it('loadLists should dispatch a loadLists action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedParentId = '123456';

    subject.loadLists(mockCategories, expectedParentId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadLists({ categories: mockCategories, parentListId: expectedParentId }));
  });

  describe('createList', () => {
    it(`should dispatch a createList action`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const contentList = { id: 'dummyId' } as ContentList;

      subject.createList(mockCategories, contentList);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.tryCreateList({ categories: mockCategories, contentList })
      );
    });
  });

  describe('setSelectedCategories', () => {
    it(`should dispatch a setSelectedCategories action`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const categories: ListCategories = { rootIdentifier: 'dummyRootIdentifier' };

      subject.setSelectedCategories(categories);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.setSelectedCategories({ categories: mockCategories })
      );
    });
  });

  it('renameList should dispatch renameList action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn()
    const subject = TestBed.inject(AssembliesFacade);
    const ContentList = { id: '123', description: 'List1', parentId: 'id' } as ContentList;

    subject.renameList(ContentList, 'New');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AssembliesActions.renameList({ selectedList: ContentList, newListDescription: 'New' })
    );
  });

  it('moveList should dispatch moveList action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AssembliesFacade);
    const listId = 'listId';
    const destinationListId = 'destinationListId';

    subject.moveList(mockCategories, listId, destinationListId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AssembliesActions.moveList({ categories: mockCategories, listId, destinationListId })
    );
  });

  it('deleteList should dispatch deleteList action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedListId = '123456';

    subject.deleteList(expectedListId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteList({ listId: '123456' }));
  });

  it('loadAssemblyItems should dispatch loadAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadAssemblyItems('id');

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }));
  });

  it('selectedListChanged should dispatch a selectList action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedContentList = { id: '123456', description: 'List1' } as ContentList;

    subject.selectedListChanged(expectedContentList);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.selectList({ selectedList: expectedContentList })
    );
  });

  it('getError$ should return  error', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getError) {
        return of({ error: 'error' });
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store);
    const emits = [];

    subject.error$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual({ error: 'error' });
  });

  it('saveListStatus$ should return  save list status', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getSaveListStatus) {
        return of(ListStatusMode.Done);
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store);
    const emits = [];

    subject.saveListStatus$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(ListStatusMode.Done);
  });

  it('resetError should dispatch a resetError action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.resetError();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.resetError());
  });

  it('createAssembly should dispatch a createAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.createAssembly();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.createAssembly());
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const description = 'Test Assembly';

    subject.saveAssembly(description, assemblyItems);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.saveAssembly({ name: 'Test Assembly', assemblyItems: assemblyItems })
    );
  });

  it('saveNewAssembly should dispatch saveNewAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const description = 'Test Assembly';


    subject.saveNewAssembly(description, assemblyItems);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.saveNewAssembly({ name: 'Test Assembly', assemblyItems: assemblyItems })
    );
  });


  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const selectedAssembly: Assembly = {
      description: 'name',
      created: new Date(),
      id: '1',
      modified: new Date(),
    };

    subject.selectAssembly(selectedAssembly);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  });

  it('addAssemblyItem should dispatch addAssemblyItem action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyItem: AssemblyItemUi =
    {
      id: '1',
      itemDescription: 'Item 1',
      sourceId: 'sourceId1',
      source: 'source1',
      calculationBase: CalculationBaseType.Count,
      quantity: 1,
      frequency: 2,
      size: 'small',
      price: 10,
      labor: 5,
      priceUnit: 2,
      laborUnit: 1,
      hasMateria3DImage: true
    };

    subject.addAssemblyItem(assemblyItem);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItem({ assemblyItem: assemblyItem }));
  });

  it('searchForItems should dispatch searchForItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyItems: AssemblyItemUi[] = [
      {
        id: '1',
        itemDescription: 'Item 1',
        sourceId: 'sourceId1',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count,
        quantity: 1,
        frequency: 2,
        size: 'small',
        price: 10,
        labor: 5,
        priceUnit: 2,
        laborUnit: 1,
        hasMateria3DImage: true
      }
    ];

    subject.searchForItems(assemblyItems);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.searchForItems({ assemblyItems: assemblyItems }));
  });

  it('updateAssemblyItems should dispatch updateAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyItems: AssemblyItemUi[] = [
      {
        id: '1',
        itemDescription: 'Item 1',
        sourceId: 'sourceId1',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count,
        quantity: 1,
        frequency: 2,
        size: 'small',
        price: 10,
        labor: 5,
        priceUnit: 2,
        laborUnit: 1,
        hasMateria3DImage: true
      }
    ];

    subject.updateAssemblyItems(assemblyItems);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.updateAssemblyItems({ assemblyItems: assemblyItems }));
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch an action to delete assembly item', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItem(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItem({ id: assemblyId }));
    });
  });

  describe('updateAssemblyItemIn3D', () => {
    [MeasureType.Count, MeasureType.Length].forEach((value) => {
      it(`should dispatch an action to update item quantity in 3D for measure type ${value}`, () => {
        const subject = TestBed.inject(AssembliesFacade);

        subject.updateAssemblyItemIn3D('1', value, 10);

        expect(store.dispatch).toHaveBeenCalledWith(


          AssembliesActions.updateAssemblyItemIn3D({ id: '1', measureType: value, quantity: 10 })
        );
      });
    });
  });

  describe('updateAssemblyItem', () => {
    it(`should dispatch an action to update item quantity `, () => {
      const subject = TestBed.inject(AssembliesFacade);

      subject.updateAssemblyItem('1', 10);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.updateAssemblyItem({ id: '1', quantity: 10 }));
    });
  });

  it('isSpinnerVisible$ should return isSpinnerVisible', () => {
    const expected = true;
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getIsSpinnerVisible) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.isSpinnerVisible$.subscribe((isSpinnerVisible) => emits.push(isSpinnerVisible));
    expect(emits[0]).toEqual(expected);
  });

  describe('moveAssembly', () => {
    it(`should dispatch an action to move Assembly`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const moveRequest = {
        listId: 'newListId',
      } as ReplaceAssemblyRequest;

      subject.moveAssembly('assemblyId', moveRequest);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.moveAssembly({
          assemblyId: 'assemblyId',
          moveRequest
        })
      );
    });
  });

  it('assemblies$ should return assemblies', () => {
    const expectedAssemblies = [
      { id: '422875', path: 'List', description: 'New Assembly' },
      { id: '741292', path: 'List2/Pipe', description: 'Pipe Assembly' },
    ];
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getAllAssemblies) {
        return of(expectedAssemblies);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.assemblies$.subscribe((assemblies) => emits.push(assemblies));
    expect(emits[0]).toEqual(expectedAssemblies);
  });

  it('loadAssemblies should dispatch a loadAssemblies action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedListId = '123456';

    subject.loadAssemblies(expectedListId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblies({ listId: expectedListId }));
  });

  [true, false].forEach((value) => {
    it('assembliesLoaded$ should return assemblies status state', () => {
      const expectedValue = value;
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === assembliesQuery.getAssembliesLoadedStatus) {
          return of(expectedValue);
        }
      });

      const subject = TestBed.inject(AssembliesFacade);

      const emits = [];
      subject.assembliesLoaded$.subscribe((assembliesLoaded) => emits.push(assembliesLoaded));
      expect(emits[0]).toEqual(expectedValue);
    });
  });

  describe('addExpandedListKey', () => {
    it(`should dispatch an action to add expanded list key `, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const listKeyExpected = 'test1234';
      subject.addExpandedListKey(mockCategories, listKeyExpected);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.addExpandedListKey({ categories: mockCategories, listKey: listKeyExpected })
      );
    });
  });

  describe('removeExpandedListKey', () => {
    it(`should dispatch an action to remove expanded list key `, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const listKeyExpected = 'test1234';
      subject.removeExpandedListKey(listKeyExpected);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.removeExpandedListKey({ listKey: listKeyExpected })
      );
    });
  });

  it('expandedListsKeys$ should return expanded lists keys', () => {
    const expectedLists = ['1', '2', '3', '4'];
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getExpandedListsKeys) {
        return of(expectedLists);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.expandedListsKeys$.subscribe((listsKeys) => emits.push(listsKeys));
    expect(emits[0]).toEqual(expectedLists);
  });

  it('deleteAssembly should dispatch deleteAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedId = '123456';

    subject.deleteAssembly(expectedId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssembly({ assemblyId: '123456' }));
  });

  it('duplicateAssembly should dispatch duplicateAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    const createAssemblyRequest = {
      description: 'description',
      listId: 'listId',
      assemblyId: 'assemblyId',
    };

    subject.duplicateAssembly(createAssemblyRequest);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.duplicateAssembly({ createAssemblyRequest }));
  });

  describe('saveSplitterConfiguration', () => {
    it('should dispatch saveSplitterConfiguration action', () => {
      const subject = TestBed.inject(AssembliesFacade);
      const config: SplitterConfig = {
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

      subject.saveSplitterConfiguration(config);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.saveSplitterConfiguration({ config }));
    });
  });

  it('setIsEditingAssemblyItem should dispatch setIsEditingAssemblyItem action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.setIsEditingAssemblyItem(true);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.setIsEditingAssemblyItem({ isEditingAssemblyItem: true })
    );
  });

  it('setIsSavingAssembly should dispatch setIsSavingAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.setIsSavingAssembly(true);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.setIsSavingAssembly({ isSavingAssembly: true }));
  });
});