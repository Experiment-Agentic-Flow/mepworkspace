import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  Assembly,
  AssemblyItemUi,
  AssemblyItemUpdate,
  CalculationBaseType,
  ContentList,
  ItemSourceType,
  ListCategories,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import * as AssembliesActions from './assemblies.actions';
import * as AssembliesOrchestratorActions from './assemblies-orchestrator.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesPartialState, AssembliesState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';
import { provideMockActions } from '@ngrx/effects/testing';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('AssembliesFacade', () => {
  const initialState: AssembliesState = <any>{
    assemblyItems: [],
    searchForItemsFailed: false,
    selectedCategories: {} as ListCategories,
    selectedList: null,
    selectedAssembly: undefined,
    error: null,
    saveListStatus: null,
    isSpinnerVisible: false,
    assemblies: [],
    assembliesLoaded: false,
    splitterConfigurations: [],
    trackingAssemblyItems: [],
    showOrderedContent: false,
    selectedDesignationInUse: false,
    selectedListInUse: false,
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
      measureType: MeasureType.Count,
      quantity: 1,
      frequency: 2,
      size: 'small',
      price: 10,
      labor: 5,
      priceUnit: 2,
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
      sourceId: 'sourceId2',
      source: 'source2',
      calculationBase: CalculationBaseType.Length,
      measureType: MeasureType.Length,
      quantity: 3,
      frequency: 4,
      size: 'medium',
      price: 20,
      labor: 10,
      priceUnit: 4,
      laborUnit: 2,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    },
    {
      id: '3',
      itemDescription: 'Item 3',
      sourceId: 'sourceId3',
      source: 'source3',
      calculationBase: CalculationBaseType.Absolute,
      measureType: MeasureType.Count,
      quantity: 5,
      frequency: 6,
      size: 'large',
      price: 30,
      labor: 15,
      priceUnit: 6,
      laborUnit: 3,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    },
  ];

  const router: Router = {
    navigate: () => {},
  } as any;
  let store: MockStore<AssembliesPartialState>;

  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        AssembliesFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: Router, useFactory: () => router },
      ],
    });

    store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesFacade);
    expect(subject).toBeTruthy();
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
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

  it('loadAssemblyItems should dispatch loadAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);

    subject.loadAssemblyItems('id', 'category');

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.loadAssemblyItems({ selectedAssemblyId: 'id', assemblyCategory: 'category' })
    );
  });

  it('selectedListChanged should dispatch a selectList action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedContentList = { id: '123456', description: 'List1' } as ContentList;

    subject.selectedListChanged(expectedContentList);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.selectList({ selectedList: expectedContentList }));
  });

  it('getError$ should return  error', () => {
    const store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getError) {
        return of({ error: 'error' });
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store, actions$);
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

    const subject = new AssembliesFacade(store, actions$);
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

    subject.createAssembly(AssemblyCategory.Assembly);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.createAssembly({ assemblyCategory: AssemblyCategory.Assembly })
    );
  });

  it('saveAssembly should dispatch saveAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const description = 'Test Assembly';
    const assemblyCategory = AssemblyCategory.Designation;
    const assemblyType = AssemblyType.LengthAndCount;

    subject.saveAssembly(description, assemblyItems, assemblyCategory, assemblyType);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.saveAssembly({
        name: 'Test Assembly',
        assemblyItems: assemblyItems,
        assemblyType: assemblyType,
        assemblyCategory: AssemblyCategory.Designation,
      })
    );
  });

  it('saveNewAssembly should dispatch saveNewAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const description = 'Test Assembly';
    const assemblyType = AssemblyType.LengthAndCount;

    subject.saveNewAssembly(description, AssemblyCategory.Assembly, assemblyItems, assemblyType);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.saveNewAssembly({
        name: 'Test Assembly',
        assemblyCategory: AssemblyCategory.Assembly,
        assemblyItems: assemblyItems,
        assemblyType: assemblyType,
      })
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

  it('addSearchItem should dispatch addAssemblyItem action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyCategory = AssemblyCategory.Designation;
    const assemblyItem: AssemblyItemUi = {
      id: '1',
      itemDescription: 'Item 1',
      sourceId: 'sourceId1',
      source: 'source1',
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      quantity: 1,
      frequency: 2,
      size: 'small',
      price: 10,
      labor: 5,
      priceUnit: 2,
      laborUnit: 1,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    subject.addSearchItem(assemblyItem, assemblyCategory);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.addSearchItem({ item: assemblyItem, assemblyCategory: AssemblyCategory.Designation })
    );
  });

  it('addSearchedAssemblyItems should dispatch addSearchedAssemblyItems action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const assemblyItem: AssemblyItemUi = {
      id: '1',
      itemDescription: 'Item 1',
      sourceId: 'sourceId1',
      source: 'source1',
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      quantity: 1,
      frequency: 2,
      size: 'small',
      price: 10,
      labor: 5,
      priceUnit: 2,
      laborUnit: 1,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    subject.addSearchedAssemblyItems(assemblyItem);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.addSearchedAssemblyItems({ item: assemblyItem }));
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
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 2,
        size: 'small',
        price: 10,
        labor: 5,
        priceUnit: 2,
        laborUnit: 1,
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    ];

    subject.searchForItems(assemblyItems);

    expect(store.dispatch).toHaveBeenCalledWith(AssembliesActions.searchForItems({ assemblyItems: assemblyItems }));
  });

  describe('deleteAssemblyItem', () => {
    it('should dispatch an action to delete assembly item', () => {
      const subject = TestBed.inject(AssembliesFacade);

      const assemblyId = 'test';
      const assemblyCategory = AssemblyCategory.Designation;
      subject.deleteAssemblyItem(assemblyId, assemblyCategory);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.deleteAssemblyItem({ id: assemblyId, assemblyCategory: AssemblyCategory.Designation })
      );
    });
  });

  describe('updateAssembly', () => {
    it(`should dispatch an action to start the orchestration of updating the assembly`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const name = 'Test Assembly';
      const assemblyItems: AssemblyItemUi[] = [<any>{ id: '12345' }];
      const assemblyCategory = AssemblyCategory.Designation;
      const assemblyType = AssemblyType.LengthAndCount;

      const assemblyRequest = {
        transactionId: 'test-transaction-id',
        assemblyId: 'test-assembly-id',
        name,
        assemblyItems,
        assemblyCategory,
        assemblyType,
      };

      subject.updateAssembly(assemblyRequest);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesOrchestratorActions.startUpdateAssembly({ assemblyRequest })
      );
    });
  });

  describe('createAssembly', () => {
    it(`should dispatch an action to start the orchestration of createing the assembly and set to create to true`, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const name = 'Test Assembly';
      const assemblyItems: AssemblyItemUi[] = [<any>{ id: '12345' }];
      const assemblyCategory = AssemblyCategory.Designation;
      const assemblyType = AssemblyType.LengthAndCount;

      const assemblyRequest = {
        transactionId: 'test-transaction-id',
        assemblyId: 'test-assembly-id',
        name,
        assemblyItems,
        assemblyCategory,
        assemblyType,
      };

      const expected = {
        transactionId: 'test-transaction-id',
        assemblyId: 'test-assembly-id',
        name,
        assemblyItems,
        assemblyCategory,
        assemblyType,
        toCreate: true,
      };

      subject.createAssemblyUsingOrchestration(assemblyRequest);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesOrchestratorActions.startCreateAssembly({ assemblyRequest: expected })
      );
    });
  });

  describe('updateAssemblyItem', () => {
    it(`should dispatch an action to update item quantity `, () => {
      const subject = TestBed.inject(AssembliesFacade);
      const assemblyUpdate: AssemblyItemUpdate = {
        id: '1',
        quantity: 10.23,
        frequency: 1.23,
        calculationBase: CalculationBaseType.Absolute,
      };

      subject.updateAssemblyItem(assemblyUpdate);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssembliesActions.updateAssemblyItem({ assemblyItemUpdate: assemblyUpdate })
      );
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

  it('assemblyOrchestrationRequest$ should return the assemblyOrchestrationRequest', () => {
    const expected = { assemblyId: '12345' };
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getAssemblyOrchestrationRequest) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(AssembliesFacade);

    const emits = [];
    subject.assemblyOrchestrationRequest$.subscribe((category) => emits.push(category));
    expect(emits[0]).toEqual(expected);
  });

  it('selectedDesignationInUse$ should return selectedDesignationInUse', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getIsDesignationInUse) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store, actions$);
    const emits = [];

    subject.selectedDesignationInUse$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('selectedListInUse$ should return selectedListInUse', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === assembliesQuery.getSelectedListInUse) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = new AssembliesFacade(store, actions$);
    const emits = [];

    subject.selectedListInUse$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  describe('moveAssembly', () => {
    it('should dispatch an action containing the assembly header id, lower bound id, upper bound id and destination list id', () => {
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(AssembliesFacade);

      subject.moveAssembly('assembly-id', 'lower-bound-id', 'upper-bound-id', 'destination-list-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssembliesActions.moveAssembly({
          assemblyId: 'assembly-id',
          lowerBoundId: 'lower-bound-id',
          upperBoundId: 'upper-bound-id',
          destinationListId: 'destination-list-id',
        })
      );
    });

    it('should dispatch a moveAssemblySuccess action when assembly was successfully moved', () => {
      const subject = TestBed.inject(AssembliesFacade);
      const emits = [];
      subject.assemblyMovedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssembliesActions.moveAssemblySuccess());

      // Assert
      expect(emits.length).toEqual(1);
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

  it('deleteAssembly should dispatch deleteAssembly action', () => {
    const subject = TestBed.inject(AssembliesFacade);
    const expectedId = '123456';
    const assemblyCategory = AssemblyCategory.Designation;

    subject.deleteAssembly(expectedId, assemblyCategory);

    expect(store.dispatch).toHaveBeenCalledWith(
      AssembliesActions.deleteAssembly({ assemblyId: '123456', assemblyCategory: AssemblyCategory.Designation })
    );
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

  [true, false].forEach((value) => {
    it('searchForItemsFailed$ should return correct state status', () => {
      const expectedValue = value;
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(assembliesQuery.getSearchForItemsFailedStatus, expectedValue);

      const subject = TestBed.inject(AssembliesFacade);

      const emits = [];
      subject.searchForItemsFailed$.subscribe((assemblyItemsLoaded) => emits.push(assemblyItemsLoaded));
      expect(emits[0]).toEqual(expectedValue);
    });
  });

  describe('showOrderedContent', () => {
    it('should dispatch an showOrderedContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);

      // Act
      subject.showOrderedContent();

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.showOrderedContent());
    });
  });

  it('isOrderedContentShown signal should return value from getIsOrderedContentShown', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(assembliesQuery.getIsOrderedContentShown, true);

    const subject = TestBed.inject(AssembliesFacade);
    expect(subject.isOrderedContentShown()).toEqual(true);
  });

  describe('loadDesignations', () => {
    it('should dispatch a loadDesignations action', () => {
      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(AssembliesFacade);
      const listId = 'test-list-id';
      // Act
      subject.loadDesignations(listId);

      // Assert
      expect(storeMock.dispatch).toHaveBeenCalledWith(AssembliesActions.loadDesignations({ listId }));
    });
  });
  });
