import { SchedulesState, reducer } from './schedules.reducer';
import * as SchedulesActions from './schedules.actions';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

describe('Assemblies Reducer', () => {
  let initialState: SchedulesState;

  beforeEach(() => {
    initialState = {
      showAISchedulesPreviewPanel: false,
      loadedSchedules: [],
      aiSchedulesCreated: [],
      aiSelectedDrawing: null,
      aiSchedulesInProgress: [],
      currentSchedule: null,
      aiSchedulesPending: [],
      loadingInProgress: false,
    };
  });

  describe('loadSchedulesFailed', () => {
    it('should set the loadedSchedules to an empty array and schedules loaded to false', () => {
      initialState.loadedSchedules = [<any>{ id: '1', name: 'Schedule 1' }];
      initialState.schedulesLoaded = true;
      initialState.loadingInProgress = true;

      const newState = reducer(initialState, SchedulesActions.loadSchedulesFailed);

      expect(newState).toEqual({
        ...initialState,
        loadedSchedules: [],
        schedulesLoaded: false,
        loadingInProgress: false,
      });
    });
  });

  describe('showAISchedulesPreviewPanel', () => {
    it('should set the showAISchedulesPreviewPanel value to the opposite of its current value', () => {
      initialState.showAISchedulesPreviewPanel = false;

      const newState = reducer(initialState, SchedulesActions.showAISchedulesPreviewPanel);

      expect(newState).toEqual({
        ...initialState,
        showAISchedulesPreviewPanel: true,
      });
    });
  });

  describe('updateScheduleCategory', () => {
    it('should update the schedule category for the specifc schedule', () => {
      initialState.aiSchedulesPending = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];

      const action = SchedulesActions.updateScheduleCategory({
        scheduleId: '2',
        newCategory: ScheduleCategory.Ductwork,
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending.length).toBe(3);
      expect(result.aiSchedulesPending[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedulesPending[2]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
      expect(result.aiSchedulesPending[1]).toEqual({
        id: '2',
        name: 'Schedule 2',
        drawingId: 'drawing-456',
        category: ScheduleCategory.Ductwork,
      });
    });
  });

  describe('drawingSelected', () => {
    it('should set the aiSelectedDrawing value to the selected drawing', () => {
      const selectedDrawing = <any>{ id: 'drawing-123' };
      initialState.aiSelectedDrawing = null;

      const newState = reducer(initialState, SchedulesActions.drawingSelected({ drawing: selectedDrawing }));

      expect(newState).toEqual({
        ...initialState,
        aiSelectedDrawing: selectedDrawing,
        currentSchedule: null,
      });
    });
  });

  describe('getAiDesignationsReturned', () => {
    it('should set the currentSchedule', () => {
      initialState.currentSchedule = null;
      const action = SchedulesActions.getAiDesignationsReturned({
        aiSchedule: <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        listCategories: ['Estimating:Schedules'],
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({
        id: '1',
        name: 'Schedule 1',
        drawingId: 'drawing-123',
        listCategories: ['Estimating:Schedules'],
      });
    });

    it('should merge listCategories from the action onto currentSchedule', () => {
      initialState.currentSchedule = null;
      const action = SchedulesActions.getAiDesignationsReturned({
        aiSchedule: <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        listCategories: ['Estimating:Designations'],
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule.listCategories).toEqual(['Estimating:Designations']);
    });
  });

  describe('getAiDesignations', () => {
    it('should add the current selected drawing id to the list of drawings in progress and set if each schedule should have a unique name', () => {
      const action = SchedulesActions.getAiDesignations({
        aiDesignationsRequest: <any>{
          id: '1',
          name: 'Schedule 1',
          drawingId: 'drawing-123',
          listCategories: ['Estimating:Schedules'],
        },
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesInProgress).toEqual([
        { drawingId: 'drawing-123', listCategories: ['Estimating:Schedules'] },
      ]);
    });
  });

  describe('getAiDesignationsSuccess', () => {
    it('should set the list name on the current schedule, add it to aiSchedulesPending, and show the preview panel', () => {
      initialState.aiSchedulesPending = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];

      initialState.aiSchedulesInProgress = [{ drawingId: 'drawing-456', listCategories: [] }];

      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };

      const action = SchedulesActions.getAiDesignationsSuccess({
        listName: 'schedule 2_2025-10-1-9-30',
        drawingId: 'drawing-456',
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending.length).toBe(3);
      expect(result.aiSchedulesPending[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedulesPending[1]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
      expect(result.aiSchedulesPending[2]).toEqual({
        id: '2',
        name: 'schedule 2_2025-10-1-9-30',
        drawingId: 'drawing-456',
      });
      expect(result.showAISchedulesPreviewPanel).toBe(true);
      expect(result.currentSchedule).toEqual({ id: '2', name: 'schedule 2_2025-10-1-9-30', drawingId: 'drawing-456' });
      expect(result.aiSchedulesInProgress).toEqual([]);
    });
  });

  describe('getAiDesignationsNoResultsFound', () => {
    it(`should remove the returned schedule from the schedules list, set current schedule to null and close the preview panel`, () => {
      initialState.aiSchedulesPending = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];
      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };
      initialState.showAISchedulesPreviewPanel = true;
      initialState.aiSchedulesInProgress = [{ drawingId: 'drawing-456', listCategories: [] }];

      const action = SchedulesActions.getAiDesignationsNoResultsFound({
        aiSchedule: <any>{ id: '2', name: '', drawingId: 'drawing-456' },
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesInProgress).toEqual([]);
      expect(result.currentSchedule).toBeNull();
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.aiSchedulesPending.length).toBe(3);
      expect(result.aiSchedulesPending[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedulesPending[1]).toEqual({ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' });
      expect(result.aiSchedulesPending[2]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
    });
  });

  describe('getAiDesignationsFailed', () => {
    it(`should remove the returned schedule from the schedules list, set current schedule to null and close the preview panel`, () => {
      initialState.aiSchedulesPending = [
        <any>{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        <any>{ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];
      initialState.currentSchedule = <any>{ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' };
      initialState.showAISchedulesPreviewPanel = true;
      initialState.aiSchedulesInProgress = [{ drawingId: 'drawing-456', listCategories: [] }];

      const action = SchedulesActions.getAiDesignationsFailed({
        aiSchedule: <any>{ id: '2', name: '', drawingId: 'drawing-456' },
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesInProgress).toEqual([]);
      expect(result.currentSchedule).toBeNull();
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.aiSchedulesPending.length).toBe(3);
      expect(result.aiSchedulesPending[0]).toEqual({ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' });
      expect(result.aiSchedulesPending[1]).toEqual({ id: '2', name: 'Schedule 2', drawingId: 'drawing-456' });
      expect(result.aiSchedulesPending[2]).toEqual({ id: '3', name: 'Schedule 3', drawingId: 'drawing-789' });
    });
  });

  describe('aiDesignationDescriptionChanged', () => {
    it('should update the description of the designation in the schedule', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description', key: 'A1' }],
        },
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Old Description', key: 'A2' }],
        },
      ];

      const action = SchedulesActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending[0].designations[0].description).toBe(newDescription);
      expect(result.aiSchedulesPending[1].designations[0].description).toBe('Old Description');
    });

    it('should not update the description of the designation if the schedule is not in state', () => {
      const scheduleId = 'schedule-2';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedulesPending = [
        {
          id: '123',
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description', key: 'A1' }],
        },
        {
          id: '456',
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Old Description', key: 'A2' }],
        },
      ];

      const action = SchedulesActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending[0].designations[0].description).toBe('Old Description');
      expect(result.aiSchedulesPending[1].designations[0].description).toBe('Old Description');
    });

    it('should update currentSchedule with the modified schedule when scheduleId matches', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description', key: 'A1' }],
        },
        {
          id: 'schedule-2',
          drawingId: 'drawing-456',
          name: 'Schedule 2',
          designations: [{ id: 'designation-2', description: 'Other Description', key: 'A2' }],
        },
      ];
      initialState.currentSchedule = <any>{ id: scheduleId, name: 'Schedule 1', drawingId: 'drawing-123' };

      const action = SchedulesActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({
        id: scheduleId,
        drawingId: 'drawing-123',
        name: 'Schedule 1',
        designations: [{ id: designationId, description: newDescription, key: 'A1' }],
      });
    });

    it('should keep existing currentSchedule when scheduleId does not match any schedule', () => {
      const scheduleId = 'non-existent-schedule';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      const existingCurrentSchedule = <any>{
        id: 'schedule-1',
        name: 'Schedule 1',
        drawingId: 'drawing-123',
        designations: [{ id: 'designation-1', description: 'Current Description' }],
      };

      initialState.loadedSchedules = [
        {
          id: 'schedule-2',
          drawingId: 'drawing-456',
          name: 'Schedule 2',
          designations: [{ id: 'designation-2', description: 'Other Description', key: 'A2' }],
        },
      ];
      initialState.currentSchedule = existingCurrentSchedule;

      const action = SchedulesActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual(existingCurrentSchedule);
    });

    it('should handle currentSchedule update when currentSchedule is null', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newDescription = 'Updated Description';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Old Description', key: 'A1' }],
        },
      ];
      initialState.currentSchedule = null;

      const action = SchedulesActions.aiDesignationDescriptionChanged({
        scheduleId,
        designationId,
        newDescription,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({
        id: scheduleId,
        drawingId: 'drawing-123',
        name: 'Schedule 1',
        designations: [{ id: designationId, description: newDescription, key: 'A1' }],
      });
    });
  });

  describe('aiDesignationKeyChanged', () => {
    it('should update the key of the designation in the schedule', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newKey = 'B2';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Description 1', key: 'A1' }],
        },
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Description 2', key: 'A2' }],
        },
      ];

      const action = SchedulesActions.aiDesignationKeyChanged({
        scheduleId,
        designationId,
        newKey,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending[0].designations[0].key).toBe(newKey);
      expect(result.aiSchedulesPending[1].designations[0].key).toBe('A2');
    });

    it('should not update the key of the designation if the schedule is not in state', () => {
      const scheduleId = 'schedule-2';
      const designationId = 'designation-1';
      const newKey = 'B2';

      initialState.aiSchedulesPending = [
        {
          id: '123',
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Description 1', key: 'A1' }],
        },
        {
          id: '456',
          drawingId: 'drawing-123',
          name: 'Schedule 3',
          designations: [{ id: '123', description: 'Description 2', key: 'A2' }],
        },
      ];

      const action = SchedulesActions.aiDesignationKeyChanged({
        scheduleId,
        designationId,
        newKey,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending[0].designations[0].key).toBe('A1');
      expect(result.aiSchedulesPending[1].designations[0].key).toBe('A2');
    });

    it('should update currentSchedule with the modified schedule when scheduleId matches', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newKey = 'B2';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Description 1', key: 'A1' }],
        },
        {
          id: 'schedule-2',
          drawingId: 'drawing-456',
          name: 'Schedule 2',
          designations: [{ id: 'designation-2', description: 'Description 2', key: 'A2' }],
        },
      ];
      initialState.currentSchedule = <any>{ id: scheduleId, name: 'Schedule 1', drawingId: 'drawing-123' };

      const action = SchedulesActions.aiDesignationKeyChanged({
        scheduleId,
        designationId,
        newKey,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({
        id: scheduleId,
        drawingId: 'drawing-123',
        name: 'Schedule 1',
        designations: [{ id: designationId, description: 'Description 1', key: newKey }],
      });
    });

    it('should keep existing currentSchedule when scheduleId does not match any schedule', () => {
      const scheduleId = 'non-existent-schedule';
      const designationId = 'designation-1';
      const newKey = 'B2';

      const existingCurrentSchedule = <any>{
        id: 'schedule-1',
        name: 'Schedule 1',
        drawingId: 'drawing-123',
        designations: [{ id: 'designation-1', description: 'Current Description', key: 'A1' }],
      };

      initialState.loadedSchedules = [
        {
          id: 'schedule-2',
          drawingId: 'drawing-456',
          name: 'Schedule 2',
          designations: [{ id: 'designation-2', description: 'Other Description', key: 'A2' }],
        },
      ];
      initialState.currentSchedule = existingCurrentSchedule;

      const action = SchedulesActions.aiDesignationKeyChanged({
        scheduleId,
        designationId,
        newKey,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual(existingCurrentSchedule);
    });

    it('should handle currentSchedule update when currentSchedule is null', () => {
      const scheduleId = 'schedule-1';
      const designationId = 'designation-1';
      const newKey = 'B2';

      initialState.aiSchedulesPending = [
        {
          id: scheduleId,
          drawingId: 'drawing-123',
          name: 'Schedule 1',
          designations: [{ id: designationId, description: 'Description 1', key: 'A1' }],
        },
      ];
      initialState.currentSchedule = null;

      const action = SchedulesActions.aiDesignationKeyChanged({
        scheduleId,
        designationId,
        newKey,
      });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.currentSchedule).toEqual({
        id: scheduleId,
        drawingId: 'drawing-123',
        name: 'Schedule 1',
        designations: [{ id: designationId, description: 'Description 1', key: newKey }],
      });
    });
  });

  describe('deleteScannedSchedule', () => {
    it('should remove the schedule with the passed drawing id and the drawingId from the list of drawings in progress', () => {
      initialState.aiSchedulesPending = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];
      initialState.currentSchedule = <any>{ id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' };

      const action = SchedulesActions.deleteScannedSchedule({ drawingId: 'drawing-456', itemId: '9' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending.length).toBe(1);
      expect(result.aiSchedulesPending).toEqual([{ id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' }]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.currentSchedule).toBeNull();
    });
  });

  describe('createAiDesignationsAndContentList', () => {
    it('should update listCategories on matching aiSchedulesPending entries to reflect the actual save category', () => {
      // Arrange
      initialState.aiSchedulesPending = <any>[
        {
          id: '1',
          name: 'Schedule A',
          drawingId: 'drawing-1',
          listCategories: ['Estimating:Schedules', 'Estimating:Designations'],
        },
        {
          id: '2',
          name: 'Schedule B',
          drawingId: 'drawing-2',
          listCategories: ['Estimating:Schedules', 'Estimating:Designations'],
        },
      ];
      const action = SchedulesActions.createAiDesignationsAndContentList({
        estimateId: 'est-1',
        listCategories: 'Estimating:Schedules',
        schedules: [
          {
            contentList: { description: 'Schedule A', parentId: null, entityId: 'est-1' },
            designations: [],
            drawingId: 'drawing-1',
          },
        ],
      });

      // Act
      const result: SchedulesState = reducer(initialState, action);

      // Assert
      expect(result.aiSchedulesPending[0].listCategories).toEqual(['Estimating:Schedules']);
      expect(result.aiSchedulesPending[1].listCategories).toEqual(['Estimating:Schedules', 'Estimating:Designations']);
    });

    it('should update listCategories to Estimating:Designations when user creates designations', () => {
      // Arrange
      initialState.aiSchedulesPending = <any>[
        {
          id: '1',
          name: 'Schedule A',
          drawingId: 'drawing-1',
          listCategories: ['Estimating:Schedules', 'Estimating:Designations'],
        },
      ];
      const action = SchedulesActions.createAiDesignationsAndContentList({
        estimateId: 'est-1',
        listCategories: 'Estimating:Designations',
        schedules: [
          {
            contentList: { description: 'Schedule A', parentId: null, entityId: 'est-1' },
            designations: [],
            drawingId: 'drawing-1',
          },
        ],
      });

      // Act
      const result: SchedulesState = reducer(initialState, action);

      // Assert
      expect(result.aiSchedulesPending[0].listCategories).toEqual(['Estimating:Designations']);
    });
  });

  describe('createAiDesignationsSuccess', () => {
    it('should add schedule to aiSchedulesCreated and to the loaded schedules with success status', () => {
      initialState.aiSchedulesPending = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const action = SchedulesActions.createAiDesignationsSuccess({
        drawingId: 'drawing-456',
        description: 'Schedule 9',
        listId: 'list-9',
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesCreated.length).toBe(1);
      expect(result.aiSchedulesCreated).toEqual([
        { id: 'list-9', name: 'Schedule 9', drawingId: 'drawing-456', status: 'success' },
      ]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.loadedSchedules.length).toBe(1);
      expect(result.loadedSchedules).toEqual([
        { id: 'list-9', name: 'Schedule 9', drawingId: 'drawing-456', status: 'success' },
      ]);
    });

    it('should NOT add schedule to aiSchedulesCreated or loadedSchedules with success status if schedule name not found', () => {
      initialState.loadedSchedules = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const action = SchedulesActions.createAiDesignationsSuccess({
        drawingId: 'drawing-456',
        description: 'Schedule 10',
        listId: 'list-10',
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesCreated.length).toBe(0);
      expect(result.aiSchedulesCreated).toEqual([]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.loadedSchedules.length).toBe(2);
      expect(result.loadedSchedules).toEqual([
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ]);
    });

    it('should remove schedule from aiSchedulesPending and close preview panel when listId is null', () => {
      initialState.aiSchedulesPending = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];
      initialState.loadedSchedules = <any>[{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' }];
      initialState.showAISchedulesPreviewPanel = true;

      const action = SchedulesActions.createAiDesignationsSuccess({
        drawingId: 'drawing-456',
        description: 'Schedule 9',
        listId: null,
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending.length).toBe(1);
      expect(result.aiSchedulesPending).toEqual([{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' }]);
      expect(result.aiSchedulesCreated.length).toBe(0);
      expect(result.loadedSchedules.length).toBe(1);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
    });

    it('should return state unchanged when listId is null and schedule is not found in pending', () => {
      initialState.aiSchedulesPending = <any>[{ id: '1', name: 'Schedule 1', drawingId: 'drawing-123' }];
      initialState.showAISchedulesPreviewPanel = true;

      const action = SchedulesActions.createAiDesignationsSuccess({
        drawingId: 'drawing-456',
        description: 'Schedule 99',
        listId: null,
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result).toEqual(initialState);
    });
  });

  describe('createAiDesignationsFailed', () => {
    it('should add schedule to aiSchedulesCreated with failure status but not to loadedSchedules', () => {
      initialState.aiSchedulesPending = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      initialState.loadedSchedules = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      initialState.aiSchedulesCreated = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123', status: 'success' },
      ];

      const action = SchedulesActions.createAiDesignationsFailed({
        correlationId: 'corr-123',
        description: 'Schedule 9',
        errorMessage: 'Error occurred',
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesCreated.length).toBe(2);
      expect(result.aiSchedulesCreated).toEqual([
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123', status: 'success' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456', status: 'failure' },
      ]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
      expect(result.loadedSchedules.length).toBe(2);
      expect(result.loadedSchedules).toEqual([
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ]);
    });

    it('should NOT add schedule to aiSchedulesCreated with failure status if schedule name not found', () => {
      initialState.loadedSchedules = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', name: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const action = SchedulesActions.createAiDesignationsFailed({
        correlationId: 'corr-123',
        description: 'Schedule 10',
        errorMessage: 'Error occurred',
      });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesCreated.length).toBe(0);
      expect(result.aiSchedulesCreated).toEqual([]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
    });
  });

  describe('deleteAllSchedules', () => {
    it('should delete all ai schedules and close the preview panel', () => {
      initialState.showAISchedulesPreviewPanel = true;
      initialState.schedulesLoaded = true;
      initialState.loadedSchedules = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const newState = reducer(initialState, SchedulesActions.deleteAllSchedules);

      expect(newState).toEqual({
        ...initialState,
        showAISchedulesPreviewPanel: false,
        loadedSchedules: [],
        aiSchedulesCreated: [],
        schedulesLoaded: false,
        loadingInProgress: false,
      });
    });
  });

  describe('createSchedulesComplete', () => {
    it('should clear created and pending schedules list', () => {
      initialState.aiSchedulesCreated = <any>[
        { id: '1', name: 'Schedule 1', drawingId: 'drawing-123', status: 'success' },
      ];
      initialState.aiSchedulesPending = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];

      const newState = reducer(initialState, SchedulesActions.createSchedulesComplete);

      expect(newState).toEqual({
        ...initialState,
        aiSchedulesCreated: [],
        aiSchedulesPending: [],
      });
    });
  });

  describe('loadSchedulesSuccess', () => {
    it('should update state with the returned schedules', () => {
      initialState.loadedSchedules = <any>[];
      initialState.schedulesLoaded = false;
      initialState.loadingInProgress = true;

      const newState = reducer(
        initialState,
        SchedulesActions.loadSchedulesSuccess({
          schedules: <any>[
            { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
            { id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
          ],
        })
      );

      expect(newState).toEqual({
        ...initialState,
        loadedSchedules: [
          { id: '1', name: 'Schedule 1', drawingId: 'drawing-123' },
          { id: '2', name: 'Schedule 2', drawingId: 'drawing-456' },
        ],
        schedulesLoaded: true,
        loadingInProgress: false,
      });
    });
  });

  describe('loadSchedules', () => {
    it('should set loading to in progress', () => {
      initialState.loadedSchedules = <any>[{ id: '123' }];
      initialState.schedulesLoaded = true;
      initialState.loadingInProgress = false;

      const newState = reducer(
        initialState,
        SchedulesActions.loadSchedules({ listCategories: [], estimateId: 'estimate-123' })
      );

      expect(newState).toEqual({
        ...initialState,
        loadedSchedules: [],
        schedulesLoaded: false,
        loadingInProgress: true,
      });
    });
  });

  describe('cancelAllScannedSchedules', () => {
    it('should clear the list of schedules in pending and close the preview panel', () => {
      initialState.aiSchedulesPending = <any>[
        { id: '1', scheduleName: 'Schedule 1', drawingId: 'drawing-123' },
        { id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' },
      ];
      initialState.currentSchedule = <any>{ id: '9', scheduleName: 'Schedule 9', drawingId: 'drawing-456' };

      const action = SchedulesActions.cancelAllScannedSchedules();
      const result: SchedulesState = reducer(initialState, action);

      expect(result.aiSchedulesPending.length).toBe(0);
      expect(result.aiSchedulesPending).toEqual([]);
      expect(result.showAISchedulesPreviewPanel).toBe(false);
    });
  });

  describe('deleteLoadedScheduleSuccess', () => {
    it('should remove the schedule with the matching listId from loadedSchedules', () => {
      initialState.loadedSchedules = <any>[
        { id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: 'list-2', name: 'Schedule 2', drawingId: 'drawing-456' },
        { id: 'list-3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ];

      const action = SchedulesActions.deleteLoadedScheduleSuccess({ listId: 'list-2' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules.length).toBe(2);
      expect(result.loadedSchedules).toEqual([
        { id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: 'list-3', name: 'Schedule 3', drawingId: 'drawing-789' },
      ]);
    });

    it('should not modify loadedSchedules when no schedule matches the listId', () => {
      initialState.loadedSchedules = <any>[
        { id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: 'list-2', name: 'Schedule 2', drawingId: 'drawing-456' },
      ];

      const action = SchedulesActions.deleteLoadedScheduleSuccess({ listId: 'non-existent' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules.length).toBe(2);
      expect(result.loadedSchedules).toEqual([
        { id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' },
        { id: 'list-2', name: 'Schedule 2', drawingId: 'drawing-456' },
      ]);
    });

    it('should return empty loadedSchedules when the only schedule matches the listId', () => {
      initialState.loadedSchedules = <any>[{ id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' }];

      const action = SchedulesActions.deleteLoadedScheduleSuccess({ listId: 'list-1' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules).toEqual([]);
    });

    it('should not modify other state properties when removing a schedule', () => {
      initialState.loadedSchedules = <any>[{ id: 'list-1', name: 'Schedule 1', drawingId: 'drawing-123' }];
      initialState.schedulesLoaded = true;
      initialState.aiSchedulesPending = <any>[{ id: 'pending-1', name: 'Pending', drawingId: 'drawing-999' }];

      const action = SchedulesActions.deleteLoadedScheduleSuccess({ listId: 'list-1' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.schedulesLoaded).toBe(true);
      expect(result.aiSchedulesPending).toEqual([{ id: 'pending-1', name: 'Pending', drawingId: 'drawing-999' }]);
    });
  });

  describe('deleteDesignationFromLoadedSchedule', () => {
    it('should remove the designation with the matching assemblyId from its schedule', () => {
      initialState.loadedSchedules = <any>[
        {
          id: 'list-1',
          name: 'Schedule 1',
          drawingId: '',
          designations: [
            { id: 'a-1', key: 'A1', description: 'Designation A1' },
            { id: 'a-2', key: 'A2', description: 'Designation A2' },
          ],
        },
        {
          id: 'list-2',
          name: 'Schedule 2',
          drawingId: '',
          designations: [{ id: 'b-1', key: 'B1', description: 'Designation B1' }],
        },
      ];

      const action = SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: 'a-1' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules[0].designations).toEqual([{ id: 'a-2', key: 'A2', description: 'Designation A2' }]);
      expect(result.loadedSchedules[1].designations).toEqual([{ id: 'b-1', key: 'B1', description: 'Designation B1' }]);
    });

    it('should not modify any designations when no designation matches the assemblyId', () => {
      initialState.loadedSchedules = <any>[
        {
          id: 'list-1',
          name: 'Schedule 1',
          drawingId: '',
          designations: [{ id: 'a-1', key: 'A1', description: 'Designation A1' }],
        },
      ];

      const action = SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: 'non-existent' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules[0].designations).toEqual([{ id: 'a-1', key: 'A1', description: 'Designation A1' }]);
    });

    it('should remove the designation from every schedule it appears in', () => {
      initialState.loadedSchedules = <any>[
        {
          id: 'list-1',
          name: 'Schedule 1',
          drawingId: '',
          designations: [{ id: 'shared-id', key: 'X1', description: 'Shared' }],
        },
        {
          id: 'list-2',
          name: 'Schedule 2',
          drawingId: '',
          designations: [{ id: 'shared-id', key: 'X1', description: 'Shared' }],
        },
      ];

      const action = SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: 'shared-id' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.loadedSchedules[0].designations).toEqual([]);
      expect(result.loadedSchedules[1].designations).toEqual([]);
    });

    it('should not modify other state properties', () => {
      initialState.loadedSchedules = <any>[
        {
          id: 'list-1',
          name: 'Schedule 1',
          drawingId: '',
          designations: [{ id: 'a-1', key: 'A1', description: 'Designation A1' }],
        },
      ];
      initialState.schedulesLoaded = true;
      initialState.aiSchedulesPending = <any>[{ id: 'pending-1', name: 'Pending', drawingId: 'drawing-999' }];

      const action = SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: 'a-1' });
      const result: SchedulesState = reducer(initialState, action);

      expect(result.schedulesLoaded).toBe(true);
      expect(result.aiSchedulesPending).toEqual([{ id: 'pending-1', name: 'Pending', drawingId: 'drawing-999' }]);
    });
  });
});
