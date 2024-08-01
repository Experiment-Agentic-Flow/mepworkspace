import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationFiltersService } from '@hcworkspace/shared/estimating/annotations/feature';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  LinkedViewAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationsConstants,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  DeletePreventedCallbackData,
  SaveAnnotationGroupsCallbackData,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME, CanvasCallback } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { CanvasCallbackHandler, DataHandlerOptions } from './canvas-callback.handler';

describe('CanvasCallbackHandler', () => {
  let canvasCallbackHandler: CanvasCallbackHandler;
  let annotationsFacade: AnnotationsFacade;
  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationFiltersService: AnnotationFiltersService;
  let stateService: StateService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      maxOrder$: of(3),
    });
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
        } as CanvasCallback;

        canvasCallbackHandler.handleNotifyCallback(event, {});

        expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-groupId');
      });

      it('should delete via callback if linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: 'test-takeoffId', groupId: 'test-groupId' },
        } as CanvasCallback;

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
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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
    let saveLinkedAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveNewIsometricCallback = jasmine.createSpy('saveNewIsometricCallback');
      saveLinkedAnnotationGroupsCallBack = jasmine.createSpy('saveLinkedAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveNewIsometricCallback,
        saveLinkedAnnotationGroupsCallBack,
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
      expect(saveLinkedAnnotationGroupsCallBack).not.toHaveBeenCalled();

      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    describe('on "deleteLinkedViews" action', () => {
      it('should delete linked views', () => {
        const fakeEvent = {
          action: 'deleteLinkedViews',
          data: [
            { annotationGroup: { id: '123' }, crudOperation: 'delete' },
            { annotationGroup: { id: '456' }, crudOperation: 'delete' },
          ],
          options: { actionType: ActionType.linkedViewDelete },
        };

        canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, 'activeDrawingId');

        expect(annotationsFacade.deleteLinkedViewAnnotations).toHaveBeenCalledWith([
          { annotationGroup: { id: '123' }, crudOperation: 'delete' },
          { annotationGroup: { id: '456' }, crudOperation: 'delete' },
        ] as AnnotationGroupSaveObject[]);
      });
    });

    describe('on "saveGroups" action', () => {
      describe('if there is a single group to save', () => {
        [
          { isAddition: true, isNew: false },
          { isAddition: false, isNew: true },
        ].forEach((testCase) => {
          it(`should call saveNewIsometricCallback if annotation isNew is  ${testCase.isNew}, isAddition is ${testCase.isAddition} and type is connectedLine`, () => {
            const mockObject = { groupType: 'connectedLine', groupId: 'a1', id: 'foo42' } as Annotation;
            const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43', isIsometric: true }] as (Annotation & {
              rawShape: string;
            })[];

            (stateService.selectedEstimateId$ as Subject<string>).next('b2');
            (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
            (stateService.selectedSubJob$ as Subject<SubJob>).next(null);

            const data = {
              objects: [
                {
                  command: {
                    objects: mockCanvasObjects,
                    options: { runEnded: false, isNew: testCase.isNew, isAddition: testCase.isAddition },
                  },
                  crudOperation: CrudOperation.save,
                },
              ],
              options: { actionType: undefined },
            } as SaveAnnotationGroupsCallbackData;
            const fakeEvent = {
              action: 'saveGroups',
              data,
            };

            const spySaveAnnotationObjects = spyOn(canvasCallbackHandler, 'saveAnnotationObjects');
            canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, '');

            expect(saveNewIsometricCallback).toHaveBeenCalledWith({
              objects: mockCanvasObjects,
              options: { runEnded: false, isNew: testCase.isNew, isAddition: testCase.isAddition },
            });
            expect(spySaveAnnotationObjects).not.toHaveBeenCalled();
          });
        });

        [
          { isIsometric: false, isNew: false, groupType: 'connectedLine' },
          { isIsometric: false, isNew: true, groupType: 'connectedLine' },
          { isIsometric: true, isNew: true, groupType: 'something' },
        ].forEach((testCase) => {
          it(`should call saveAnnotationObjects if annotation isNew is ${testCase.isNew}, isometric is ${testCase.isIsometric} and type is ${testCase.groupType}`, () => {
            const mockObject = { groupType: testCase.groupType, groupId: 'a1', id: 'foo42' } as Annotation;
            const mockCanvasObjects = [
              mockObject,
              { ...mockObject, id: 'foo43', isIsometric: testCase.isIsometric },
            ] as SerializedAnnotationObject[];

            (stateService.selectedEstimateId$ as Subject<string>).next('b2');
            (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
            (stateService.selectedSubJob$ as Subject<SubJob>).next(null);

            const groupCount = { countedLength: 20, countedCount: 30 };
            const options = { runEnded: false, isNew: testCase.isNew };
            const viewport = { zoomValue: 1.5, absolutePanX: 259.43, absolutePanY: -1456.78 };
            const eventData = {
              objects: [
                {
                  command: { objects: mockCanvasObjects, options, groupCount, viewport: viewport },
                  crudOperation: CrudOperation.save,
                },
              ],
              options: { actionType: undefined },
            } as SaveAnnotationGroupsCallbackData;
            const fakeEvent = {
              action: 'saveGroups',
              data: eventData,
            };

            const spySaveAnnotationObjects = spyOn(canvasCallbackHandler, 'saveAnnotationObjects');

            canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions, 'testId');

            expect(saveNewIsometricCallback).not.toHaveBeenCalled();
            expect(spySaveAnnotationObjects).toHaveBeenCalledWith(
              mockCanvasObjects,
              groupCount,
              options,
              dataHandlerOptions,
              'testId',
              viewport
            );
          });
        });
      });

      let takeoffId: string;

      beforeEach(() => {
        takeoffId = null;
        (annotationObjectInfo.isLinked as jasmine.Spy).and.callFake((annotation) => {
          return annotation.takeoffId ? true : false;
        });
      });

      it(`should call the saveLinkedAnnotationGroupsCallBack with a new unlinked annotation group and an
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
          order: 1,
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
          order: 2,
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
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        } as AnnotationGroupSaveObject;

        expect(saveLinkedAnnotationGroupsCallBack).toHaveBeenCalledWith([saveObject1, saveObject2]);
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
            objects: [
              { command: commandObject, crudOperation: 'save' },
              { command: commandObject, crudOperation: 'save' },
            ],
            options: { actionType: ActionType.split },
          },
        };

        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([
          { estimateLineItemId: takeoffId } as AnnotationGroup,
        ]);

        canvasCallbackHandler.handleDataCallback(eventData, dataHandlerOptions, 'activeDrawingId');

        expect(annotationFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId, takeoffId]);
      });

      [
        { action: ActionType.split },
        { action: ActionType.merge },
        { action: ActionType.addPoint },
        { action: ActionType.linkedViewUpdate },
      ].forEach((testCase) => {
        it(`should use existing annotation group when update non-takeoff annotations`, () => {
          const mockObject = {
            groupType: AnnotationGroupType.manualCountTakeoff,
            groupId: 'a1',
            id: 'foo42',
            takeoffId,
          } as Annotation;
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as Annotation[];
          const commandObject = {
            objects: mockCanvasObjects,
          };

          const eventData = {
            action: 'saveGroups',
            data: {
              objects: [
                { command: commandObject, crudOperation: CrudOperation.save },
                { command: commandObject, crudOperation: CrudOperation.save },
              ],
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
            order: 1,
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
          const mockObject = {
            groupType: AnnotationGroupType.autoCountTakeoff,
            groupId: 'a1',
            id: 'test1',
            takeoffId,
          } as Annotation;
          const mockCanvasObjects = [mockObject, { ...mockObject, id: 'annotation1' }] as Annotation[];
          const mockObject2 = {
            groupType: AnnotationGroupType.autoCountTakeoff,
            groupId: 'a2',
            id: 'test2',
            takeoffId,
          } as Annotation;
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
            options: {},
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
    let saveLinkedAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveLinkedAnnotationGroupsCallBack = jasmine.createSpy('saveLinkedAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveLinkedAnnotationGroupsCallBack,
        updateLinkedAnnotationsCallback,
        endRunCallBack,
      };
    });

    it('should do nothing if there are no annotation objects passed in', () => {
      const options = { runEnded: false, isNew: false };
      const groupCount = { countedLength: 5, countedCount: 20 };

      canvasCallbackHandler.saveAnnotationObjects([], groupCount, options, dataHandlerOptions, '');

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

      it('should call updateLinkedViewAnnotation from annotationsFacade if the annotation group type is "linkedView"', () => {
        const mockObject = {
          groupType: 'linkedView',
          groupId: 'a1',
          id: 'foo42',
        } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as SerializedAnnotationObject[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        } as AnnotationGroup;
        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };
        const viewport = { zoomValue: 1.5, absolutePanX: 259.43, absolutePanY: -1456.78 };
        const transform = {
          a: 1.5,
          b: 0,
          c: 0,
          d: 1.5,
          tx: 259.43,
          ty: -1456.78,
        };

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        canvasCallbackHandler.saveAnnotationObjects(
          mockCanvasObjects,
          groupCount,
          options,
          dataHandlerOptions,
          'c3',
          viewport
        );

        expect(annotationsFacade.updateLinkedViewAnnotation).toHaveBeenCalledWith(
          {
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: null,
            annotations: mockCanvasObjects as LinkedViewAnnotation[],
            multiPageId: null,
            subJobId: undefined,
            totalIsoLength: null,
            order: 1,
          },
          transform
        );
      });

      it('should call saveNonTakeoffAnnotations from annotationsFacade', () => {
        const mockObject = {
          groupType: AnnotationGroupType.lengthTakeoff,
          groupId: 'a1',
          id: 'foo42',
          takeoffId,
          multiPageId: null,
        } as UngroupedAnnotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as SerializedAnnotationObject[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        } as AnnotationGroup;
        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, dataHandlerOptions, 'c3');

        expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects as Annotation[],
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        });
      });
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
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as SerializedAnnotationObject[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, dataHandlerOptions, 'c3');

        expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      });

      it('should append takeoffId to actual takeoff filters', () => {
        const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject] as SerializedAnnotationObject[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: true, isNew: true };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, dataHandlerOptions, 'c3');

        expect(annotationFiltersService.appendTakeoffIdsToFilter).toHaveBeenCalledWith([takeoffId]);
      });

      it('should emit endRun if run ended and is new', () => {
        const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject] as SerializedAnnotationObject[];

        const annotationGroup = {
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: takeoffId,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
          order: 1,
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
        (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
        const options = { runEnded: true, isNew: true };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, dataHandlerOptions, 'c3');

        expect(endRunCallBack).toHaveBeenCalledWith(annotationGroup);
      });

      [
        { runEnded: false, isNew: false },
        { runEnded: true, isNew: false },
        { runEnded: false, isNew: true },
      ].forEach((testCase) => {
        it(`should emit updateLinkedAnnotationsCallback if run ended is ${testCase.runEnded} and is new is ${testCase.isNew}`, () => {
          const mockObject = { groupType, groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
          const mockCanvasObjects = [mockObject] as SerializedAnnotationObject[];

          const annotationGroup = {
            id: 'a1',
            drawingId: 'c3',
            estimateId: 'b2',
            estimateLineItemId: takeoffId,
            annotations: mockCanvasObjects,
            multiPageId: null,
            subJobId: undefined,
            totalIsoLength: null,
            order: 1,
          } as AnnotationGroup;

          (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

          (stateService.selectedEstimateId$ as Subject<string>).next('b2');
          (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([{ id: '1' } as AnnotationGroup]);
          (stateService.selectedSubJob$ as Subject<SubJob>).next(null);
          const options = { runEnded: testCase.runEnded, isNew: testCase.isNew };
          const groupCount = { countedLength: 5, countedCount: 20 };

          canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, dataHandlerOptions, 'c3');

          const args = { annotationGroup, countedCount: 20, countedLength: 5, takeoffIdsToDelete: [] };
          expect(updateLinkedAnnotationsCallback).toHaveBeenCalledWith(args);
        });
      });
    });
  });
});
