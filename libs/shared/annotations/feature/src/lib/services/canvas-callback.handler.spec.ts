import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationObjectInfo, AnnotationsConstants, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { CanvasCallbackHandler, DataHandlerOptions } from './canvas-callback.handler';
import { AnnotationFiltersService } from './annotation-filters.service';
import { StateService } from '../application-services/state.service';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/annotations/model';
import { Subject } from 'rxjs';
import { SubJob } from '@hcworkspace/shared/estimates/model';

fdescribe('CanvasCallbackHandler', () => {
  let canvasCallbackHandler: CanvasCallbackHandler;
  let annotationsFacade: AnnotationsFacade;
  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationFiltersService: AnnotationFiltersService;
  let stateService: StateService;
  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.annotationGroups$ = new Subject<AnnotationGroup[]>();

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationFiltersService = MockService(AnnotationFiltersService);
    spyOnAllFunctions(annotationFiltersService);

    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.selectedEstimateId$ = new Subject<string>();
    stateService.selectedSubJob$ = new Subject<SubJob>();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationFiltersService, useValue: annotationFiltersService },
        { provide: StateService, useValue: stateService },
      ],
    });
    canvasCallbackHandler = TestBed.inject(CanvasCallbackHandler);
  });

  describe('handleNotifyCallback', () => {
    describe('on deleteAnnotationCallBack', () => {
      it('should delete group by id if NOT linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: null, groupId: 'test-groupId' },
        };

        canvasCallbackHandler.handleNotifyCallback(event, {});

        expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-groupId');
      });

      it('should delete via callback if linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: 'test-takeoffId', groupId: 'test-groupId' },
        };

        const deleteLinkedAnnotationGroupCallback = jasmine.createSpy('deleteLinkedAnnotationGroupCallback');
        canvasCallbackHandler.handleNotifyCallback(event, {
          deleteLinkedAnnotationGroupCallback,
        });

        expect(deleteLinkedAnnotationGroupCallback).toHaveBeenCalledWith({
          takeoffId: 'test-takeoffId',
          groupId: 'test-groupId',
        });
      });
    });

    describe('on deletePreventedCallBack', () => {
      describe('if object is NOT linked', () => {
        const reasonsToStillDelete: DeletePreventedCallbackData['reason'][] = [
          'cannotDeleteAnyMoreIndividualPoints',
          'cannotDeleteLastLinkedPoint',
          'cannotDeleteLine',
        ];
        reasonsToStillDelete.forEach((reason) =>
          it(`should still delete if the reason is "${reason}"`, () => {
            const data: DeletePreventedCallbackData = {
              object: { groupId: 'test-group-id' },
              reason,
            };

            canvasCallbackHandler.handleNotifyCallback(
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
              {}
            );

            expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-group-id');
          })
        );

        it('should NOT delete if the reason is "$cannotDeleteMultiDrawingLink", but use the callback instead', () => {
          const data: DeletePreventedCallbackData = {
            object: { groupId: 'test-group-id' },
            reason: 'cannotDeleteMultiDrawingLink',
          };

          const cannotDeleteMultiDrawingLinkCallback = jasmine.createSpy('cannotDeleteMultiDrawingLinkCallback');
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
            {
              cannotDeleteMultiDrawingLinkCallback,
            }
          );

          expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
          expect(cannotDeleteMultiDrawingLinkCallback).toHaveBeenCalled();
        });
      });

      describe('if the object IS linked', () => {
        const reasonsToStillDelete: DeletePreventedCallbackData['reason'][] = [
          'cannotDeleteAnyMoreIndividualPoints',
          'cannotDeleteLastLinkedPoint',
          'cannotDeleteLine',
        ];
        reasonsToStillDelete.forEach((reason) =>
          it(`should NOT delete if the reason is "${reason}", but use the callback instead`, () => {
            const data: DeletePreventedCallbackData = {
              object: { takeoffId: 'test-takeoffId', groupId: 'test-group-id' },
              reason,
            };

            const deleteLinkedAnnotationGroupCallback = jasmine.createSpy('deleteLinkedAnnotationGroupCallback');
            canvasCallbackHandler.handleNotifyCallback(
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
              { deleteLinkedAnnotationGroupCallback }
            );

            expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
            expect(deleteLinkedAnnotationGroupCallback).toHaveBeenCalledWith({
              takeoffId: 'test-takeoffId',
              groupId: 'test-group-id',
            });
          })
        );

        it('should NOT delete if the reason is "$cannotDeleteMultiDrawingLink", but use the callback instead', () => {
          const data: DeletePreventedCallbackData = {
            object: { takeoffId: 'test-takeoffId', groupId: 'test-group-id' },
            reason: 'cannotDeleteMultiDrawingLink',
          };

          const cannotDeleteMultiDrawingLinkCallback = jasmine.createSpy('cannotDeleteMultiDrawingLinkCallback');
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
            {
              cannotDeleteMultiDrawingLinkCallback,
            }
          );

          expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
          expect(cannotDeleteMultiDrawingLinkCallback).toHaveBeenCalled();
        });
      });
    });
  });

  describe('handleDataCallback', () => {
    let saveNewIsometricCallback;
    let saveAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveNewIsometricCallback = jasmine.createSpy('saveNewIsometricCallback');
      saveAnnotationGroupsCallBack = jasmine.createSpy('saveAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveNewIsometricCallback,
        saveAnnotationGroupsCallBack,
        updateLinkedAnnotationsCallback,
        endRunCallBack,
      };
    });

    it('should do nothing if invalid event action', () => {
      const fakeEvent = { action: null };

      canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, '');

      expect(saveNewIsometricCallback).not.toHaveBeenCalled();
      expect(endRunCallBack).not.toHaveBeenCalled();
      expect(updateLinkedAnnotationsCallback).not.toHaveBeenCalled();
      expect(saveAnnotationGroupsCallBack).not.toHaveBeenCalled();

      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    describe('on "save" action', () => {
      it(`should call saveNewIsometricCallback if annotation is new, isometric and type is connectedLine`, () => {
        const mockObject = { groupType: 'connectedLine', groupId: 'a1', id: 'foo42' } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43', isIsometric: true }] as (Annotation & {
          rawShape: string;
        })[];

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);

        const fakeEvent = {
          action: 'save',
          data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } },
        };

        const spySaveAnnotationObjects = spyOn(canvasCallbackHandler, 'saveAnnotationObjects');
        canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, '');

        expect(saveNewIsometricCallback).toHaveBeenCalledWith({
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: true },
        });
        expect(spySaveAnnotationObjects).not.toHaveBeenCalled();
      });

      [
        { isIsometric: false, isNew: false, groupType: 'connectedLine' },
        { isIsometric: true, isNew: false, groupType: 'connectedLine' },
        { isIsometric: false, isNew: true, groupType: 'connectedLine' },
        { isIsometric: true, isNew: true, groupType: 'something' },
      ].forEach((testCase) => {
        it(`should call saveAnnotationObjects if annotation isNew is ${testCase.isNew}, isometric is ${testCase.isIsometric} and type is ${testCase.groupType}`, () => {
          const mockObject = { groupType: testCase.groupType, groupId: 'a1', id: 'foo42' } as Annotation;
          const mockCanvasObjects = [
            mockObject,
            { ...mockObject, id: 'foo43', isIsometric: testCase.isIsometric },
          ] as (Annotation & {
            rawShape: string;
          })[];

          (stateService.selectedEstimateId$ as Subject<string>).next('b2');
          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);

          const groupCount = { countedLength: 20, countedCount: 30 };
          const options = { runEnded: false, isNew: testCase.isNew };
          const fakeEvent = {
            action: 'save',
            data: { objects: mockCanvasObjects, options, groupCount },
          };

          const spySaveAnnotationObjects = spyOn(canvasCallbackHandler, 'saveAnnotationObjects');

          canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, 'testId');

          expect(saveNewIsometricCallback).not.toHaveBeenCalled();
          expect(spySaveAnnotationObjects).toHaveBeenCalledWith(
            mockCanvasObjects,
            groupCount,
            options,
            undefined,
            dataHandlerOptions,
            'testId'
          );
        });
      });
    });

    describe('on "saveGroups" action', () => {
      let takeoffId: string;

      beforeEach(() => {
        takeoffId = null;
        (annotationObjectInfo.isLinked as jasmine.Spy).and.callFake((annotation) => {
          return annotation.takeoffId ? true : false;
        });
      });

      it(`should call deleteLinkedViewAnnotations on the facade passing in an array containing the groups to delete when actionType is linkedViewDelete `, () => {
        const fakeEvent = {
          action: 'saveGroups',
          data: {
            objects: [
              { annotationGroup: { id: '123' }, crudOperation: 'delete' },
              { annotationGroup: { id: '456' }, crudOperation: 'delete' },
            ],
            options: { actionType: ActionType.linkedViewDelete },
          },
        };

        canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, 'activeDrawingId');

        expect(annotationsFacade.deleteLinkedViewAnnotations).toHaveBeenCalledWith([
          { annotationGroup: { id: '123' }, crudOperation: 'delete' },
          { annotationGroup: { id: '456' }, crudOperation: 'delete' },
        ] as AnnotationGroupSaveObject[]);
      });
      
      it(`should emit CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack passing an array containing a new unlinked annotation group and an
          updated linked annotation group when splitting linked annotations`, () => {
        const mockObject = { groupType: 'pointGroup', groupId: 'a1', id: 'test1' } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'annotation1', takeoffId: '12346' }];
        const mockObject2 = { groupType: 'pointGroup', groupId: 'a2', id: 'test2' } as Annotation;
        const mockCanvasObjects2 = [mockObject2, { ...mockObject2, id: 'annotation1' }];

        const commandObject1 = {
          objects: mockCanvasObjects,
        };
        const commandObject2 = {
          objects: mockCanvasObjects2,
        };

        const eventData = {
          action: 'saveGroups',
          data: {
            objects: [
              { command: commandObject1, crudOperation: CrudOperation.save },
              { command: commandObject2, crudOperation: CrudOperation.save },
            ],
            options: { runEnded: false, isNew: false, actionType: ActionType.split },
          },
        };

        const annotationGroup1 = {
          id: 'a1',
          drawingId: 'c8',
          estimateId: 'b9',
          measureType: null,
          estimateLineItemId: '12346',
          annotations: mockCanvasObjects,
          user: { id: 'asdf1', name: 'pirithous' },
        } as AnnotationGroup;

        const annotationGroup2 = {
          id: 'a2',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: undefined,
          annotations: mockCanvasObjects2,
          multiPageId: undefined,
          subJobId: undefined,
          totalIsoLength: null,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValues(
          annotationGroup1,
          annotationGroup2
        );

        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
          annotationGroup1,
          { ...annotationGroup1, id: 'a0' },
        ] as AnnotationGroup[]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (stateService.selectedEstimateId$ as Subject<string>).next('b2');

        canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'c3');

        const saveObject1 = {
          annotationGroup: { ...annotationGroup1 },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        } as AnnotationGroupSaveObject;
        const saveObject2 = {
          annotationGroup: {
            id: 'a2',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: undefined,
            annotations: mockCanvasObjects2,
            multiPageId: undefined,
            subJobId: undefined,
            totalIsoLength: null,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        } as AnnotationGroupSaveObject;

        expect(saveAnnotationGroupsCallBack).toHaveBeenCalledWith([saveObject1, saveObject2]);
        expect(annotationsFacade.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
      });

      it('should append takeoffIds to actual takeoff filters', () => {
        takeoffId = 'test-takeoffId';

        const commandObject = {
          objects: [{ takeoffId }],
        };

        const annotationGroup = {
          id: 'groupId',
          estimateLineItemId: takeoffId,
          annotations: [{ id: '1', takeoffId, groupType: 'pointGroup' }],
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        const eventData = {
          action: 'saveGroups',
          data: {
            objects: [{ command: commandObject, crudOperation: 'save' }],
            options: { actionType: ActionType.split },
          },
        };

        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
          { estimateLineItemId: takeoffId } as AnnotationGroup,
        ]);

        canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'activeDrawingId');

        expect(annotationFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId]);
      });

      [
        { action: ActionType.split },
        { action: ActionType.merge },
        { action: ActionType.addPoint },
        { action: ActionType.linkedViewUpdate },
      ].forEach((testCase) => {
        it(`should use existing annotation group when update non-takeoff annotations`, () => {
          const mockObject = { groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as Annotation[];
          const commandObject = {
            objects: mockCanvasObjects,
          };

          const eventData = {
            action: 'saveGroups',
            data: {
              objects: [{ command: commandObject, crudOperation: CrudOperation.save }],
              options: { runEnded: false, isNew: false, actionType: testCase.action },
            },
          };

          const existingGroup = {
            id: 'a1',
            drawingId: 'c8',
            estimateId: 'b9',
            measureType: null,
            estimateLineItemId: null,
            annotations: [],
            user: { id: 'asdf1', name: 'pirithous' },
          };
          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
            existingGroup,
            { ...existingGroup, id: 'a0' },
          ] as AnnotationGroup[]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
          (stateService.selectedEstimateId$ as Subject<string>).next('b2');

          (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue({
            ...existingGroup,
            annotations: mockCanvasObjects,
          });

          canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'c3');

          expect(annotationsFacade.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
            {
              annotationGroup: { ...existingGroup, annotations: mockCanvasObjects },
              crudOperation: CrudOperation.save,
              actionType: testCase.action,
            },
          ] as AnnotationGroupSaveObject[]);
        });
      });

      [
        { action: ActionType.split },
        { action: ActionType.merge },
        { action: ActionType.addPoint },
        { action: ActionType.linkedViewUpdate },
      ].forEach((testCase) => {
        it(`should call saveAnnotationGroupsByAction on the facade passing in an array containing a new annotation group and an updated annotation group when update unlinked annotations`, () => {
          const mockObject = { groupType: 'shapeName', groupId: 'a1', id: 'test1', takeoffId } as Annotation;
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'annotation1' }] as Annotation[];
          const mockObject2 = { groupType: 'shapeName', groupId: 'a2', id: 'test2', takeoffId } as Annotation;
          const mockCanvasObjects2 = [mockObject2, { ...mockObject2, id: 'annotation1' }] as Annotation[];

          const commandObject1 = {
            objects: mockCanvasObjects,
          };
          const commandObject2 = {
            objects: mockCanvasObjects2,
          };

          const eventData = {
            action: 'saveGroups',
            data: {
              objects: [
                { command: commandObject1, crudOperation: CrudOperation.save },
                { command: commandObject2, crudOperation: CrudOperation.save },
              ],
              options: { runEnded: false, isNew: false, actionType: testCase.action },
            },
          };

          const existingGroup = {
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: [],
            user: { id: 'asdf1', name: 'pirithous' },
          };

          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
            existingGroup,
            { ...existingGroup, id: 'a0' },
          ] as AnnotationGroup[]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
          (stateService.selectedEstimateId$ as Subject<string>).next('b2');

          const result1 = {
            ...existingGroup,
            annotations: mockCanvasObjects,
            multiPageId: null,
          } as AnnotationGroup;

          const result2 = {
            id: 'a2',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: mockCanvasObjects2,
            multiPageId: null,
            user: { id: 'asdf1', name: 'pirithous' },
          } as AnnotationGroup;

          (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValues(
            result1,
            result2
          );

          canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'c3');

          const saveObject1 = {
            annotationGroup: { ...existingGroup, annotations: mockCanvasObjects, multiPageId: null },
            crudOperation: CrudOperation.save,
            actionType: testCase.action,
          };
          const saveObject2 = {
            annotationGroup: {
              id: 'a2',
              drawingId: 'c3',
              estimateId: 'b2',
              estimateLineItemId: null,
              annotations: mockCanvasObjects2,
              multiPageId: null,
              user: { id: 'asdf1', name: 'pirithous' },
            },
            crudOperation: CrudOperation.save,
            actionType: testCase.action,
          };

          expect(annotationsFacade.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
            saveObject1,
            saveObject2,
          ] as AnnotationGroupSaveObject[]);
        });
      });

      [
        { action: ActionType.split },
        { action: ActionType.merge },
        { action: ActionType.addPoint },
        { action: ActionType.linkedViewUpdate },
      ].forEach((testCase) => {
        it(`should NOT call saveAnnotationGroups on the facade, when command objects is empty`, () => {
          const commandObject = {
            objects: [],
          };
          const eventData = {
            action: 'saveGroups',
            data: {
              objects: [{ command: commandObject, crudOperation: CrudOperation.save }],
              options: { runEnded: false, isNew: false, actionType: testCase.action },
            },
          };

          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([] as AnnotationGroup[]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
          (stateService.selectedEstimateId$ as Subject<string>).next('b2');

          canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'c3');

          expect(annotationsFacade.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('saveAnnotationObjects', () => {
    let saveAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveAnnotationGroupsCallBack = jasmine.createSpy('saveAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveAnnotationGroupsCallBack,
        updateLinkedAnnotationsCallback,
        endRunCallBack,
      };
    });

    it('should do nothing if there are no annotation objects passed in', () => {
      const options = { runEnded: false, isNew: false };
      const groupCount = { countedLength: 5, countedCount: 20 };

      canvasCallbackHandler.saveAnnotationObjects([], groupCount, options, [], dataHandlerOptions, '');

      expect(endRunCallBack).not.toHaveBeenCalled();
      expect(updateLinkedAnnotationsCallback).not.toHaveBeenCalled();
      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    });

    describe('if annotations are unlinked', () => {
      let takeoffId: string;

      beforeEach(() => {
        takeoffId = null;
        (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(false);
      });

      it('should call saveNonTakeoffAnnotations from annotationsFacade', () => {
        const mockObject = {
          groupType: 'shapeName',
          groupId: 'a1',
          id: 'foo42',
          takeoffId,
          multiPageId: null,
        } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (Annotation & { rawShape: string })[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        } as AnnotationGroup;
        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        canvasCallbackHandler.saveAnnotationObjects(
          mockCanvasObjects,
          groupCount,
          options,
          [],
          dataHandlerOptions,
          'c3'
        );

        expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        });
      });

      // it(`should use a new annotation group when creating non-takeoff annotations`, () => {
      //   const mockObject = {
      //     groupType: 'shapeName',
      //     groupId: 'a1',
      //     id: 'foo42',
      //     takeoffId,
      //     multiPageId: null,
      //   } as Annotation;
      //   const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (Annotation & { rawShape: string })[];
      //   (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
      //     annotations: mockCanvasObjects,
      //   });
      //   (stateService.selectedEstimateId$ as Subject<string>).next('b2');
      //   (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
      //   (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);

      //   const options = { runEnded: false, isNew: false };
      //   const groupCount = { countedLength: 5, countedCount: 20 };

      //   canvasCallbackHandler.saveAnnotationObjects(
      //     mockCanvasObjects,
      //     groupCount,
      //     options,
      //     [],
      //     dataHandlerOptions,
      //     'c3'
      //   );

      //   expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
      //     id: 'a1',
      //     drawingId: 'c3',
      //     estimateId: 'b2',
      //     estimateLineItemId: null,
      //     annotations: mockCanvasObjects,
      //     multiPageId: null,
      //     subJobId: undefined,
      //     totalIsoLength: null,
      //   });
      //   expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
      // });

      // it(`should use existing annotation group when editing non-takeoff annotations`, () => {
      //   const mockObject = { groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
      //   const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (Annotation & { rawShape: string })[];

      //   (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
      //     annotations: mockCanvasObjects,
      //   });

      //   const existingGroup = {
      //     id: 'a1',
      //     drawingId: 'c3',
      //     estimateId: 'b9',
      //     measureType: null,
      //     estimateLineItemId: null,
      //     annotations: [],
      //     user: { id: 'asdf1', name: 'pirithous' },
      //   } as AnnotationGroup;

      //   (stateService.selectedEstimateId$ as Subject<string>).next('b2');
      //   (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
      //     existingGroup,
      //     { ...existingGroup, id: 'a0' },
      //   ]);
      //   (stateService.selectedSubJob$ as Subject<SubJob>).next(null);

      //   const options = { runEnded: false, isNew: false };
      //   const groupCount = { countedLength: 5, countedCount: 20 };

      //   canvasCallbackHandler.saveAnnotationObjects(
      //     mockCanvasObjects,
      //     groupCount,
      //     options,
      //     [],
      //     dataHandlerOptions,
      //     'c3'
      //   );

      //   expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
      //     ...existingGroup,
      //     annotations: mockCanvasObjects,
      //   });
      //   expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
      // });
    });

    describe('if annotations are linked', () => {
      let takeoffId: string;
      let groupType: string;

      beforeEach(() => {
        takeoffId = 'test-takeoff-id';
        groupType = AnnotationsConstants.GROUP_TYPE.connectedLine;
        (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(true);
      });

      it('should NOT save as non-takeoff', () => {
        const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (Annotation & { rawShape: string })[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(
          mockCanvasObjects,
          groupCount,
          options,
          [],
          dataHandlerOptions,
          'c3'
        );

        expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      });

      it('should append takeoffId to actual takeoff filters', () => {
        const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject] as (Annotation & { rawShape: string })[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: true, isNew: true };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(
          mockCanvasObjects,
          groupCount,
          options,
          [],
          dataHandlerOptions,
          'c3'
        );

        expect(annotationFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId]);
      });

      it('should emit endRun if run ended and is new', () => {
        const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject] as (Annotation & { rawShape: string })[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: true, isNew: true };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(
          mockCanvasObjects,
          groupCount,
          options,
          [],
          dataHandlerOptions,
          'c3'
        );
      
        expect(endRunCallBack).toHaveBeenCalledWith(annotationGroup);
      });

      [
        { runEnded: false, isNew: false },
        { runEnded: true, isNew: false },
        { runEnded: false, isNew: true },
      ].forEach((testCase) => {
        it(`should emit updateLinkedAnnotationsCallback if run ended is ${testCase.runEnded} and is new is ${testCase.isNew}`, () => {
          const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
          const mockCanvasObjects = [mockObject] as (Annotation & { rawShape: string })[];

          const annotationGroup = {
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: takeoffId,
            annotations: mockCanvasObjects,
            multiPageId: null,
            subJobId: undefined,
            totalIsoLength: null,
          } as AnnotationGroup;

          (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

          (stateService.selectedEstimateId$ as Subject<string>).next('b2');
          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
          const options = { runEnded: testCase.runEnded, isNew: testCase.isNew };
          const groupCount = { countedLength: 5, countedCount: 20 };

          canvasCallbackHandler.saveAnnotationObjects(
            mockCanvasObjects,
            groupCount,
            options,
            [],
            dataHandlerOptions,
            'c3'
          );

          // const expectedGroup = {
          //   id: 'a1',
          //   drawingId: 'c3',
          //   estimateId: 'b2',
          //   multiPageId: undefined,
          //   subJobId: undefined,
          //   totalIsoLength: null,
          //   estimateLineItemId: takeoffId,
          //   annotations: [mockObject],
          // } as AnnotationGroup;

          const args = { annotationGroup, countedCount: 20, countedLength: 5, takeoffIdsToDelete: [] };
          expect(updateLinkedAnnotationsCallback).toHaveBeenCalledWith(args);
        });
      });
    });
  });
});
