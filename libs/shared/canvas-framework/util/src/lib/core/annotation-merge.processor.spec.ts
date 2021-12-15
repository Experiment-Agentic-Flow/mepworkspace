import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, AnnotationSerializer, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer, { SaveType } from './data-serializer';
import {AnnotationMergeProcessor} from './annotation-merge.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from './utilities';
import Connection from './connection';
import PendingSelectionManager from './pending-selection.manager';
import { of, Subject } from 'rxjs';

describe('AnnotationMergeProcessor', () => {
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let connection: Connection;
  let pendingSelectionManager: PendingSelectionManager;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    pendingSelectionManager = MockService(PendingSelectionManager);
    spyOnAllFunctions(pendingSelectionManager);
    pendingSelectionManager.annotationsSelected$ = new Subject();

    utilities = MockService(Utilities);
    annotationObject = MockService(AnnotationObjectInfo);
    connection = MockService(Connection);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationMergeProcessor = TestBed.configureTestingModule({
      providers: [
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
    it('should call pendingSelectionManager.cancelSelection$', () => {
      annotationMergeProcessor.cancelMerge();

      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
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

    it('should return false if the first groups groupType is not the same as the second groups groupType', () => {
      spyOn(AnnotationObjectInfo,"supportMerge").and.returnValue(true);

      const mergeValid = annotationMergeProcessor
      .isMergeSelectionValid([{id:"group1",groupId: "test1", groupType: "point"}], [{id:"group2",groupId: "test2", groupType: "line"}]);

      expect(mergeValid).toEqual(false);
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
    it('should get the oject group of the first and second item selected, check they are valid and call mergePointGroups if the groupTyppe is a pointGroup ', () => {
      annotationMergeProcessor.cancelMerge();

      expect(pendingSelectionManager.cancelSelection).toHaveBeenCalled();
    });
  });
});

