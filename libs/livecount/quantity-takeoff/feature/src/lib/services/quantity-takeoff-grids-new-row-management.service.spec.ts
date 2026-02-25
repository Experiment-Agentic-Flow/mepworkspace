import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffGridsNewRowManagementService } from './quantity-takeoff-grids-new-row-management.service';
import { MockService } from 'ng-mocks';
import { CancelRunData, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { BehaviorSubject, Subject } from 'rxjs';
import { signal, WritableSignal } from '@angular/core';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffGridsCoordinatorService } from './quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('QuantityTakeoffGridsNewRowManagementService', () => {
  let service: QuantityTakeoffGridsNewRowManagementService;
  let cancelRunSuccessSubject: Subject<CancelRunData>;
  let takeoffInProgressQtySignal: WritableSignal<Quantities>;
  let selectedDrawingSubject: Subject<Drawing>;
  let linkedAnnotationGroupsPersistenceRequiresHandlingSubject: Subject<AnnotationGroupPersistenceData>;
  let show3DViewSubject: Subject<boolean>;
  let newRowGridInstance: any;
  let newRowData: any;

  beforeEach(() => {
    cancelRunSuccessSubject = new Subject<CancelRunData>();
    takeoffInProgressQtySignal = signal(undefined);
    selectedDrawingSubject = new Subject<Drawing>();
    linkedAnnotationGroupsPersistenceRequiresHandlingSubject = new Subject<AnnotationGroupPersistenceData>();
    show3DViewSubject = new Subject<boolean>();

    const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      cancelRunSuccess$: cancelRunSuccessSubject.asObservable(),
      takeoffInProgressQty: takeoffInProgressQtySignal,
      startTakeoff: jest.fn(),
      cancelRun: jest.fn(),
    });

    const drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: selectedDrawingSubject.asObservable(),
    });

    const annotationsApi = MockService(AnnotationsApi, {
      linkedAnnotationGroupsPersistenceRequiresHandling$:
        linkedAnnotationGroupsPersistenceRequiresHandlingSubject.asObservable(),
      setPendingAnnotationGroups: jest.fn(),
      discardPendingAnnotationGroups: jest.fn(),
      resetCurrentAnnotationGroup: jest.fn(),
      persistGroups: jest.fn(),
    });

    const quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
      show3DView$: show3DViewSubject.asObservable(),
    });

    const quantityTakeoffGridsCoordinatorService = MockService(QuantityTakeoffGridsCoordinatorService, {
      activeAddTakeoffWorkflow$: new BehaviorSubject(AddTakeoffWorkflow.AddItem).asObservable(),
    });

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffGridsNewRowManagementService,
        {
          provide: SharedGraphicalTakeoffApi,
          useFactory: () => sharedGraphicalTakeoffApi,
        },
        {
          provide: DrawingsApi,
          useFactory: () => drawingsApi,
        },
        {
          provide: AnnotationsApi,
          useFactory: () => annotationsApi,
        },
        {
          provide: QuantityTakeoffManagerFacade,
          useFactory: () => quantityTakeoffManagerFacade,
        },
        {
          provide: QuantityTakeoffGridsCoordinatorService,
          useFactory: () => quantityTakeoffGridsCoordinatorService,
        },
      ],
    });

    newRowData = {};

    newRowGridInstance = {
      saveEditData: jest.fn(),
      cancelEditData: jest.fn(),
      repaintRows: jest.fn(),
      option: jest.fn().mockImplementation((optionName: string) => {
        if (optionName === 'editing') {
          return {
            changes: [
              {
                type: 'insert',
                data: newRowData,
              },
            ],
          };
        }
      }),
    };

    service = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
    service.setNewRowGridInstance(newRowGridInstance as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('show3DView$', () => {
    it('should repaint newly added row when show3DView changes', () => {
      show3DViewSubject.next(true);

      expect(newRowGridInstance.repaintRows).toHaveBeenCalledWith([0]);
    });
  });

  describe('setupQuantityUpdateEffect', () => {
    it('should not update new row when currentAnnotationLinkingInfo is not available', () => {
      takeoffInProgressQtySignal.set({ countedCount: 5 } as Quantities);
      TestBed.tick();

      expect(newRowData.count).toBeUndefined();
    });

    it('should update count value in new row when takeoffInProgressQty changes', () => {
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      takeoffInProgressQtySignal.set({ countedCount: 5 } as Quantities);
      TestBed.tick();

      expect(newRowData.count.value).toEqual(5);
    });

    it('should update length value in new row when takeoffInProgressQty changes', () => {
      service.linkAnnotationToField('length', QuantityAnnotationType.length);

      takeoffInProgressQtySignal.set({ countedLength: 10 } as Quantities);
      TestBed.tick();

      expect(newRowData.length.value).toEqual(10);
    });

    it('should not update value in new row other count or length when takeoffInProgressQty changes', () => {
      service.linkAnnotationToField('area', QuantityAnnotationType.area);

      takeoffInProgressQtySignal.set({ countedLength: 10 } as Quantities);
      TestBed.tick();

      expect(newRowData.area.value).toBeNull();
    });
  });

  describe('selectedDrawing$', () => {
    it('should remove new row pending annotation group persistence when drawing is changed', () => {
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      selectedDrawingSubject.next({ id: 'newDrawingId' } as Drawing);

      expect(newRowData.count).toBeUndefined();
    });

    it('should remove new row pending annotation group persistence when drawing scale is changed', () => {
      selectedDrawingSubject.next({ id: 'initialDrawingId', scaleId: 'initialScaleId' } as Drawing);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      selectedDrawingSubject.next({ id: 'initialDrawingId', scaleId: 'newScaleId' } as Drawing);

      expect(newRowData.count).toBeUndefined();
    });

    it('should not remove new row pending annotation group persistence when scaleId changed from not set to valid id', () => {
      selectedDrawingSubject.next({ id: 'initialDrawingId', scaleId: 'Not Set' } as Drawing);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      selectedDrawingSubject.next({ id: 'initialDrawingId', scaleId: 'newScaleId' } as Drawing);

      expect(newRowData.count).toBeDefined();
    });
  });

  describe('cancelRunSuccess$', () => {
    it('should remove new row pending annotation group persistence when annotation cancelled from canvas', () => {
      service.linkAnnotationToField('length', QuantityAnnotationType.length);

      cancelRunSuccessSubject.next({ isExternal: false } as CancelRunData);

      expect(newRowData.length).toBeUndefined();
    });

    it('should remove new row pending annotation group persistence when annotation action changed', () => {
      selectedDrawingSubject.next({ id: 'initialDrawingId', scaleId: 'initialScaleId' } as Drawing);
      service.linkAnnotationToField('length', QuantityAnnotationType.length);

      cancelRunSuccessSubject.next({ groupId: 'group-id-1' } as CancelRunData);

      expect(newRowData.length).toBeUndefined();
    });
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should set pending annotation groups when annotation linked to quantity cell', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith([
        { id: 'group-id-1', drawingId: 'drawing-id-1' },
      ]);
    });

    it('should update the count quantity cell when annotation linked to quantity cell', () => {
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      expect(newRowData.count.annotationId).toEqual('group-id-1');
      expect(newRowData.count.pendingAnnotation).toBeFalsy();
      expect(newRowData.count.drawingId).toEqual('drawing-id-1');
    });

    it('should update the length quantity cell when annotation linked to quantity cell', () => {
      service.linkAnnotationToField('length', QuantityAnnotationType.length);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      expect(newRowData.length.annotationId).toEqual('group-id-1');
      expect(newRowData.length.pendingAnnotation).toBeFalsy();
      expect(newRowData.length.drawingId).toEqual('drawing-id-1');
    });

    it('should update the area quantity cell when annotation linked to quantity cell', () => {
      service.linkAnnotationToField('area', QuantityAnnotationType.area);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1', annotations: [{ area: 5 }] }],
      } as AnnotationGroupPersistenceData);

      expect(newRowData.area.annotationId).toEqual('group-id-1');
      expect(newRowData.area.pendingAnnotation).toBeFalsy();
      expect(newRowData.area.drawingId).toEqual('drawing-id-1');
      expect(newRowData.area.value).toEqual(5);
    });

    it('should reset current annotation group when annotation linked to quantity cell', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      expect(annotationsApi.resetCurrentAnnotationGroup).toHaveBeenCalled();
    });

    it('should cancel linking annotation when no annotation linked to quantity cell', () => {
      const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });
  });

  describe('validateNewRow', () => {
    it('should set up custom onValueChanged handler for new row', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {},
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      service.validateNewRow(event);

      expect(event.editorOptions.onValueChanged).not.toEqual(defaultValueChangeHandler);
      expect(typeof event.editorOptions.onValueChanged).toEqual('function');
    });

    it('should new row is not valid when itemDescription is empty', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {
            itemDescription: '',
          },
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      let isValidResponse: boolean;
      service.isNewRowValid$.subscribe((isValid) => {
        isValidResponse = isValid;
      });

      service.validateNewRow(event);
      event.editorOptions.onValueChanged({});

      expect(isValidResponse).toBeFalsy();
    });

    it('should new row is not valid when itemDescription is only whitespace', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {
            itemDescription: '   ',
          },
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      let isValidResponse: boolean;
      service.isNewRowValid$.subscribe((isValid) => {
        isValidResponse = isValid;
      });

      service.validateNewRow(event);
      event.editorOptions.onValueChanged({});

      expect(isValidResponse).toBeFalsy();
    });

    it('should new row is not valid when itemDescription is undefined', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {
            itemDescription: undefined,
          },
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      let isValidResponse: boolean;
      service.isNewRowValid$.subscribe((isValid) => {
        isValidResponse = isValid;
      });

      service.validateNewRow(event);
      event.editorOptions.onValueChanged({});

      expect(isValidResponse).toBeFalsy();
    });

    it('should new row valid when itemDescription has valid text', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {
            itemDescription: 'Valid Item Description',
          },
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      let isValidResponse: boolean;
      service.isNewRowValid$.subscribe((isValid) => {
        isValidResponse = isValid;
      });

      service.validateNewRow(event);
      event.editorOptions.onValueChanged({});

      expect(isValidResponse).toBeTruthy();
    });

    it('should not validate existing row with id', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'dataRow',
        row: {
          data: {
            id: 'existing-row-id',
            itemDescription: 'Existing Item',
          },
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      service.validateNewRow(event);

      expect(event.editorOptions.onValueChanged).toEqual(defaultValueChangeHandler);
    });

    it('should not validate non-dataRow parent types', () => {
      const defaultValueChangeHandler = jest.fn();
      const event = {
        parentType: 'headerRow',
        row: {
          data: {},
        },
        editorOptions: {
          onValueChanged: defaultValueChangeHandler,
        },
      } as any;

      service.validateNewRow(event);

      expect(event.editorOptions.onValueChanged).toEqual(defaultValueChangeHandler);
    });
  });

  describe('removeLinkedAnnotationFromField', () => {
    it('should remove linked annotation from the canvas', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      const annotationId = 'group-id-1';
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: annotationId, drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      service.removeLinkedAnnotationFromField('count', annotationId);

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith([annotationId]);
    });

    it('should remove linked annotation from specified field in new row', () => {
      const annotationId = 'group-id-1';
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: annotationId, drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      service.removeLinkedAnnotationFromField('count', annotationId);

      expect(newRowData.count).toBeUndefined();
    });
  });

  describe('commitNewRowChanges', () => {
    it('should new row pending annotation groups when committing new row changes', () => {
      service.linkAnnotationToField('count', QuantityAnnotationType.count);

      service.commitNewRowChanges();

      expect(newRowData.count).toBeUndefined();
    });

    it('should cancel annotation linking when committing new row changes', () => {
      const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);

      service.commitNewRowChanges();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });

    it('should save linked annotation groups and clear local state when committing new row changes', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      
      // Simulate linking an annotation so that annotationGroups has data
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      service.commitNewRowChanges();

      // Verify persistence was called
      expect(annotationsApi.persistGroups).toHaveBeenCalledWith({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
        groupIdsToDelete: [],
      });

      // To verify this.annotationGroups = [], we check if a subsequent commit 
      // DOES NOT call persistGroups again (or calls it with empty array if logic allowed)
      // because the internal array was cleared.
      jest.clearAllMocks();
      service.commitNewRowChanges();
      expect(annotationsApi.persistGroups).not.toHaveBeenCalled();
    });

    it('should save grid new row changes when committing new row changes', () => {
      service.commitNewRowChanges();

      expect(newRowGridInstance.saveEditData).toHaveBeenCalled();
    });

    it('should discard pending annotation groups when committing new row changes', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      service.commitNewRowChanges();

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['group-id-1']);
    });

    it('should save linked annotation groups when committing new row changes', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);

      service.commitNewRowChanges();

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
        groupIdsToDelete: [],
      });
    });

    it('should save grid new row changes when committing new row changes', () => {
      service.commitNewRowChanges();

      expect(newRowGridInstance.saveEditData).toHaveBeenCalled();
    });
  });
  describe('cancelNewRowChanges', () => {
    it('should cancel annotation linking when cancelling new row changes', () => {
      const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);

      service.cancelNewRowChanges();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });

    it('should discard pending annotation groups when cancelling new row changes', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      service.linkAnnotationToField('count', QuantityAnnotationType.count);
      linkedAnnotationGroupsPersistenceRequiresHandlingSubject.next({
        groupsToSave: [{ id: 'group-id-1', drawingId: 'drawing-id-1' }],
      } as AnnotationGroupPersistenceData);
      service.cancelNewRowChanges();

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['group-id-1']);
    });

    it('should cancel grid new row changes when cancelling new row changes', () => {
      service.cancelNewRowChanges();

      expect(newRowGridInstance.cancelEditData).toHaveBeenCalled();
    });
  });
});
