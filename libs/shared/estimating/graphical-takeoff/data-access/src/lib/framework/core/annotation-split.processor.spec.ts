import { signal } from '@angular/core';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricObject,
  FabricTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { Subject, Subscription } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ContextInfo } from '../events/context.processor';
import { AttachPoint } from '../models/attach-point';
import { AnnotationAddPointProcessor } from './annotation-add-point.processor';
import { AnnotationDeleteProcessor } from './annotation-delete.processor';
import AnnotationSaveProcessor from './annotation-save-processor';
import { AnnotationSplitProcessor } from './annotation-split.processor';
import Connection from './connection';
import { PendingSelectionManager } from './pending-selection.manager';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';

describe('AnnotationSplitProcessor', () => {
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let connection: Connection;
  let annotationAddPointProcessor: AnnotationAddPointProcessor;
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let pendingSelectionManager: PendingSelectionManager;
  let toastService: ToastService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let boolSignal = signal(undefined);

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    annotationObject = MockService(AnnotationObjectInfo);
    connection = MockService(Connection);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    annotationAddPointProcessor = MockService(AnnotationAddPointProcessor);
    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    pendingSelectionManager = MockService(PendingSelectionManager);
    spyOnAllFunctions(pendingSelectionManager);
    pendingSelectionManager.annotationsSelected$ = new Subject();

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      setSplitMode: jest.fn(),
      get splitMode() {
        return boolSignal;
      },
    });

    jest.spyOn(console, 'log').mockImplementation();

    annotationSplitProcessor = TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: Utilities, useValue: utilities },
        { provide: AnnotationObjectInfo, useValue: annotationObject },
        { provide: Connection, useValue: connection },
        { provide: AnnotationAddPointProcessor, useValue: annotationAddPointProcessor },
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: PendingSelectionManager, useValue: pendingSelectionManager },
        { provide: ToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).inject(AnnotationSplitProcessor);
  });

  describe('splitAnnotationGroup()', () => {
    beforeEach(() => {});

    it('should not save the objects if event is null', () => {
      annotationSplitProcessor.splitAnnotationGroup(null);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not save the objects if selectedObject is null ', () => {
      const event = {
        selectedObject: null,
      } as ContextInfo;

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is null', () => {
      const event = {
        selectedObject: { id: '123' },
        objects: null,
        groups: [],
      } as ContextInfo;
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not save the objects if the annotation group is empty', () => {
      const event = {
        objects: [{ id: '1234' }],
        selectedObject: { id: '123' },
        groups: [],
      } as ContextInfo;

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is empty', () => {
      const event = {
        selectedObject: { id: '123' },
        objects: [],
        groups: [[{ id: '1234' }]],
      } as ContextInfo;
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not save the objects if no NEW annotations were denoted as part of the split', () => {
      const annotation = { groupId: '1234' };
      const event = {
        objects: [annotation],
        selectedObject: { id: '123' },
        groups: [[annotation]],
      } as ContextInfo;

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    describe('activateSplitMode()', () => {
      beforeEach(() => {});
      it('should not initiate split operation if group contains less than 3 annotation objects', () => {
        const annotation = { groupId: '1234' };
        const event = {
          objects: [annotation],
          selectedObject: { id: '123' },
          groups: [[annotation]],
        } as ContextInfo;

        jest.spyOn(annotationSplitProcessor, 'activateSplitMode');

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSplitProcessor.activateSplitMode).not.toHaveBeenCalled();
      });

      it('should not initiate split operation if group contains 3 annotation objects but selected object type is circle', () => {
        const group = [
          { id: '1', groupId: '1234', takeoffId: '1', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '2', groupId: '1234', takeoffId: '2', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '3', groupId: '1234', takeoffId: '3', groupType: AnnotationGroupType.lengthTakeoff },
        ] as FabricLengthTakeoffAnnotation[];
        const event = {
          objects: [group[0]],
          selectedObject: { id: '123', type: 'circle' },
          groups: [group],
        } as ContextInfo;

        jest.spyOn(annotationSplitProcessor, 'activateSplitMode');

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSplitProcessor.activateSplitMode).not.toHaveBeenCalled();
      });

      it('should initiate split operation if group contains 5 or more annotations objects and selected object is of type circle', () => {
        const group = [
          { id: '1', groupId: '1234', takeoffId: '1', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '2', groupId: '12345', takeoffId: '2', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '3', groupId: '123456', takeoffId: '3', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '4', groupId: '123457', takeoffId: '4', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '5', groupId: '1234568', takeoffId: '5', groupType: AnnotationGroupType.lengthTakeoff },
        ] as FabricTakeoffAnnotation[];
        const event = {
          objects: [group[0]],
          selectedObject: { id: '123', type: 'circle' },
          groups: [group],
        } as ContextInfo;

        jest.spyOn(annotationSplitProcessor, 'activateSplitMode');

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSplitProcessor.activateSplitMode).toHaveBeenCalledWith(event.selectedObject, group);
        expect(sharedGraphicalTakeoffFacade.setSplitMode).toHaveBeenCalledWith(true);
      });

      it('should initiate split operation if group contains 3 or more annotations objects and selected object is of type line', () => {
        const group = [
          { id: '1', groupId: '1234', takeoffId: '1', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '2', groupId: '1234', takeoffId: '2', groupType: AnnotationGroupType.lengthTakeoff },
          { id: '3', groupId: '1234', takeoffId: '3', groupType: AnnotationGroupType.lengthTakeoff },
        ] as FabricLengthTakeoffAnnotation[];
        const addedPoint = { id: '4', type: 'circle' } as FabricLengthTakeoffCircleAnnotation;
        const event = {
          objects: [group[0]],
          selectedObject: { id: '123', type: 'line', groupId: '1234' },
          groups: [group],
        } as ContextInfo;
        const newGroup = [...group, addedPoint];

        annotationSplitProcessor.temporaryPoint = null;

        jest.spyOn(annotationSplitProcessor, 'activateSplitMode');
        jest.spyOn(utilities, 'clearSelection');
        jest.spyOn(utilities, 'selectObjectsByGroup');
        jest.spyOn(annotationAddPointProcessor, 'addPointToLine').mockReturnValue({
          group: newGroup,
          addedPoint,
        });

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(utilities.clearSelection).toHaveBeenCalledTimes(1);
        expect(utilities.selectObjectsByGroup).toHaveBeenCalledWith(event.selectedObject.groupId);
        expect(annotationAddPointProcessor.addPointToLine).toHaveBeenCalledTimes(1);
        expect(annotationSplitProcessor.activateSplitMode).toHaveBeenCalledWith(addedPoint, newGroup);
        expect(annotationSplitProcessor.temporaryPoint).not.toBeNull();
        expect(sharedGraphicalTakeoffFacade.setSplitMode).toHaveBeenCalledWith(true);
      });

      describe('splitLinkedLengthConnectedLineAtACirclePoint', () => {
        // c1          li      c2         l1        c3
        // v           v       v          v         v
        // O-------------------O--------------------O
        //        left side           right side

        it('should save two groups of annotations split at the point selected and keep the "right side" of the annotation group as linked', () => {
          jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('NEW_GUID_LEFT_SIDE');
          jest.spyOn(utilities, 'setObjectSpecialStyle').mockReturnValue();
          jest.spyOn(annotationSplitProcessor, 'addCircleToLine').mockReturnValue();
          jest.spyOn(utilities, 'cloneDistinct').mockReturnValue({
            groupId: '1234',
            type: AnnotationType.circle,
            id: 'NEW_ID',
          } as FabricLengthTakeoffCircleAnnotation);

          const annotationCircle1 = { groupId: '1234', type: 'circle', id: '1', ordinal: 1, takeoffId: '1' };
          const annotationLine = { groupId: '1234', type: 'line', id: '2', ordinal: 2, takeoffId: '2' };
          const annotationCircle2 = { groupId: '1234', type: 'circle', id: '3', ordinal: 3, takeoffId: '3' };
          const annotationLine2 = { groupId: '1234', type: 'line', id: '4', ordinal: 4, takeoffId: '4' };
          const annotationCircle3 = { groupId: '1234', type: 'circle', id: '5', ordinal: 5, takeoffId: '5' };

          const selectedGroup = [
            annotationCircle1,
            annotationLine,
            annotationCircle2,
            annotationLine2,
            annotationCircle3,
          ];

          annotationSplitProcessor.splitLinkedLengthConnectedLineAtACirclePoint(
            { firstItemSelected: annotationCircle2, secondItemSelected: annotationLine2 },
            selectedGroup
          );

          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
          const [savedAnnotations, options] = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock
            .calls[0];
          expect(Array.isArray(savedAnnotations)).toBe(true);

          expect(savedAnnotations.map((a) => a.id)).toEqual(['1', '2', 'NEW_ID', '3', '4', '5']);
          const leftSide = savedAnnotations.slice(0, 3);
          leftSide.forEach((obj, idx) => {
            expect(obj.groupId).toBe('NEW_GUID_LEFT_SIDE');
            expect(obj.ordinal).toBe(idx + 1);
            expect(obj.takeoffId).toBeUndefined();
          });
          const rightSide = savedAnnotations.slice(3);
          rightSide.forEach((obj, idx) => {
            expect(obj.groupId).toBe('1234');
            expect(obj.ordinal).toBe(idx + 1);
            expect(obj.takeoffId).toBe(String(obj.id));
          });
          expect(options).toEqual(
            expect.objectContaining({
              isNew: false,
              notify: true,
              context: null,
              actionType: ActionType.split,
            })
          );

          expect(sharedGraphicalTakeoffFacade.setSplitMode).toHaveBeenCalledWith(false);
        });

        it('should save two groups of annotations split at the point selected and keep the "left side" of the annotation group as linked', () => {
          jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('NEW_GUID_RIGHT_SIDE');
          jest.spyOn(utilities, 'setObjectSpecialStyle').mockReturnValue();
          jest.spyOn(annotationSplitProcessor, 'addCircleToLine').mockReturnValue();
          jest.spyOn(utilities, 'cloneDistinct').mockReturnValue({
            groupId: '1234',
            type: 'circle',
            id: 'NEW_ID',
          } as FabricLengthTakeoffCircleAnnotation);

          const annotationCircle1 = { groupId: '1234', type: 'circle', id: '1', ordinal: 1, takeoffId: '1' };
          const annotationLine = { groupId: '1234', type: 'line', id: '2', ordinal: 2, takeoffId: '2' };
          const annotationCircle2 = { groupId: '1234', type: 'circle', id: '3', ordinal: 3, takeoffId: '3' };
          const annotationLine2 = { groupId: '1234', type: 'line', id: '4', ordinal: 4, takeoffId: '4' };
          const annotationCircle3 = { groupId: '1234', type: 'circle', id: '5', ordinal: 5, takeoffId: '5' };

          const selectedGroup = [
            annotationCircle1,
            annotationLine,
            annotationCircle2,
            annotationLine2,
            annotationCircle3,
          ];

          annotationSplitProcessor.splitLinkedLengthConnectedLineAtACirclePoint(
            { firstItemSelected: annotationCircle2, secondItemSelected: annotationLine },
            selectedGroup
          );

          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
          const [savedAnnotations, options] = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock
            .calls[0];
          expect(Array.isArray(savedAnnotations)).toBe(true);
          expect(savedAnnotations.map((a) => a.id)).toEqual(['1', '2', '3', 'NEW_ID', '4', '5']);
          const leftSide = savedAnnotations.slice(0, 3);
          leftSide.forEach((obj, idx) => {
            expect(obj.groupId).toBe('1234');
            expect(obj.ordinal).toBe(idx + 1);
            expect(obj.takeoffId).toBe(String(obj.id));
          });
          const rightSide = savedAnnotations.slice(3);
          rightSide.forEach((obj, idx) => {
            expect(obj.groupId).toBe('NEW_GUID_RIGHT_SIDE');
            expect(obj.ordinal).toBe(idx + 1);
            expect(obj.takeoffId).toBeUndefined();
          });
          expect(options).toEqual(
            expect.objectContaining({
              isNew: false,
              notify: true,
              context: null,
              actionType: ActionType.split,
            })
          );
          expect(sharedGraphicalTakeoffFacade.setSplitMode).toHaveBeenCalledWith(false);
        });
      });
    });

    describe('splitPointGroup', () => {
      it('should save the objects if NEW annotations were denoted as part of the split and is a group of points', () => {
        jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const group = [{ id: '1234', groupId: '1234', takeoffId: '123' }, annotation];
        const event = {
          objects: [annotation],
          groups: [group],
          selectedObject: {},
        } as ContextInfo;

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
        const [savedAnnotations, options] = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
        expect(Array.isArray(savedAnnotations)).toBe(true);

        expect(savedAnnotations.map((a) => a.id).sort()).toEqual(['1234', '456'].sort());
        const original = savedAnnotations.find((a) => a.id === '456');
        const moved = savedAnnotations.find((a) => a.id === '1234');
        expect(original).toEqual(expect.objectContaining({ groupId: '1234', takeoffId: '123' }));
        expect(moved).toEqual(expect.objectContaining({ groupId: 'NEW_GUID' }));
        expect(moved.takeoffId).toBeUndefined();
        expect(options).toEqual(
          expect.objectContaining({
            isNew: false,
            notify: true,
            context: null,
            actionType: ActionType.split,
          })
        );
      });

      it('should not save the objects if selectedAnnotation group is null', () => {
        jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const objectsToSplit = [annotation] as FabricObject[];
        const selectedGroup = null;

        annotationSplitProcessor.splitPointGroup(objectsToSplit, selectedGroup);

        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      });

      it('should not save the objects if selectedAnnotation group is empty', () => {
        jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const objectsToSplit = [annotation] as FabricObject[];
        const selectedGroup = [];

        annotationSplitProcessor.splitPointGroup(objectsToSplit, selectedGroup);

        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      });
    });

    describe('split Connected Line At A Point', () => {
      it('should call splitConnectedLineAtACirclePoint if groupType is connectedLine, selectedObject is not null and selected split location is a point', () => {
        jest.spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint').mockReturnValue();

        const annotationCircle1 = { groupId: '1234', type: 'circle' } as FabricLengthTakeoffCircleAnnotation;
        const annotationLine = { groupId: '1234', type: 'line' } as FabricLengthTakeoffLineAnnotation;
        const annotationCircle2 = {
          groupId: '1234',
          type: 'circle',
          groupType: 'connectedLine',
        } as FabricLengthTakeoffCircleAnnotation;
        const group = [annotationCircle1, annotationLine, annotationCircle2];

        const event = {
          objects: [annotationCircle2],
          groups: [group],
          selectedObject: annotationCircle2,
        } as ContextInfo;

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(
          annotationCircle2,
          group
        );
      });
    });
  });

  describe('activateSplitMode()', () => {
    it('should show a toast warning message is the firstItemSelected has a different group id to the second item selected', () => {
      const subject = new Subject<any>();

      pendingSelectionManager.annotationsSelected$ = subject;
      annotationSplitProcessor.activateSplitMode({} as FabricObject, []);
      jest.spyOn(annotationSplitProcessor.subscription, 'unsubscribe');

      subject.next({
        firstItemSelected: { groupId: '12345', id: 'test123' },
        secondItemSelected: { groupId: '78910', id: 'test789' },
      });

      expect(annotationSplitProcessor.subscription.unsubscribe).not.toHaveBeenCalled();
      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitCannotBeOtherAnnotation'
      );
    });

    it('should show a toast warning message if the firstItemSelected point is the same as the second point selected', () => {
      const subject = new Subject<any>();

      pendingSelectionManager.annotationsSelected$ = subject;
      annotationSplitProcessor.activateSplitMode({} as FabricObject, []);
      jest.spyOn(annotationSplitProcessor.subscription, 'unsubscribe');
      subject.next({
        firstItemSelected: { groupId: '12345', id: '78910' },
        secondItemSelected: { groupId: '12345', id: '78910' },
      });

      expect(annotationSplitProcessor.subscription.unsubscribe).not.toHaveBeenCalled();
      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitSelectADifferentPoint'
      );
    });

    it('should call splitLinkedLengthConnectedLineAtACirclePoint if the groupId is the same and the point selected is different', () => {
      jest.spyOn(annotationSplitProcessor, 'splitLinkedLengthConnectedLineAtACirclePoint').mockImplementation();
      const subject = new Subject<any>();

      pendingSelectionManager.annotationsSelected$ = subject;
      annotationSplitProcessor.activateSplitMode({} as FabricObject, [{ groupId: 'test' } as FabricTakeoffAnnotation]);
      jest.spyOn(annotationSplitProcessor.subscription, 'unsubscribe');

      subject.next({
        firstItemSelected: { groupId: '12345', id: '78910' },
        secondItemSelected: { groupId: '12345', id: '4567' },
      });

      expect(toastService.warning).not.toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitSelectADifferentPoint'
      );
      expect(toastService.warning).not.toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitCannotBeOtherAnnotation'
      );
      expect(annotationSplitProcessor.subscription.unsubscribe).toHaveBeenCalled();

      expect(annotationSplitProcessor.splitLinkedLengthConnectedLineAtACirclePoint).toHaveBeenCalledWith(
        {
          firstItemSelected: { groupId: '12345', id: '78910' },
          secondItemSelected: { groupId: '12345', id: '4567' },
        },
        [{ groupId: 'test' } as FabricTakeoffAnnotation]
      );
    });

    it('should call startSelection with the selectedObject', () => {
      annotationSplitProcessor.activateSplitMode({ id: 'test' } as FabricObject, null);

      expect(pendingSelectionManager.startSelection).toHaveBeenCalledWith({
        firstItemSelected: { id: 'test' } as FabricObject,
        verifySelectionCallback: expect.any(Function),
      });
    });
  });

  describe('verifySelection', () => {
    it('should return falsy if there are no selections', () => {
      const result = annotationSplitProcessor.verifySelection({} as FabricObject, null);

      expect(result).toBeFalsy();
    });

    it('should return falsy if selections is empty', () => {
      const result = annotationSplitProcessor.verifySelection({} as FabricObject, null);

      expect(result).toBeFalsy();
    });

    it('should return falsy if groupId is not present on the first selection', () => {
      const result = annotationSplitProcessor.verifySelection({} as FabricObject, [{} as FabricObject]);

      expect(result).toBeFalsy();
    });

    it('should return falsy if groupId is not present on the second selection', () => {
      const result = annotationSplitProcessor.verifySelection({} as FabricObject, [
        { groupId: '12345' } as FabricObject,
        {} as FabricObject,
      ]);

      expect(result).toBeFalsy();
    });

    it('should return falsy if the groupId is not the same on both selections', () => {
      const result = annotationSplitProcessor.verifySelection({ groupId: '12345' } as FabricObject, [
        { groupId: '12345' } as FabricObject,
        { groupId: '67890' } as FabricObject,
      ]);

      expect(result).toBeFalsy();
      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.splitCannotBeOtherAnnotation'
      );
    });

    it('should return truthy if the groupId is the same on both selections', () => {
      const result = annotationSplitProcessor.verifySelection({ groupId: '12345' } as FabricObject, [
        { groupId: '12345' } as FabricObject,
        { groupId: '12345' } as FabricObject,
      ]);

      expect(result).toBeTruthy();
      expect(toastService.warning).not.toHaveBeenCalled();
    });
  });

  describe('splitConnectedLineAtACirclePoint', () => {
    it('should save two groups of annotations split at the point selected ', () => {
      let uniqueId = 0;
      jest.spyOn(ObjectUtils, 'generateGuid').mockImplementation(() => {
        uniqueId++;
        return 'NEW_GUID_' + uniqueId;
      });

      jest.spyOn(utilities, 'setObjectSpecialStyle').mockReturnValue();
      jest.spyOn(annotationSplitProcessor, 'addCircleToLine').mockReturnValue();
      jest.spyOn(utilities, 'cloneDistinct').mockImplementation((obj) => {
        let result;
        obj.clone((cloned) => {
          result = cloned;
          result.id = ObjectUtils.generateGuid();
        });
        return result;
      });

      const annotationCircle1 = { groupId: '1234', type: 'circle', id: '1' };
      const annotationLine = { groupId: '1234', type: 'line', id: '2' };
      const annotationCircle2 = {
        groupId: '1234',
        type: 'circle',
        id: '3',
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine2 = { groupId: '1234', type: 'line', id: '4' } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle3 = { groupId: '1234', type: 'circle', id: '5' } as FabricLengthTakeoffCircleAnnotation;

      const selectedGroup = [
        annotationCircle1,
        annotationLine,
        annotationCircle2,
        annotationLine2,
        annotationCircle3,
      ] as FabricLengthTakeoffAnnotation[];

      annotationSplitProcessor.splitConnectedLineAtACirclePoint(annotationCircle2, selectedGroup);
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const [savedAnnotations, options] = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(Array.isArray(savedAnnotations)).toBe(true);
      expect(savedAnnotations.map((a) => a.id)).toEqual(['1', '2', 'NEW_GUID_2', '3', '4', '5']);

      const newGroup = savedAnnotations.slice(0, 3);
      const originalGroup = savedAnnotations.slice(3);

      newGroup.forEach((obj) => {
        expect(obj.groupId).toBe('NEW_GUID_1');
        expect(obj.takeoffId).toBeUndefined();
      });
      originalGroup.forEach((obj, idx) => {
        expect(obj.groupId).toBe('1234');
        expect(obj.ordinal).toBe(idx + 1);
      });

      const clonedCircle = newGroup.find((o) => o.id === 'NEW_GUID_2');
      expect(clonedCircle).toBeTruthy();

      expect(options).toEqual(
        expect.objectContaining({
          isNew: false,
          notify: true,
          context: null,
          actionType: ActionType.split,
        })
      );
    });
  });

  describe('splitConnectedLineAtPointOnLine', () => {
    it('should be called by splitAnnotationGroup if groupType is connectedLine, selectedObject is not null and selected split location is a line', () => {
      jest.spyOn(annotationSplitProcessor, 'splitConnectedLineAtPointOnLine').mockReturnValue();

      const annotationCircle1 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine = {
        groupId: '1234',
        type: 'line',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle2 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const group = [annotationCircle1, annotationLine, annotationCircle2];

      const event = {
        objects: [annotationCircle2],
        groups: [group],
        selectedObject: annotationLine,
        canvasClickPoint: { x: 400, y: 400 },
      } as ContextInfo;

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(annotationSplitProcessor.splitConnectedLineAtPointOnLine).toHaveBeenCalledWith(
        annotationLine,
        group,
        event.canvasClickPoint
      );
    });

    it('should call annotationAddPointProcessor.addPointToLine with the correct parameters', () => {
      const annotationCircle1 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine = {
        groupId: '1234',
        type: 'line',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle2 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine2 = {
        groupId: '1234',
        type: 'line',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle3 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;

      const group = [annotationCircle1, annotationLine, annotationCircle2];
      const clickPoint = { x: 400, y: 400 };

      const newGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];
      jest
        .spyOn(annotationAddPointProcessor, 'addPointToLine')
        .mockReturnValue({ group: newGroup, addedPoint: undefined });
      jest.spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint').mockImplementation();

      annotationSplitProcessor.splitConnectedLineAtPointOnLine(annotationLine, group, clickPoint);

      expect(annotationAddPointProcessor.addPointToLine).toHaveBeenCalledWith(group, annotationLine, clickPoint);
    });

    it('should call splitConnectedLineAtACirclePoint with the results of addPointToLine', () => {
      const annotationCircle1 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine = {
        groupId: '1234',
        type: 'line',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle2 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;
      const annotationLine2 = {
        groupId: '1234',
        type: 'line',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffLineAnnotation;
      const annotationCircle3 = {
        groupId: '1234',
        type: 'circle',
        groupType: 'connectedLine',
      } as FabricLengthTakeoffCircleAnnotation;

      const group = [annotationCircle1, annotationLine, annotationCircle2];
      const clickPoint = { x: 400, y: 400 };

      const newGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];
      jest
        .spyOn(annotationAddPointProcessor, 'addPointToLine')
        .mockReturnValue({ group: newGroup, addedPoint: undefined });
      jest.spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint').mockImplementation();

      annotationSplitProcessor.splitConnectedLineAtPointOnLine(annotationLine, group, clickPoint);

      expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(
        annotationCircle2,
        newGroup
      );
    });
  });

  describe('addCircleToLine', () => {
    it('should set the top, left ordinal and adder properties on the new circle and add the circle to the canvas', () => {
      jest.spyOn(annotationSplitProcessor, 'findLocationOnLineCloseToCircle').mockReturnValue(<any>{ x: 20, y: 30 });
      jest.spyOn(utilities, 'connectLineToCircle').mockReturnValue();
      jest.spyOn(utilities, 'recalculateLineFromPoint').mockReturnValue();

      const line = {
        groupId: 'NEW_GROUP_ID',
        type: 'line',
        id: '2',
        ordinal: 5,
        canvas: {
          add(param) {},
        },
      };
      const newCircle = {
        groupId: 'NEW_GROUP_ID',
        type: 'circle',
        id: 'NEW_GUID2',
        ordinal: 0,
        top: 0,
        left: 0,
        adder: 22,
        set(item) {
          this.ordinal = item.ordinal;
          this.top = item.top;
          this.left = item.left;
        },
        setCoords() {},
      };
      jest.spyOn(newCircle, 'setCoords');
      jest.spyOn(line.canvas, 'add');

      annotationSplitProcessor.addCircleToLine(line, newCircle, AttachPoint.end);

      expect(utilities.connectLineToCircle).toHaveBeenCalledWith(line, newCircle, 'end');
      expect(line.canvas.add).toHaveBeenCalledWith(newCircle);
      expect(newCircle).toEqual(
        expect.objectContaining({
          groupId: 'NEW_GROUP_ID',
          type: 'circle',
          id: 'NEW_GUID2',
          ordinal: 6,
          adder: 22,
          top: 30,
          left: 20,
        } as any)
      );
      expect(utilities.recalculateLineFromPoint).toHaveBeenCalledWith(newCircle, annotationObject);
    });
  });

  describe('findLocationOnLineCloseToCircle', () => {
    it('should return the location where the circle should be put', () => {
      const line = {
        id: 'LINE_123',
        rawLength: 479.8338,
        x1: -239.91663302705098,
        x2: 239.91663302705098,
        y1: 0.3638504222536625,
        y2: -0.3638504222536625,
      };
      const newCircle = { id: 'NEW_CIRCLE', radius: 3, strokeWidth: 3 };

      const circleLocation = annotationSplitProcessor.findLocationOnLineCloseToCircle(line, newCircle, AttachPoint.end);

      expect(circleLocation).toEqual(expect.objectContaining({ x: 230.91664304200424, y: -0.3502013054124439 }));
    });

    it('should return the location where the circle should be put when attachpoint is set to start', () => {
      const line = {
        id: 'LINE_123',
        rawLength: 479.8338,
        x1: -239.91663302705098,
        x2: 239.91663302705098,
        y1: 0.3638504222536625,
        y2: -0.3638504222536625,
      };
      const newCircle = { id: 'NEW_CIRCLE', radius: 3, strokeWidth: 3 };

      const circleLocation = annotationSplitProcessor.findLocationOnLineCloseToCircle(
        line,
        newCircle,
        AttachPoint.start
      );

      expect(circleLocation).toEqual(expect.objectContaining({ x: -230.91664304200424, y: 0.3502013054124439 }));
    });
  });

  describe('deactivateSplitMode()', () => {
    beforeEach(() => {
      boolSignal.set(true);
    });
    it('should call pendingSelectionManager.cancelSelection and unsubscribe from the annotationsSelected observable and split process should be deactivated', fakeAsync(() => {
      annotationSplitProcessor.subscription = new Subscription();
      boolSignal.set(false);

      jest.spyOn(annotationSplitProcessor.subscription, 'unsubscribe');

      TestBed.tick();

      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
      expect(annotationSplitProcessor.subscription.unsubscribe).toHaveBeenCalled();
    }));

    it('should delete the temporary point if one exists, reset the selection and reset temporary point object to null', fakeAsync(() => {
      const point = { groupId: '1234' };
      annotationSplitProcessor.temporaryPoint = point;
      jest.spyOn(annotationDeleteProcessor, 'deleteObject');
      jest.spyOn(utilities, 'clearSelection');
      jest.spyOn(utilities, 'selectObjectsByGroup');

      boolSignal.set(false);

      TestBed.tick();

      expect(annotationDeleteProcessor.deleteObject).toHaveBeenCalledWith(point);
      expect(utilities.clearSelection).toHaveBeenCalled();
      expect(utilities.selectObjectsByGroup).toHaveBeenCalledWith(point.groupId);
      expect(annotationSplitProcessor.temporaryPoint).toBeNull();
    }));
  });

  describe('ngOnDestroy()', () => {
    it('should call unsubscribe.next', () => {
      annotationSplitProcessor.unsubscribe = new Subject();

      jest.spyOn(annotationSplitProcessor.unsubscribe, 'next');
      annotationSplitProcessor.ngOnDestroy();

      expect(annotationSplitProcessor.unsubscribe.next).toHaveBeenCalled();
    });
  });
});
