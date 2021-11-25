import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, AnnotationSerializer, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer, { SaveType } from './data-serializer';
import {AnnotationSplitProcessor} from './annotation-split.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';

describe('AnnotationSplitProcessor', () => {
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let dataSerializer: DataSerializer;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationSplitProcessor = TestBed.configureTestingModule({
      providers: [
        {
          provide: DataSerializer,
          useValue: dataSerializer,
        },
      ],
    }).inject(AnnotationSplitProcessor);
  });

  describe('splitAnnotationGroup()', () => {
    beforeEach(() => {
    });

    it('should not save the objects if event is null', () => {
      annotationSplitProcessor.splitAnnotationGroup(null)

      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is null', () => {
      annotationSplitProcessor.splitAnnotationGroup({})

      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is empty', () => {
      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
      annotationSplitProcessor.splitAnnotationGroup({objects: []})

      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if the pointer location is null', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => null);
     
      annotationSplitProcessor.splitAnnotationGroup({objects: [{id:"1234"}]});

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if no annotations were denoted as part of the split null check ', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});

      const event = {
        objects: [{id:"1234"}],
        group: null 
      }
     
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if no annotations were denoted as part of the split', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});

      const event = {
        objects: [{id:"1234"}],
        group: [] 
      }
     
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });


    it('should not save the objects if no NEW annotations were denoted as part of the split', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});

      const annotation = {groupId:"1234"}
      const event = {
        objects: [annotation],
        group: [annotation] 
      }
     
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should save the objects if NEW annotations were denoted as part of the split', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});
      spyOn(ObjectUtils, 'generateGuid').and.returnValue("NEW_GUID");      

      const annotation = {groupId:"1234"}
      const event = {
        objects: [annotation],
        group: [{id:"1234", groupId:undefined, takeoffId: "123"}] 
      }
     
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
      expect(dataSerializer.saveObjectsAsTransaction).toHaveBeenCalledWith(
        [annotation,{id:"1234", groupId:"NEW_GUID"}],
        { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    });

   
  });

  
});
