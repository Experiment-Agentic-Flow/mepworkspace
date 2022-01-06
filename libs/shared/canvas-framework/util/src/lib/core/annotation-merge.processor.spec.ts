import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import DataSerializer from './data-serializer';
import {AnnotationMergeProcessor} from './annotation-merge.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from './utilities';
import PendingSelectionManager from './pending-selection.manager';
import { Subject } from 'rxjs';
import Selector from './selector';
import { ActionType } from '@hcworkspace/shared/annotations/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

describe('AnnotationMergeProcessor', () => {
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let pendingSelectionManager: PendingSelectionManager;
  let toastService: ToastService;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    pendingSelectionManager = MockService(PendingSelectionManager);
    spyOnAllFunctions(pendingSelectionManager);
    pendingSelectionManager.annotationsSelected$ = new Subject();

    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);
    utilities = MockService(Utilities);
    annotationObject = MockService(AnnotationObjectInfo);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationMergeProcessor = TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: Utilities, useValue: utilities },
        { provide: AnnotationObjectInfo, useValue: annotationObject },
        { provide: PendingSelectionManager, useValue: pendingSelectionManager }
      ],
    }).inject(AnnotationMergeProcessor);
  });

  describe('startMerge()', () => {
    beforeEach(() => {
    });

    it('should call startSelection on the pendingSelectionManager passing the selectedItem', () => {
      annotationMergeProcessor.startMerge({id:"123456"})

      expect(pendingSelectionManager.startSelection).toHaveBeenCalledWith({id:"123456"})
    });

    it('should subscribe to pendingSelectionManager.annotationSelected$ and call mergeAnnotationGroups when the next value is emitted', () => {
      spyOn(annotationMergeProcessor,"mergeAnnotationGroups").and.callFake((first,second) => {return});

      annotationMergeProcessor.startMerge({id:"123456"})

      expect(annotationMergeProcessor.mergeAnnotationGroups).not.toHaveBeenCalled();
      pendingSelectionManager.annotationsSelected$.next({firstItemSelected: "item1", secondItemSelected: "item2"});
      expect(annotationMergeProcessor.mergeAnnotationGroups).toHaveBeenCalledWith("item1","item2");
    });

  });

  describe('cancelMerge()', () => {
    it('should call pendingSelectionManager.cancelSelection and unsubscribe from the annotationsSelected observable', () => {
      annotationMergeProcessor.startMerge({id:"123456"});

      const observers = pendingSelectionManager.annotationsSelected$.observers.length;
      annotationMergeProcessor.cancelMerge();

      expect(observers).toBe(1);
      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
      expect(pendingSelectionManager.annotationsSelected$.observers).toBeNull();
    });
  });

  describe('isMergeSelectionValid()', () => {
    it('should return false if the first group is null', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid(null, {id:"group2"});

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the first group is an empty array', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([], {id:"group2"});

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group is null', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([{id:"group1"}], null);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group is an empty array', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([{id:"group1"}], []);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the first groups groupId is the same as the second groups groupId', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor.isMergeSelectionValid([{id:"group1",groupId: "test1"}], [{id:"group2",groupId: "test1"}]);

      expect(mergeValid).toEqual(false);
    });

    it('should create warning toast with message if the first groups groupId is the same as the second groups groupId', () => {
      const toastMock = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastMock, 'warning');
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      annotationMergeProcessor.isMergeSelectionValid([{id:"group1",groupId: "test1"}], [{id:"group2",groupId: "test1"}]);

      expect(toastSpy).toHaveBeenCalledWith('en.canvas.toast.warning.cannotBeSelf');
    });

    it('should return false if the first groups groupType is not the same as the second groups groupType', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor
      .isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "line"}]);

      expect(mergeValid).toEqual(false);
    });

    it('should create warning toast with message if the first groups groupType is not the same as the second groups groupType', () => {
      const toastMock = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastMock, 'warning');
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      annotationMergeProcessor.isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "line"}]);

      expect(toastSpy).toHaveBeenCalledWith('en.canvas.toast.warning.cannotBeSameType');
    });

    it('should return false if the first group selected doesnt support the merge', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.callFake((group) => {return group.id === "group2"});

      const mergeValid = annotationMergeProcessor
      .isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "point"}]);

      expect(mergeValid).toEqual(false);
    });

    it('should return false if the second group selected doesnt support the merge', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.callFake((group) => {return group.id === "group1"});

      const mergeValid = annotationMergeProcessor
      .isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "point"}]);

      expect(mergeValid).toEqual(false);
    });

    it('should return true a both groups are valid', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor
      .isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "point"}]);

      expect(mergeValid).toEqual(true);
    });
  });

  describe('mergeAnnotationGroups()', () => {
    it('should get the oject group of the first and second item selected, check they are valid and call mergePointGroups if the groupType is a pointGroup ', () => {
      spyOn(Selector, "getObjectGroup").and.callFake((groupId) =>
      {
        if (groupId === "group1"){
          return <any>{id: "group1"}
        }
        else if (groupId === "group2"){
          return <any>{id: "group2"}
        }
        return null;
      });
      spyOn(annotationMergeProcessor, "isMergeSelectionValid").and.returnValue(true);
      spyOn(annotationMergeProcessor,"mergePointGroups").and.returnValue();

      annotationMergeProcessor.mergeAnnotationGroups({groupType: "pointGroup", groupId: "group1"}, {groupId: "group2"})

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith({id: "group1"},{id: "group2"});
      expect(annotationMergeProcessor.mergePointGroups).toHaveBeenCalledWith({id: "group1"},{id: "group2"});
    });

    it('should not call mergePointGroups if the groups arent valid ', () => {
      spyOn(Selector, "getObjectGroup").and.callFake((groupId) =>
      {
        if (groupId === "group1"){
          return <any>{id: "group1"}
        }
        else if (groupId === "group2"){
          return <any>{id: "group2"}
        }
        return null;
      });
      spyOn(annotationMergeProcessor, "isMergeSelectionValid").and.returnValue(false);
      spyOn(annotationMergeProcessor,"mergePointGroups").and.returnValue();

      annotationMergeProcessor.mergeAnnotationGroups({groupType: "pointGroup", groupId: "group1"}, {groupId: "group2"})

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith({id: "group1"},{id: "group2"});
      expect(annotationMergeProcessor.mergePointGroups).not.toHaveBeenCalled();
    });

    it('should not call mergePointGroups if the first selected item is not a pointGroup', () => {
      spyOn(Selector, "getObjectGroup").and.callFake((groupId) =>
      {
        if (groupId === "group1"){
          return <any>{id: "group1"}
        }
        else if (groupId === "group2"){
          return <any>{id: "group2"}
        }
        return null;
      });
      spyOn(annotationMergeProcessor, "isMergeSelectionValid").and.returnValue(true);
      spyOn(annotationMergeProcessor,"mergePointGroups").and.returnValue();

      annotationMergeProcessor.mergeAnnotationGroups({groupType: "line", groupId: "group1"}, {groupId: "group2"})

      expect(Selector.getObjectGroup).toHaveBeenCalledTimes(2);
      expect(annotationMergeProcessor.isMergeSelectionValid).toHaveBeenCalledWith({id: "group1"},{id: "group2"});
      expect(annotationMergeProcessor.mergePointGroups).not.toHaveBeenCalled();
    });
  });

  describe('mergePointGroups()', () => {
    it('should call dataSerializer.saveAnnotationGroups passing in 2 save objects for the annotation group to be saved and the annotation group to be deleted', () => {
      const firstGroupSelected = [
        {id: "item1", groupId: "group1", ordinal: 1, set(){}},
        {id: "item2", groupId: "group1", ordinal: 2, set(){}},
        {id: "item3", groupId: "group1", ordinal: 3, set(){}},
      ];
      const secondGroupSelected = [
        {id: "item4", groupId: "group2", ordinal: 1, set(){}},
        {id: "item5", groupId: "group2", ordinal: 2,set(){}},
        {id: "item6", groupId: "group2", ordinal: 3,set(){}},
      ];

      const expectedSaveObjects = [
        {
          group: [
            jasmine.objectContaining({id: "item1", groupId: "group1", ordinal: 1}),
            jasmine.objectContaining({id: "item2", groupId: "group1", ordinal: 2}),
            jasmine.objectContaining({id: "item3", groupId: "group1", ordinal: 3}),
            jasmine.objectContaining({id: "item4", ordinal: 5}),
            jasmine.objectContaining({id: "item5", ordinal: 6}),
            jasmine.objectContaining({id: "item6", ordinal: 7})
          ],
          crudOperation: "save"
        },
        { group: [ {groupId: "group2"}], crudOperation: "delete" }
      ]

      annotationMergeProcessor.mergePointGroups(firstGroupSelected,secondGroupSelected);

      expect(dataSerializer.saveAnnotationGroups)
        .toHaveBeenCalledWith(expectedSaveObjects,{ isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.merge });
    });
  });
});

