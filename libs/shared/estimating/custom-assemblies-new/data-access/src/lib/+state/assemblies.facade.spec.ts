import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  Assembly,
  AssemblyItem,
  CalculationBaseType,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
  TopazItem,
  ListCategories,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesPartialState, AssembliesState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

describe('AssembliesFacade', () => {
  const initialState: AssembliesState = {
    lists: [],
    assemblyItems: [],
    selectedCategories: {} as ListCategories,
    selectedIndustry: null,
    selectedList: null,
    selectedAssembly: undefined,
    error: null,
    saveListStatus: null,
    topazItems: [],
    isSpinnerVisible: false,
    isCreatorInitialized: false,
    isRootListsLoaded: false,
    expandedListsKeys: [],
    assemblies: [],
    assembliesLoaded: false,
    splitterConfigurations: [],
    selectedLists: {},
    isEditingAssemblyItem: false,
    isSavingAssembly: false,
  };

  const router: Router = {
    navigate: () => {},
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

  // it('loadLists should dispatch a loadLists action', () => {
  //   const subject = TestBed.inject(AssembliesFacade);
  //   const expectedParentId = '123456';

  //   subject.loadLists(expectedParentId);

  //   expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadLists({ parentListId: expectedParentId }));
  // });

  it('loadListsEmpty should dispatch a getRootListsEmpty action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadListsEmpty();

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.getRootListsEmpty());
  });

  // describe('createList', () => {
  //   it(`should dispatch a createList action`, () => {
  //     const subject = TestBed.inject(AssembliesFacade);

  //     subject.createList('list', '1234');

  //     expect(store.dispatch).toHaveBeenCalledWith(
  //       AssembliesActions.createList({ newListName: 'list', parentListId: '1234' })
  //     );
  //   });
  // });

  // it('editList should dispatch editList action', () => {
  //   const storeMock = TestBed.inject(Store);
  //   storeMock.dispatch = jest.fn()
  //   const subject = TestBed.inject(AssembliesFacade);
  //   const assemblyList = { id: '123', path: 'assemblies/List1', parentId: 'id' } as AssemblyList;

  //   subject.editList(assemblyList, 'New');

  //   expect(storeMock.dispatch).toHaveBeenCalledWith(
  //     AssembliesActions.editList({ selectedList: assemblyList, newListName: 'New' })
  //   );
  // });

  // it('moveList should dispatch moveList action', () => {
  //   const storeMock = TestBed.inject(Store);
  //   storeMock.dispatch = jest.fn();
  //   const subject = TestBed.inject(AssembliesFacade);
  //   const listId = 'listId';
  //   const listName = 'name';
  //   const destinationListId = 'destinationListId';

  //   subject.moveList(listId, listName, destinationListId);

  //   expect(storeMock.dispatch).toHaveBeenCalledWith(
  //     AssembliesActions.moveList({ listId, listName, destinationListId })
  //   );
  // });

  it('deleteList should dispatch deleteList action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedListId = '123456';

    subject.deleteList(expectedListId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteList({ listId: '123456' }));
  });

  it('addAssemblyItemIn3D should dispatch addAssemblyItemIn3D action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const topazItem: TopazItem = {
      itemDescription: 'Item description 1',
      size: '1/2',
      price: 250,
      labor: 12,
      priceUnit: 1,
      laborUnit: 10,
      id: '11',
      measureType: MeasureType.Count,
      hasMateria3DImage: false,
    };

    subject.addAssemblyItemIn3D(topazItem);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItemIn3D({ item: topazItem }));
  });

  it('loadAssemblyItems should dispatch loadAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadAssemblyItems('id');

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id' }));
  });

  // it('selectedListChanged should dispatch a selectList action', () => {
  //   const subject = TestBed.inject(AssembliesFacade);
  //   const expectedAssemblyList = { id: '123456', path: 'List1' } as AssemblyList;
  //   const rootListId = 'Electrical';

  //   subject.selectedListChanged(expectedAssemblyList, rootListId);

  //   expect(store.dispatch).toHaveBeenCalledWith(
  //     AssembliesActions.selectList({ selectedList: expectedAssemblyList, rootListId })
  //   );
  // });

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
    const name = 'name';

    subject.saveAssembly(name);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.saveAssembly({ name }));
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const selectedAssembly: Assembly = {
      assetName: 'name',
      createdDate: new Date(),
      id: '1',
      modifiedDate: new Date(),
      path: 'path',
    };

    subject.selectAssembly(selectedAssembly);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.selectAssembly({ assembly: selectedAssembly }));
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch an action to delete assembly item', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItem(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItem({ id: assemblyId }));
    });
  });

  describe('deleteAssemblyItemSuccess', () => {
    it('should dispatch an action to delete assembly item success', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      subject.deleteAssemblyItemSuccess(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.deleteAssemblyItemSuccess({ id: assemblyId }));
    });
  });

  describe('addTopazItem', () => {
    it('should dispatch an action to add a topazItem ', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const topazItem: TopazItem = {
        id: '1',
        itemDescription: 'description',
        size: '12',
        price: 10,
        labor: 1,
        priceUnit: 1,
        laborUnit: 10,
        measureType: MeasureType.Count,
        hasMateria3DImage: false,
      };
      subject.addTopazItem([topazItem]);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addTopazItem({ topazItems: [topazItem] }));
    });
  });

  describe('addAssemblyItem', () => {
    it('should dispatch an action to add a assemblyItem ', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyItem: AssemblyItem = {
        id: '1',
        topazId: '12',
        quantity: 1,
        base: CalculationBaseType.Count,
      };
      subject.addAssemblyItem(assemblyItem);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addAssemblyItem({ assemblyItem }));
    });
  });

  describe('searchForTopazItems', () => {
    it('should dispatch an action to search for topaz items', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const topazIds = ['1', '2'];
      subject.searchForTopazItems(topazIds);

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.searchForTopazItems({ topazIds }));
    });
  });

  describe('updateAssemblyItemIn3D', () => {
    [MeasureType.Count, MeasureType.Length].forEach((value) => {
      it(`should dispatch an action to update item quantity in 3D for measure type ${value}`, () => {
        const subject = TestBed.inject(AssembliesFacade);

        subject.updateAssemblyItemIn3D('1', value , 10);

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

  describe('updateAssemblyItems', () => {
    it(`should dispatch an action to update items `, () => {
      const subject = TestBed.inject(AssembliesFacade);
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
      subject.updateAssemblyItems(expectedAssemblyItems);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.updateAssemblyItems({ assemblyItems: expectedAssemblyItems })
      );
    });
  });

  describe('moveAssembly', () => {
    it(`should dispatch an action to move Assembly`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      subject.moveAssembly('assemblyId', 'destinationListId');

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.moveAssembly({
          assemblyId: 'assemblyId',
          destinationListId: 'destinationListId',
        })
      );
    });
  });

  describe('clearInMemoryDatabase', () => {
    it(`should dispatch an action to clear in memory database`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      subject.clearInMemoryDatabase();

      expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.clearInMemoryDatabase());
    });
  });

  it('assemblies$ should return assemblies', () => {
    const expectedAssemblies = [
      { id: '422875', path: 'List', assetName: 'New Assembly' },
      { id: '741292', path: 'List2/Pipe', assetName: 'Pipe Assembly' },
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

  // describe('getRootLists', () => {
  //   it(`should dispatch an action to get root lists`, () => {
  //     const subject = TestBed.inject(AssembliesFacade);
  //     subject.getRootLists();

  //     expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.getRootLists());
  //   });
  // });

  // describe('addExpandedListKey', () => {
  //   it(`should dispatch an action to add expanded list key `, () => {
  //     const subject = TestBed.inject(AssembliesFacade);
  //     const listKeyExpected = 'test1234';
  //     subject.addExpandedListKey(listKeyExpected);

  //     expect(store.dispatch).toHaveBeenCalledWith(
  //       AssembliesActions.addExpandedListKey({ listKey: listKeyExpected })
  //     );
  //   });
  // });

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

  // it('setRootListId should dispatch setRootListId action', () => {
  //   const storeMock = TestBed.inject(Store);
  //   storeMock.dispatch = jest.fn();
  //   const subject = TestBed.inject(AssembliesFacade);
  //   const selectedListId = '123';

  //   subject.setRootListId(selectedListId);

  //   expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.setRootListId({ listId: selectedListId }));
  // });

  it('duplicateAssembly should dispatch duplicateAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedId = '123456';

    subject.duplicateAssembly(expectedId);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.duplicateAssembly({ assemblyId: '123456' }));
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

  // describe('selectedRootListName$', () => {
  //   it('should return the selected root list name', () => {
  //     const expectedSelectedIndustry = 'Mechanical';
  //     jest.spyOn(store, 'select').mockImplementation((selector) => {
  //       if (selector === assembliesQuery.getSelectedRootListName) {
  //         return of(expectedSelectedIndustry);
  //       }
  //     });
  //     const subject = TestBed.inject(AssembliesFacade);

  //     const emits = [];
  //     subject.selectedRootListName$.subscribe((selectedIndustry) => emits.push(selectedIndustry));
  //     expect(emits[0]).toEqual(expectedSelectedIndustry);
  //   });
  // });
});
