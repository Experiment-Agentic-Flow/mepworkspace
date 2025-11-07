import { signal } from '@angular/core';
import { fakeAsync, TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricObject, FabricObjectWith } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AttachPoint } from '../models/attach-point';
import { AnnotationMergeProcessor } from './annotation-merge.processor';
import AnnotationSaveProcessor from './annotation-save-processor';
import { ObjectFactory } from './object-factory';
import { PendingSelectionManager } from './pending-selection.manager';
import Selector from './selector';
import Utilities from './utilities';

describe('AnnotationMergeProcessor', () => {
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let utilities: Utilities;
  let annotationObjectInfo: AnnotationObjectInfo;
  let objectFactory: ObjectFactory;
  let pendingSelectionManager: PendingSelectionManager;
  let toastService: ToastService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let boolSignal = signal(undefined);

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.getActiveProperties as jest.Mock).mockReturnValue({
      userId: 'user-id',
      userName: 'User Name',
      drawingId: 'drawing-id',
      isIsometric: false,
      subJobId: 'sub-job-id',
    });

    pendingSelectionManager = MockService(PendingSelectionManager, {
      annotationsSelected$: new Subject<{ firstItemSelected: any; secondItemSelected: any }>(),
    });
    spyOnAllFunctions(pendingSelectionManager);

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get mergeMode() {
        return boolSignal;
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationMergeProcessor = TestBed.configureTestingModule({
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
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: PendingSelectionManager, useValue: pendingSelectionManager },
        { provide: ToastService, useValue: toastService },
        { provide: Utilities, useValue: utilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    }).inject(AnnotationMergeProcessor);
  });

  describe('startMerge()', () => {
    beforeEach(() => {});

    it('should call startSelection on the pendingSelectionManager passing the selectedItem', () => {
      annotationMergeProcessor.startMerge({ id: '123456' } as FabricObject);

      expect(pendingSelectionManager.startSelection).toHaveBeenCalledWith({
        firstItemSelected: { id: '123456' } as FabricObject,
        verifySelectionCallback: expect.any(Function),
      });
    });

    it('should subscribe to pendingSelectionManager.annotationSelected$ and call mergeGroupsFromObjects when the next value is emitted', () => {
      jest.spyOn(annotationMergeProcessor, 'mergeGroupsFromObjects').mockImplementation((first, second) => {
        return;
      });

      annotationMergeProcessor.startMerge({ id: '123456' } as FabricObject);

      expect(annotationMergeProcessor.mergeGroupsFromObjects).not.toHaveBeenCalled();
      pendingSelectionManager.annotationsSelected$.next({ firstItemSelected: 'item1', secondItemSelected: 'item2' });
      expect(annotationMergeProcessor.mergeGroupsFromObjects).toHaveBeenCalledWith('item1', 'item2');
    });
  });

  describe('verifySelection()', () => {
    it('should return false if the selections are null', () => {
      const result = annotationMergeProcessor.verifySelection({ id: '123456' } as FabricObject, null);

      expect(result).toEqual(false);
    });

    it('should return false if the selections are less than 1', () => {
      const result = annotationMergeProcessor.verifySelection({ id: '123456' } as FabricObject, []);

      expect(result).toEqual(false);
    });

    it('should return false if the selections do not have a groupId', () => {
      const result = annotationMergeProcessor.verifySelection({ id: '123456' } as FabricObject, [
        { id: 'abc' } as FabricObject,
      ]);

      expect(result).toEqual(false);
    });

    it('should return false if the selections are not in the same group', () => {
      const result = annotationMergeProcessor.verifySelection({ id: '123456', groupId: 'group1' } as FabricObject, [
        { id: 'abc', groupId: 'group2' } as FabricObject,
        { id: 'def', groupId: 'group3' } as FabricObject,
      ]);

      expect(result).toEqual(false);
      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.selection.onlyPointsFromSameGroup'
      );
    });

    it('should return true if the selections are in the same group', () => {
      const result = annotationMergeProcessor.verifySelection({ id: '123456', groupId: 'group1' } as FabricObject, [
        { id: 'abc', groupId: 'group1' } as FabricObject,
      ]);

      expect(result).toEqual(true);
      expect(toastService.warning).not.toHaveBeenCalled();
    });
  });

  describe('endMerge()', () => {
    beforeEach(() => {
      boolSignal.set(true);
    });
    it('should call pendingSelectionManager.cancelSelection and unsubscribe from the annotationsSelected observable', fakeAsync(() => {
      annotationMergeProcessor.startMerge({ id: '123456' } as FabricObject);
      jest.spyOn(annotationMergeProcessor.annotationsSelectedSubscription, 'unsubscribe');

      boolSignal.set(false);

      TestBed.tick();

      expect(annotationMergeProcessor.annotationsSelectedSubscription).toBeDefined();
      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
      expect(annotationMergeProcessor.annotationsSelectedSubscription.unsubscribe).toHaveBeenCalled();
    }));
  });

  describe('isMergeSelectionValid()', () => {
    it('should return false if the first group is null', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(null, [{ id: 'group2' }]);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the first group is an empty array', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([], [{ id: 'group2' }]);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group is null', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([{ id: 'group1' }], null);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group is an empty array', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([{ id: 'group1' }], []);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the first groups groupId is the same as the second groups groupId', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1' }],
        [{ id: 'group2', groupId: 'test1' }]
      );

      expect(mergeValid).toEqual(false);
    });

    it('should create warning toast with message if the first groups groupId is the same as the second groups groupId', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1' }],
        [{ id: 'group2', groupId: 'test1' }]
      );

      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.cannotBeSelf'
      );
    });

    it('should create warning toast and return false if verifying pointGroup against connectedLine', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', groupType: AnnotationGroupType.manualCountTakeoff }],
        [{ id: 'group2', groupId: 'test2', groupType: AnnotationGroupType.lengthTakeoff }]
      );

      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.mustBeSameType'
      );
      expect(mergeValid).toEqual(false);
    });

    it('should return true if verifying pointGroup against searchResults', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', groupType: AnnotationGroupType.manualCountTakeoff }],
        [{ id: 'group2', groupId: 'test2', groupType: AnnotationGroupType.autoCountTakeoff }]
      );

      expect(toastService.warning).not.toHaveBeenCalled();
      expect(mergeValid).toEqual(true);
    });

    it('should create warning toast with message if both the groups that are selected is linked annotations', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', takeoffId: '1' }],
        [{ id: 'group2', groupId: 'test2', takeoffId: '2' }]
      );

      expect(toastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.canvas.toast.warning.cannotBothBeLinked'
      );
    });

    it('should return false if the first group selected does not support the merge', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockImplementation((group) => {
        return group.id === 'group2';
      });

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', groupType: AnnotationGroupType.manualCountTakeoff }],
        [{ id: 'group2', groupId: 'test2', groupType: AnnotationGroupType.manualCountTakeoff }]
      );

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group selected does not support the merge', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockImplementation((group) => {
        return group.id === 'group1';
      });

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', groupType: AnnotationGroupType.manualCountTakeoff }],
        [{ id: 'group2', groupId: 'test2', groupType: AnnotationGroupType.manualCountTakeoff }]
      );

      expect(mergeValid).toEqual(false);
    });

    it('should return true a both groups are valid', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(
        [{ id: 'group1', groupId: 'test1', groupType: AnnotationGroupType.manualCountTakeoff }],
        [{ id: 'group2', groupId: 'test2', groupType: AnnotationGroupType.manualCountTakeoff }]
      );

      expect(mergeValid).toEqual(true);
    });
  });

  describe('mergeGroupsFromObjects()', () => {
    beforeEach(() => {
      jest.spyOn(Selector, 'getObjectGroup').mockClear();
    });

    it('should get the object group of the first and second item selected, check they are valid and call mergeGroups if the groupType is a pointGroup ', () => {
      jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        if (groupId === 'group1') {
          return [{ id: 'group1' }] as FabricObjectWith<'groupId'>[];
        }
        if (groupId === 'group2') {
          return [{ id: 'group2' }] as FabricObjectWith<'groupId'>[];
        }
        return null;
      });
      jest.spyOn(annotationMergeProcessor, 'isMergeSelectionValid').mockReturnValue(true);
      jest.spyOn(annotationMergeProcessor, 'mergeGroups').mockReturnValue();
      annotationMergeProcessor.annotationsSelectedSubscription = { unsubscribe: function () {} };

      annotationMergeProcessor.mergeGroupsFromObjects(
        { groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'group1' },
        { groupId: 'group2' }
      );

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith(
        [{ id: 'group1' }],
        [{ id: 'group2' }]
      );
      expect(annotationMergeProcessor.mergeGroups).toHaveBeenCalledWith([{ id: 'group1' }], [{ id: 'group2' }]);
    });

    it('should not call mergeGroups if the groups are not valid ', () => {
      jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        if (groupId === 'group1') {
          return [{ id: 'group1' }] as FabricObjectWith<'groupId'>[];
        }
        if (groupId === 'group2') {
          return [{ id: 'group2' }] as FabricObjectWith<'groupId'>[];
        }
        return null;
      });
      jest.spyOn(annotationMergeProcessor, 'isMergeSelectionValid').mockReturnValue(false);
      jest.spyOn(annotationMergeProcessor, 'mergeGroups').mockReturnValue();

      annotationMergeProcessor.mergeGroupsFromObjects(
        { groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'group1' },
        { groupId: 'group2' }
      );

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith(
        [{ id: 'group1' }],
        [{ id: 'group2' }]
      );
      expect(annotationMergeProcessor.mergeGroups).not.toHaveBeenCalled();
    });

    it('should not call mergeGroups if the groups are null are not valid ', () => {
      jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        if (groupId === 'group1') {
          return <any>{ id: 'group1' };
        } else if (groupId === 'group2') {
          return <any>{ id: 'group2' };
        }
        return null;
      });
      jest.spyOn(annotationMergeProcessor, 'isMergeSelectionValid').mockReturnValue(false);
      jest.spyOn(annotationMergeProcessor, 'mergeGroups').mockReturnValue();

      annotationMergeProcessor.mergeGroupsFromObjects(null, null);

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith(null, null);
      expect(annotationMergeProcessor.mergeGroups).not.toHaveBeenCalled();
    });

    it('should call endMerge', async () => {
      jest.useFakeTimers();
      jest.spyOn(annotationMergeProcessor, 'mergeGroups').mockImplementation();
      jest.spyOn(annotationMergeProcessor, 'isMergeSelectionValid').mockReturnValue(true);

      annotationMergeProcessor.startMerge({ id: '123456' } as FabricObject);
      jest.spyOn(annotationMergeProcessor.annotationsSelectedSubscription, 'unsubscribe');

      annotationMergeProcessor.mergeGroupsFromObjects(
        { groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'group1' },
        { groupId: 'group2' }
      );

      await jest.runAllTimersAsync();

      expect(annotationMergeProcessor.annotationsSelectedSubscription).toBeDefined();
      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setMergeMode).toHaveBeenCalledWith(false);
      jest.useRealTimers();
    });
  });

  describe('mergeGroups()', () => {
    it(`should call annotationSaveProcessor.saveAnnotationGroups passing in 2 save objects for the annotation group to be saved and the annotation group to be deleted
      and save the merged group id so it can be selected after the merged group has been saved`, () => {
      const firstGroupSelected = [
        { id: 'item1', groupId: 'group1', ordinal: 1, set() {} },
        { id: 'item2', groupId: 'group1', ordinal: 2, set() {} },
        { id: 'item3', groupId: 'group1', ordinal: 3, set() {} },
      ];
      const secondGroupSelected = [
        { id: 'item4', groupId: 'group2', ordinal: 1, set() {} },
        { id: 'item5', groupId: 'group2', ordinal: 2, set() {} },
        { id: 'item6', groupId: 'group2', ordinal: 3, set() {} },
      ];

      annotationMergeProcessor.mergeGroups(firstGroupSelected, secondGroupSelected);
      expect(annotationSaveProcessor.persistAnnotationObjects).toHaveBeenCalledTimes(1);
      const [mergedGroup, deletedGroupIds, options] = (annotationSaveProcessor.persistAnnotationObjects as jest.Mock)
        .mock.calls[0];
      expect(mergedGroup.map((o) => o.id)).toEqual(['item1', 'item2', 'item3', 'item4', 'item5', 'item6']);
      expect(mergedGroup.map((o) => o.ordinal)).toEqual([1, 2, 3, 5, 6, 7]);
      expect(deletedGroupIds).toEqual(['group2']);
      expect(options).toEqual(
        expect.objectContaining({
          actionType: ActionType.merge,
          isNew: false,
          notify: true,
          context: null,
        })
      );
    });

    it('should connect a new Line To the last point on the first group and the first point on the second group if the group type is a connected line', () => {
      utilities.cloneDistinct = jest.fn().mockReturnValue({
        id: 'itemClone',
        groupId: 'group1',
        ordinal: 2,
        set() {},
        groupType: AnnotationGroupType.lengthTakeoff,
        type: 'line',
        counted: true,
        totalIsoLength: 5,
      });
      const recalculateLineFromPointSpy = jest.spyOn(utilities, 'recalculateLineFromPoint').mockReturnValue();

      const firstGroupSelected = [
        {
          id: 'item1',
          groupId: 'group1',
          ordinal: 1,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
        {
          id: 'item2',
          groupId: 'group1',
          ordinal: 2,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
          counted: true,
          totalIsoLength: 5,
        },
        {
          id: 'item3',
          groupId: 'group1',
          ordinal: 3,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
          canvas: {
            add(annotation) {},
          },
        },
      ];

      const canvasSpy = jest.spyOn(firstGroupSelected[2].canvas, 'add');
      const secondGroupSelected = [
        {
          id: 'item4',
          groupId: 'group2',
          ordinal: 1,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
        {
          id: 'item5',
          groupId: 'group2',
          ordinal: 2,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
        },
        {
          id: 'item6',
          groupId: 'group2',
          ordinal: 3,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
      ];

      annotationMergeProcessor.mergeGroups(firstGroupSelected, secondGroupSelected);

      expect(canvasSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'itemClone', groupId: 'group1', ordinal: 4 })
      );
      expect(utilities.cloneDistinct).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'item2',
          groupId: 'group1',
          ordinal: 2,
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
          counted: true,
          totalIsoLength: 5,
        })
      );
      expect(utilities.connectLineToCircle).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'itemClone',
          groupId: 'group1',
          ordinal: 4,
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
          counted: false,
          totalIsoLength: 0,
        }),
        expect.objectContaining({ id: 'item3', groupId: 'group1', ordinal: 3 }),
        AttachPoint.start
      );
      expect(recalculateLineFromPointSpy).toHaveBeenCalledTimes(2);
      expect(recalculateLineFromPointSpy.mock.calls[0][0]).toEqual(
        expect.objectContaining({ id: 'item3', groupId: 'group1', ordinal: 3 })
      );

      expect(recalculateLineFromPointSpy.mock.calls[1][0]).toEqual(
        expect.objectContaining({ id: 'item4', ordinal: 5 })
      );

      expect(annotationSaveProcessor.persistAnnotationObjects).toHaveBeenCalledTimes(1);
      const callArgs = (annotationSaveProcessor.persistAnnotationObjects as jest.Mock).mock.calls[0];
      const [mergedGroup, deletedGroupIds, options] = callArgs;

      expect(Array.isArray(mergedGroup)).toBe(true);
      expect(mergedGroup).toHaveLength(7);
      expect(mergedGroup.map((o) => o.id)).toEqual(['item1', 'item2', 'item3', 'itemClone', 'item4', 'item5', 'item6']);

      expect(mergedGroup.map((o) => o.ordinal)).toEqual([1, 2, 3, 4, 5, 6, 7]);

      const newLine = mergedGroup[3];
      expect(newLine).toEqual(
        expect.objectContaining({
          id: 'itemClone',
          groupId: 'group1',
          ordinal: 4,
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
          counted: false,
          totalIsoLength: 0,
        })
      );

      expect(deletedGroupIds).toEqual(['group2']);
      expect(options).toEqual(
        expect.objectContaining({
          actionType: ActionType.merge,
          isNew: false,
          notify: true,
          context: null,
        })
      );
    });

    it('should delete the start group if the end group is the linked one', () => {
      const obj1 = {
        id: 'id-1',
        groupId: 'gid-1',
        groupType: AnnotationGroupType.manualCountTakeoff,
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };
      const obj2 = {
        id: 'id-2',
        groupId: 'gid-2',
        groupType: AnnotationGroupType.manualCountTakeoff,
        takeoffId: 'tid-2',
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };

      annotationMergeProcessor.mergeGroups([obj1], [obj2]);
      expect(annotationSaveProcessor.persistAnnotationObjects).toHaveBeenCalledTimes(1);
      const [mergedGroup, deletedGroupIds, options] = (annotationSaveProcessor.persistAnnotationObjects as jest.Mock)
        .mock.calls[0];
      expect(mergedGroup).toHaveLength(2);
      expect(mergedGroup[0]).toEqual(expect.objectContaining({ id: 'id-1', groupId: 'gid-2', takeoffId: 'tid-2' }));
      expect(mergedGroup[1]).toEqual(expect.objectContaining({ id: 'id-2', groupId: 'gid-2', takeoffId: 'tid-2' }));
      expect(deletedGroupIds).toEqual(['gid-1']);
      expect(options).toEqual(
        expect.objectContaining({
          actionType: ActionType.merge,
          isNew: false,
          notify: true,
          context: null,
        })
      );
    });

    it('should not add the new line to the canvas layer on the last point of the start group if canvas is null', () => {
      utilities.cloneDistinct = jest.fn().mockReturnValue({
        id: 'itemClone',
        groupId: 'group1',
        ordinal: 2,
        set() {},
        groupType: AnnotationGroupType.lengthTakeoff,
        type: 'line',
        counted: true,
        totalIsoLength: 5,
      });

      const firstGroupSelected = [
        {
          id: 'item1',
          groupId: 'group1',
          ordinal: 1,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
        {
          id: 'item2',
          groupId: 'group1',
          ordinal: 2,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
          counted: true,
          totalIsoLength: 5,
        },
        {
          id: 'item3',
          groupId: 'group1',
          ordinal: 3,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
          canvas: {
            add() {},
          },
        },
      ];
      const secondGroupSelected = [
        {
          id: 'item4',
          groupId: 'group2',
          ordinal: 1,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
        {
          id: 'item5',
          groupId: 'group2',
          ordinal: 2,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'line',
        },
        {
          id: 'item6',
          groupId: 'group2',
          ordinal: 3,
          set() {},
          groupType: AnnotationGroupType.lengthTakeoff,
          type: 'circle',
        },
      ];

      const canvasSpy = jest.spyOn(firstGroupSelected[2].canvas, 'add');

      firstGroupSelected[2].canvas = null;

      annotationMergeProcessor.mergeGroups(firstGroupSelected, secondGroupSelected);

      expect(canvasSpy).not.toHaveBeenCalled();
    });

    it('should have a consistent group type when merging pointGroup to searchResults', () => {
      const obj1 = {
        id: 'id-1',
        groupId: 'gid-1',
        groupType: AnnotationGroupType.manualCountTakeoff,
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };
      const obj2 = {
        id: 'id-2',
        groupId: 'gid-2',
        groupType: AnnotationGroupType.autoCountTakeoff,
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };

      annotationMergeProcessor.mergeGroups([obj1], [obj2]);

      const saveObjects = jest.spyOn(annotationSaveProcessor, 'persistAnnotationObjects').mock.lastCall[0];

      expect(saveObjects[0].groupType).toBe(AnnotationGroupType.manualCountTakeoff);
      expect(saveObjects[1].groupType).toBe(AnnotationGroupType.manualCountTakeoff);
    });

    it('should have a consistent group properties', () => {
      const obj1 = {
        id: 'id-1',
        groupId: 'gid-1',
        groupType: AnnotationGroupType.manualCountTakeoff,
        description: 'description 1',
        industry: 'industry-1',
        layer: 'layer-1',
        layerId: 'layerId-1',
        locked: true,
        opacity: 0.8,
        subJobId: 'subJob-1',
        takeoffId: 'takeoffId-1',
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };
      const obj2 = {
        id: 'id-2',
        groupId: 'gid-2',
        groupType: AnnotationGroupType.manualCountTakeoff,
        description: 'description 2',
        industry: 'industry-2',
        layer: 'layer-2',
        layerId: 'layerId-2',
        locked: false,
        opacity: 0.6,
        subJobId: 'subJob-2',
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };

      annotationMergeProcessor.mergeGroups([obj1], [obj2]);

      const saveObjects = jest.spyOn(annotationSaveProcessor, 'persistAnnotationObjects').mock.lastCall[0] as any;

      [saveObjects[0], saveObjects[1]].forEach((obj) => {
        expect(obj.description).toBe('description 1');
        expect(obj.industry).toBe('industry-1');
        expect(obj.layer).toBe('layer-1');
        expect(obj.layerId).toBe('layerId-1');
        expect(obj.locked).toBe(true);
        expect(obj.opacity).toBe(0.8);
        expect(obj.subJobId).toBe('subJob-1');
        expect(obj.takeoffId).toBe('takeoffId-1');
      });
    });

    it('should keep customDescription from the source group if present', () => {
      const obj1 = {
        id: 'id-1',
        groupId: 'gid-1',
        groupType: AnnotationGroupType.manualCountTakeoff,
        customDescription: 'Custom Desc 1',
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };
      const obj2 = {
        id: 'id-2',
        groupId: 'gid-2',
        groupType: AnnotationGroupType.manualCountTakeoff,
        customDescription: undefined,
        set: function (args) {
          Object.assign(this, args);
          return this;
        },
      };

      annotationMergeProcessor.mergeGroups([obj1], [obj2]);

      const saveObjects = jest.spyOn(annotationSaveProcessor, 'persistAnnotationObjects').mock.lastCall[0] as any;

      [saveObjects[0], saveObjects[1]].forEach((obj) => {
        expect(obj.customDescription).toBe('Custom Desc 1');
      });
    });
  });
});
