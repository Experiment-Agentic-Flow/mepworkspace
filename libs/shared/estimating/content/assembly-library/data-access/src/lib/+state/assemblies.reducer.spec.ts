import {
  Assembly,
  AssemblyItemUi,
  AssemblyItemUpdate,
  CalculationBaseType,
  ContentList,
  ItemsResponse,
  ListCategories,
  ListStatusMode,
  MeasureType,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import * as AssembliesActions from './assemblies.actions';
import * as AssembliesOrchestratorActions from './assemblies-orchestrator.actions';
import { AssembliesState, initialState as defaultInitialState, reducer } from './assemblies.reducer';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import * as AiDesignationsActions from './ai-designations/ai-designations.actions';

describe('Assemblies Reducer', () => {
  let initialState: AssembliesState;

  beforeEach(() => {
    initialState = {
      assemblyItems: [],
      searchForItemsFailed: false,
      selectedCategories: {} as ListCategories,
      selectedList: null,
      selectedAssembly: {} as Assembly,
      error: {},
      saveListStatus: ListStatusMode.None,
      trackingAssemblyItems: [],
      isSpinnerVisible: false,
      assemblies: [],
      assembliesLoaded: false,
      splitterConfigurations: [],
      showOrderedContent: false,
      showAISchedulesPreviewPanel: false,
      aiSchedules: [],
      aiSelectedDrawing: null,
      selectedDesignationInUse: undefined,
      aiSchedulesInProgress: [],
    };
  });

  describe('setSelectedCategories', () => {
    it('should set the categories to the selection', () => {
      const categories: ListCategories = {
        rootIdentifier: 'DummyRootIdentifier',
      };
      const setSelectedCategoriesAction = AssembliesActions.setSelectedCategories({ categories });
      initialState.selectedCategories = null;

      const newState = reducer(initialState, setSelectedCategoriesAction);
      expect(newState).toEqual({ ...initialState, selectedCategories: categories });
    });
  });

  describe('loadAssemblyItemsSuccess', () => {
    it('should set the initialization of creator on true', () => {
      initialState.isSpinnerVisible = true;

      const assemblyItems = [
        {
          id: '1',
        },
      ] as AssemblyItemUi[];
      const loadAssemblyItemsSuccessAction = AssembliesActions.loadAssemblyItemsSuccess({
        assemblyId: 'id',
        items: assemblyItems,
        assemblyCategory: AssemblyCategory.Designation,
      });

      const newState = reducer(initialState, loadAssemblyItemsSuccessAction);
      expect(newState).toEqual({ ...initialState, isSpinnerVisible: false });
    });
  });

  describe('startUpdateAssembly', () => {
    it('should set the assemblyOrchestrationRequest object', () => {
      initialState.assemblyOrchestrationRequest = null;

      const startUpdateAssemblyAction = AssembliesOrchestratorActions.startUpdateAssembly({
        assemblyRequest: <any>{
          name: 'New Assembly Name',
          assemblyItems: [],
          assemblyCategory: AssemblyCategory.Designation,
          assemblyType: AssemblyType.LengthAndCount,
        },
      });

      const newState = reducer(initialState, startUpdateAssemblyAction);
      expect(newState).toEqual({
        ...initialState,
        assemblyOrchestrationRequest: {
          name: 'New Assembly Name',
          assemblyItems: [],
          assemblyCategory: AssemblyCategory.Designation,
          assemblyType: AssemblyType.LengthAndCount,
        },
        isSpinnerVisible: true,
      });
    });
  });

  describe('startCreateAssembly', () => {
    it('should set the assemblyOrchestrationRequest object', () => {
      initialState.assemblyOrchestrationRequest = null;

      const startCreateAssemblyAction = AssembliesOrchestratorActions.startCreateAssembly({
        assemblyRequest: <any>{
          name: 'New Assembly Name',
          assemblyItems: [],
          assemblyCategory: AssemblyCategory.Designation,
          assemblyType: AssemblyType.LengthAndCount,
        },
      });

      const newState = reducer(initialState, startCreateAssemblyAction);
      expect(newState).toEqual({
        ...initialState,
        assemblyOrchestrationRequest: {
          name: 'New Assembly Name',
          assemblyItems: [],
          assemblyCategory: AssemblyCategory.Designation,
          assemblyType: AssemblyType.LengthAndCount,
        },
        isSpinnerVisible: true,
      });
    });
  });

  describe('updateAssemblyFailed', () => {
    it('should set the assemblyOrchestrationRequest to undefined', () => {
      initialState.assemblyOrchestrationRequest = <any>{
        assemblyId: '123',
      };

      const newState = reducer(initialState, AssembliesOrchestratorActions.updateAssemblyFailed);
      expect(newState).toEqual({
        ...initialState,
        assemblyOrchestrationRequest: undefined,
      });
    });
  });

  describe('showAISchedulesPreviewPanel', () => {
    it('should set the showAISchedulesPreviewPanel value to the opposite of its current value', () => {
      initialState.showAISchedulesPreviewPanel = false;

      const newState = reducer(initialState, AiDesignationsActions.showAISchedulesPreviewPanel);

      expect(newState).toEqual({
        ...initialState,
        showAISchedulesPreviewPanel: true,
      });
    });
  });

   describe('deleteAllSchedules', () => {
    it('should delete all ai schedules and close the preview panel', () => {
      initialState.showAISchedulesPreviewPanel = true;
      initialState.aiSchedules = <any>[ 
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const newState = reducer(initialState, AiDesignationsActions.deleteAllSchedules);

      expect(newState).toEqual({
        ...initialState,
        showAISchedulesPreviewPanel: false,
        aiSchedules: [],
      });
    });
  });

  describe('drawingSelected', () => {
    it('should set the aiSelectedDrawing value to the selected drawing', () => {
      const selectedDrawing = <any>{ id: 'drawing-123' };
      initialState.aiSelectedDrawing = null;

      const newState = reducer(initialState, AiDesignationsActions.drawingSelected({ drawing: selectedDrawing }));

      expect(newState).toEqual({
        ...initialState,
        aiSelectedDrawing: selectedDrawing,
      });
    });
  });

  describe('createAiDesignationsCancelled', () => {
    it('should remove the schedule with the passed drawing id and the drawingId from the list of drawings in progress', () => {
      initialState.aiSchedules = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];
      initialState.currentSchedule = <any>{ id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' };
      initialState.aiSchedulesInProgress = ['drawing-456', 'drawing-789'];

      const action = AiDesignationsActions.createAiDesignationsCancelled({ drawingId: 'drawing-456' });
      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules.length).toBe(1);
      expect(result.aiSchedules).toEqual([{ id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' }]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.currentSchedule).toBeNull();
      expect(result.aiSchedulesInProgress).toEqual(['drawing-789']);
    });
  });

  describe('getAiDesignationsSuccess', () => {
    it('should set the list name on the schedule with the correct drawing id', () => {
      initialState.aiSchedules = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];
      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };

      const action = AiDesignationsActions.getAiDesignationsSuccess({ listName: 'schedule 2_2025-10-1-9-30' });
      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules.length).toBe(3);
      expect(result.aiSchedules[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedules[2]).toEqual({ id: '2', name: 'schedule 2_2025-10-1-9-30', drawingId: 'drawing-456' });
      expect(result.aiSchedules[1]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
      expect(result.currentSchedule).toBeNull();
      expect(result.showAISchedulesPreviewPanel).toBe(true);
    });
  });

  describe('getAiDesignationsNoResultsFound', () => {
    it(`should add the returned schedule to the schedules list, set current schedule to null and hide the preview panel
      and remove the drawingId from the list of drawings in progress`, () => {
      initialState.aiSchedules = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];
      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };
      initialState.showAISchedulesPreviewPanel = true;
      initialState.aiSchedulesInProgress = ['drawing-456', 'drawing-789'];

      const action = AiDesignationsActions.getAiDesignationsNoResultsFound({
        aiSchedule: <any>{ id: '2', name: '', drawingId: 'drawing-456' },
      });
      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules.length).toBe(3);
      expect(result.aiSchedules[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedules[2]).toEqual({ id: '2', name: '', drawingId: 'drawing-456' });
      expect(result.aiSchedules[1]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
      expect(result.currentSchedule).toBeNull();
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.aiSchedulesInProgress).toEqual(['drawing-789']);
    });
  });

  describe('getAiDesignationsFailed', () => {
    it(`should add the returned schedule to the schedules list, set current schedule to null and hide the preview panel
       and remove the drawingId from the list of drawings in progress`, () => {
      initialState.aiSchedules = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];
      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };
      initialState.showAISchedulesPreviewPanel = true;
      initialState.aiSchedulesInProgress = ['drawing-456', 'drawing-789'];

      const action = AiDesignationsActions.getAiDesignationsFailed({
        aiSchedule: <any>{ id: '', name: '', drawingId: 'drawing-456' },
      });
      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules.length).toBe(3);
      expect(result.aiSchedules[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedules[2]).toEqual({ id: '', name: '', drawingId: 'drawing-456' });
      expect(result.aiSchedules[1]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
      expect(result.currentSchedule).toBeNull();
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.aiSchedulesInProgress).toEqual(['drawing-789']);
    });
  });

  describe('getAiDesignationsReturned', () => {
    it('should set the currentSchedule and remove the drawing Id from the list of drawings in progress', () => {
      initialState.currentSchedule = null;
      initialState.aiSchedulesInProgress = ['drawing-123', 'drawing-456'];
      const action = AiDesignationsActions.getAiDesignationsReturned({
        aiSchedule: <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
      });

      const result: AssembliesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedulesInProgress).toEqual(['drawing-456']);
    });
  });

  describe('orchestrateGetAiDesignations', () => {
    it('should add the current selected drawing id to the list of drawings in progress', () => {
      const action = AiDesignationsActions.orchestrateGetAiDesignations({
        aiDesignationsRequest: <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
      });

      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedulesInProgress).toEqual(['drawing-123']);
    });
  });

  describe('createAiDesignationsSuccess', () => {
    it('should remove the schedule with the returned drawing id', () => {
      initialState.aiSchedules = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const action = AiDesignationsActions.createAiDesignationsSuccess({ drawingId: 'drawing-456' });
      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules.length).toBe(1);
      expect(result.aiSchedules).toEqual([{ id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' }]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
    });
  });

  describe('aiDesignationDescriptionChanged', () => {
    it('should update the description of the designation in the schedule', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedules = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description' }],
        },
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Old Description' }],
        },
      ];

      const action = AiDesignationsActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules[0].designations[0].description).toBe(newDescription);
      expect(result.aiSchedules[1].designations[0].description).toBe('Old Description');
    });

    it('should not update the description of the designation if the schedule is not in state', () => {
      const scheduleId = 'schedule-2';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedules = [
        {
          id: '123',
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description' }],
        },
        {
          id: '456',
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Old Description' }],
        },
      ];

      const action = AiDesignationsActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: AssembliesState = reducer(initialState, action);

      expect(result.aiSchedules[0].designations[0].description).toBe('Old Description');
      expect(result.aiSchedules[1].designations[0].description).toBe('Old Description');
    });
  });

  describe('createAssemblyFailed', () => {
    it('should set the assemblyOrchestrationRequest to undefined', () => {
      initialState.assemblyOrchestrationRequest = <any>{
        assemblyId: '123',
      };

      const newState = reducer(initialState, AssembliesOrchestratorActions.createAssemblyFailed);
      expect(newState).toEqual({
        ...initialState,
        assemblyOrchestrationRequest: undefined,
      });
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
    expect(newState).toEqual({ ...state, selectedList: selectedList, selectedAssembly: null });
  });

  it('resetError - should  set error on null and saveListStatus to None', () => {
    const resetErrorAction = AssembliesActions.resetError();
    initialState.error = { error: 'error' };

    const newState = reducer(initialState, resetErrorAction);
    expect(newState).toEqual({ ...initialState, error: null, saveListStatus: ListStatusMode.None });
  });

  describe('addSearchItemSuccess', () => {
    it('should add a new AssemblyItemUi to state and set isSpinnerVisible to false', () => {
      const newAssemblyItem: AssemblyItemUi = {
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
        isQuotedItem: false,
      };
      const action = AssembliesActions.addSearchItemSuccess({ assemblyItem: newAssemblyItem });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        isSpinnerVisible: false,
        assemblyItems: [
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
            isQuotedItem: false,
          },
        ],
      });
    });
  });

  describe('addSearchedAssemblyItemsSuccess', () => {
    it('should add an array of new AssemblyItemUi items to state and set isSpinnerVisible to false', () => {
      const newAssemblyItems: any = [
        { id: '1', itemDescription: 'Item 1' },
        { id: '2', itemDescription: 'Item 2' },
      ];
      const action = AssembliesActions.addSearchedAssemblyItemsSuccess({ assemblyItems: newAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: [
          { id: '1', itemDescription: 'Item 1' },
          { id: '2', itemDescription: 'Item 2' },
        ],
        isSpinnerVisible: false,
      });
    });
  });

  describe('addAssemblyItems', () => {
    it('should add new AssemblyItemUis to state', () => {
      const newAssemblyItems: AssemblyItemUi[] = [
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
          isQuotedItem: false,
        },
        {
          id: '2',
          itemDescription: 'Item 2',
          sourceId: 'sourceId2',
          source: 'source2',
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
          isQuotedItem: false,
        },
      ];
      const action = AssembliesActions.addAssemblyItems({ assemblyItems: newAssemblyItems });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: newAssemblyItems,
        trackingAssemblyItems: newAssemblyItems,
      });
    });
  });

  describe('saveAssemblySuccess', () => {
    [
      AssembliesActions.saveAssemblySuccess,
      AssembliesOrchestratorActions.updateAssemblySuccess,
      AssembliesOrchestratorActions.createAssemblySuccess,
    ].forEach((action) => {
      it('should set selectAssembly and update assemblies and items on update action', () => {
        const expectedAssembly = { id: '1' } as Assembly;
        const assemblies = [
          { id: '1', description: 'Dimmer Assembly' },
          { id: '2', description: 'Pipe Assembly' },
        ] as Assembly[];

        initialState.assemblies = assemblies;
        const assemblyItems: AssemblyItemUi[] = [
          {
            id: '456',
            itemDescription: 'Item 1',
            sourceId: 'sourceId1',
            source: 'source1',
            calculationBase: CalculationBaseType.Count,
            measureType: MeasureType.Count,
            quantity: 1,
            frequency: 2,
            size: '1x',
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
            isQuotedItem: false,
          },
          {
            id: '456',
            itemDescription: 'Item 2',
            sourceId: 'sourceId2',
            source: 'source2',
            calculationBase: CalculationBaseType.Length,
            measureType: MeasureType.Length,
            quantity: 1,
            frequency: 2,
            size: '2x',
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
            isQuotedItem: false,
          },
        ];
        initialState.assemblyItems = assemblyItems;
        initialState.assemblyOrchestrationRequest = { assemblyId: '123' } as any;

        const state = Object.freeze({ ...initialState });
        const expectedAssemblies = [{ id: '1' }, { id: '2', description: 'Pipe Assembly' }] as Assembly[];

        const expectedAssemblyItems = assemblyItems.map((item) => {
          return { ...item, id: '123' };
        });

        const itemResponse: ItemsResponse = {
          createdItems: [
            {
              index: 0,
              itemId: '123',
            },
            {
              index: 1,
              itemId: '123',
            },
          ],
        };
        const selectAssemblyAction = action({
          assembly: expectedAssembly,
          itemsResponse: itemResponse,
          transactionId: 'transactionId',
        });

        const newState = reducer(state, selectAssemblyAction);
        expect(newState).toEqual({
          ...state,
          selectedAssembly: expectedAssembly,
          assemblyItems: expectedAssemblyItems,
          trackingAssemblyItems: expectedAssemblyItems,
          isSpinnerVisible: false,
          assemblies: expectedAssemblies,
          assemblyOrchestrationRequest: undefined,
        });
      });
    });
  });

  ['saveAssembly', 'saveNewAssembly', 'addSearchedAssemblyItems', 'addSearchItem'].forEach((action) => {
    describe(action, () => {
      it('should set isSpinnerVisible on true', () => {
        const expectedItem = true;
        const selectAssemblyAction = AssembliesActions.saveAssembly({
          name: 'name',
          assemblyItems: [],
          assemblyCategory: AssemblyCategory.Assembly,
        });

        const newState = reducer(initialState, selectAssemblyAction);
        expect(newState).toEqual({ ...initialState, isSpinnerVisible: expectedItem });
      });
    });
  });

  describe('selectAssembly', () => {
    it('selectAssembly - should set the selected Assembly', () => {
      const selectedAssembly = {
        id: '1',
        description: 'Assembly 1',
        created: new Date('01.02.2024'),
        modified: new Date('01.02.2024'),
      } as Assembly;
      initialState.selectedAssembly = {} as Assembly;
      const state = Object.freeze({ ...initialState });
      const selectAssemblyAction = AssembliesActions.selectAssembly({
        assembly: selectedAssembly,
      });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({ ...state, selectedAssembly: selectedAssembly });
    });

    it('selectAssembly - should set the selected designation usage count to undefined when no assembly is selected', () => {
      const state = Object.freeze({ ...initialState });
      const selectAssemblyAction = AssembliesActions.selectAssembly({
        assembly: null,
      });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({ ...state, selectedAssembly: null, selectedDesignationUsageCount: undefined });
    });

    it('selectAssembly - should not change the selected designation usage count when assembly is selected', () => {
      const selectedAssembly = {
        id: '1',
        description: 'Assembly 1',
        created: new Date('01.02.2024'),
        modified: new Date('01.02.2024'),
      } as Assembly;
      initialState.selectedAssembly = {} as Assembly;
      initialState.selectedDesignationInUse = false;
      const state = Object.freeze({ ...initialState });
      const selectAssemblyAction = AssembliesActions.selectAssembly({
        assembly: selectedAssembly,
      });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({ ...state, selectedAssembly: selectedAssembly, selectedDesignationInUse: false });
    });
  });

  describe('deleteAssemblyItem', () => {
    it('deleteAssemblyItem - should set the selected Assembly', () => {
      let item = {
        id: '456',
        itemDescription: 'Item 1',
        sourceId: 'sourceId1',
        source: 'source1',
        calculationBase: CalculationBaseType.Count,
        quantity: 1,
        frequency: 2,
        size: '1x',
        price: 10,
        labor: 5,
        priceUnit: 2,
        laborUnit: 1,
      } as AssemblyItemUi;
      initialState.assemblyItems = [item];
      const state = Object.freeze({ ...initialState });
      const selectAssemblyAction = AssembliesActions.deleteAssemblyItem({
        id: '456',
        assemblyCategory: AssemblyCategory.Designation,
      });

      const newState = reducer(state, selectAssemblyAction);
      expect(newState).toEqual({ ...state, assemblyItems: [] });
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
      const assemblyItems: AssemblyItemUi[] = [
        {
          id: '1',
          itemDescription: 'Item 1',
          sourceId: 'sourceId1',
          source: 'source1',
          calculationBase: CalculationBaseType.Absolute,
          measureType: MeasureType.Count,
          quantity: 12.34,
          frequency: 1.23,
          size: '1x',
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
          isQuotedItem: false,
        },
      ];

      const assemblyUpdate: AssemblyItemUpdate = {
        id: '1',
        quantity: 12.34,
        frequency: 1.23,
        calculationBase: CalculationBaseType.Length,
        isQuotedItem: true,
      };

      const expectedAssemblyItem: AssemblyItemUi = {
        ...assemblyItems[0],
        quantity: assemblyUpdate.quantity,
        frequency: assemblyUpdate.frequency,
        calculationBase: assemblyUpdate.calculationBase,
        sanitizedProps: {},
        isQuotedItem: true,
      };

      const expectedAssemblyItems = [expectedAssemblyItem];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.updateAssemblyItem({ assemblyItemUpdate: assemblyUpdate });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: expectedAssemblyItems,
      });
    });

    it('should update the sanitized props', () => {
      const assemblyItems: AssemblyItemUi[] = [
        {
          id: '1',
          itemDescription: 'Item 1',
          sourceId: 'sourceId1',
          source: 'source1',
          calculationBase: CalculationBaseType.Absolute,
          measureType: MeasureType.Count,
          quantity: 12.34,
          frequency: 1.23,
          size: '1x',
          price: 10,
          labor: 5,
          priceUnit: 2,
          laborUnit: 1,
          sanitizedProps: {
            frequency: 'NULL',
            quantity: 'NULL',
            calculationBase: 'NULL',
          },
          catalogNumber: 'catalogNumber',
          manufacturerName: 'manufacturerName',
          installationType: 'installationType',
          color: 'color',
          material: 'material',
          finish: 'finish',
          isQuotedItem: false,
        },
      ];

      const assemblyUpdate: AssemblyItemUpdate = {
        id: '1',
        quantity: 12.34,
        frequency: 1.23,
        calculationBase: CalculationBaseType.Length,
        sanitizedProps: {
          frequency: 'NULL',
          quantity: 'NULL',
          calculationBase: null,
        },
        isQuotedItem: false,
      };

      const expectedAssemblyItem: AssemblyItemUi = {
        ...assemblyItems[0],
        quantity: assemblyUpdate.quantity,
        frequency: assemblyUpdate.frequency,
        calculationBase: assemblyUpdate.calculationBase,
        sanitizedProps: assemblyUpdate.sanitizedProps,
      };

      const expectedAssemblyItems = [expectedAssemblyItem];

      initialState.assemblyItems = assemblyItems;
      const action = AssembliesActions.updateAssemblyItem({ assemblyItemUpdate: assemblyUpdate });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: expectedAssemblyItems,
      });
    });

    it('can not update because id is different', () => {
      const assemblyItems: AssemblyItemUi[] = [
        {
          id: '456',
          itemDescription: 'Item 1',
          sourceId: 'sourceId1',
          source: 'source1',
          calculationBase: CalculationBaseType.Absolute,
          measureType: MeasureType.Count,
          quantity: 12.34,
          frequency: 1.23,
          size: '1x',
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
          isQuotedItem: false,
        },
      ];

      const assemblyUpdate: AssemblyItemUpdate = {
        id: '1',
        quantity: 12.34,
        frequency: 1.23,
        calculationBase: CalculationBaseType.Absolute,
        isQuotedItem: false,
      };

      const expectedAssemblyItems = [...assemblyItems];
      initialState.assemblyItems = assemblyItems;

      const action = AssembliesActions.updateAssemblyItem({ assemblyItemUpdate: assemblyUpdate });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...initialState,
        assemblyItems: expectedAssemblyItems,
      });
    });
  });

  describe('loadAssemblyItems', () => {
    it('should load empty assembly items ', () => {
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.loadAssemblyItems({
        selectedAssemblyId: '',
        assemblyCategory: AssemblyCategory.Designation,
      });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
        assemblyItems: [],
        topazItems: [],
      });
    });
  });

  describe('createAssembly', () => {
    it('create an empty Assembly ', () => {
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.createAssembly({ assemblyCategory: 'test category' });
      const newState = reducer(initialState, action);

      expect(newState).toEqual({
        ...state,
        assemblyItems: [],
        topazItems: [],
        selectedAssembly: null,
      });
    });
  });

  describe('saveAssemblyEditAssemblySucces', () => {
    it('should set assembly and flags to false', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [
        { id: '11', description: 'Dimmer Assembly' },
        { id: '2345', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });

      const assembly = {
        id: '11',
        description: 'New Assembly Description',
      } as Assembly;

      const action = AssembliesActions.saveAssemblyEditAssemblySucces({ assembly });
      const newState = reducer(state, action);

      const expectedAssemblies = [
        { id: '11', description: 'New Assembly Description' },
        { id: '2345', description: 'Pipe Assembly' },
      ];

      expect(newState).toEqual({
        ...state,
        selectedAssembly: assembly,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });
  });

  describe('saveAssemblyEditAssemblySuccessItemsFailure', () => {
    it('should set assembly and flags to false', () => {
      initialState.isSpinnerVisible = true;
      const assemblies = [
        { id: '11', description: 'Dimmer Assembly' },
        { id: '2345', description: 'Pipe Assembly' },
      ] as Assembly[];

      initialState.assemblies = assemblies;
      const state = Object.freeze({ ...initialState });

      const assembly = {
        id: '11',
        description: 'New Assembly Description',
      } as Assembly;

      const action = AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({ assembly });
      const newState = reducer(state, action);

      const expectedAssemblies = [
        { id: '11', description: 'New Assembly Description' },
        { id: '2345', description: 'Pipe Assembly' },
      ];

      expect(newState).toEqual({
        ...state,
        selectedAssembly: assembly,
        assemblies: expectedAssemblies,
        isSpinnerVisible: false,
      });
    });
  });

  describe('saveAssemblyItemsSuccessEditAssemblyFailure', () => {
    it('should set the correct ids for assembly items', () => {
      initialState.isSpinnerVisible = true;
      const assemblyItems = [{ itemDescription: 'Pipe 1' }, { itemDescription: 'Pipe 2' }] as AssemblyItemUi[];

      initialState.assemblyItems = assemblyItems;
      const state = Object.freeze({ ...initialState });

      const itemsResponse = {
        createdItems: [
          { index: 0, itemId: '11' },
          { index: 1, itemId: '2345' },
        ],
      } as ItemsResponse;

      const action = AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure({ itemsResponse });
      const newState = reducer(state, action);

      const expectedAssemblyItems = [
        { id: '11', itemDescription: 'Pipe 1' },
        { id: '2345', itemDescription: 'Pipe 2' },
      ];

      expect(newState).toEqual({
        ...state,
        assemblyItems: expectedAssemblyItems,
        trackingAssemblyItems: expectedAssemblyItems,
        isSpinnerVisible: false,
      });
    });
  });

  describe('moveAssembly', () => {
    it('should set isSpinnerVisible to true', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const action = AssembliesActions.moveAssembly({
        assemblyId: '1',
        lowerBoundId: '2',
        upperBoundId: '3',
        destinationListId: '4',
      });
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: true,
      });
    });
  });

  describe('moveAssemblyToDifferentListSuccess', () => {
    it('should set isSpinnerVisible to false', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblyToDifferentListSuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.isSpinnerVisible).toBe(false);
    });

    it('should set selectedAssembly to null,', () => {
      initialState.selectedAssembly = { id: '1' } as Assembly;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblyToDifferentListSuccess({ assemblyId: '11' });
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

      const action = AssembliesActions.moveAssemblyToDifferentListSuccess({ assemblyId: '11' });
      const newState = reducer(state, action);

      expect(newState.selectedAssembly).toBeNull();
      expect(newState.assemblies).toEqual(expectedAssemblies);
    });
  });

  describe('moveAssemblySuccess', () => {
    it('should set isSpinnerVisible to false', () => {
      initialState.isSpinnerVisible = true;
      const state = Object.freeze({ ...initialState });
      const action = AssembliesActions.moveAssemblySuccess();
      const newState = reducer(state, action);

      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
      });
    });
  });

  describe('moveAssemblyFailure', () => {
    it('should set isSpinnerVisible to false', () => {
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
      });
    });
  });

  describe('deleteAssembly', () => {
    it('should put isSpinnerVisible on true ', () => {
      initialState.isSpinnerVisible = false;
      const state = Object.freeze({ ...initialState });

      const deleteAssemblyAction = AssembliesActions.deleteAssembly({
        assemblyId: '123',
        assemblyCategory: AssemblyCategory.Assembly,
      });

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

  describe('searchForItems', () => {
    it('should set searchForItemsFailed on false', () => {
      initialState.searchForItemsFailed = true;
      const state = Object.freeze({ ...initialState });

      const searchForItemsAction = AssembliesActions.searchForItems({ assemblyItems: {} as AssemblyItemUi[] });

      const newState = reducer(state, searchForItemsAction);
      expect(newState).toEqual({
        ...state,
        searchForItemsFailed: false,
      });
    });
  });

  describe('searchForItemsFailure', () => {
    it('search for items will fail', () => {
      initialState.isSpinnerVisible = true;
      initialState.searchForItemsFailed = false;
      const state = Object.freeze({ ...initialState });

      const searchForItemsFailureAction = AssembliesActions.searchForItemsFailure({ error: 'Search fails' });

      const newState = reducer(state, searchForItemsFailureAction);
      expect(newState).toEqual({
        ...state,
        isSpinnerVisible: false,
        searchForItemsFailed: true,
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
      const expectedAssemblies = [duplicateAssembly, { id: '1', description: 'Dimmer Assembly' }] as Assembly[];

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
      expect(defaultInitialState.splitterConfigurations[1].columns[0].size).toEqual(29);
      expect(defaultInitialState.splitterConfigurations[1].columns[0].minSize).toEqual(29);
      expect(defaultInitialState.splitterConfigurations[1].columns[1].size).toEqual(71);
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

    describe('showOrderedContent', () => {
      it('should set showOrderedContent to true', () => {
        const state = Object.freeze({ ...initialState });

        const newState = reducer(state, AssembliesActions.showOrderedContent());
        expect(newState).toEqual({
          ...state,
          showOrderedContent: true,
        });
      });
    });

    describe('isDesignationInUseSuccess', () => {
      it('should set selected designation in use', () => {
        const state = Object.freeze({ ...initialState, selectedDesignationInUse: false });

        const newState = reducer(state, AssembliesActions.isDesignationInUseSuccess({ inUse: true }));
        expect(newState).toEqual({
          ...state,
          selectedDesignationInUse: true,
        });
      });
    });
  });
});
