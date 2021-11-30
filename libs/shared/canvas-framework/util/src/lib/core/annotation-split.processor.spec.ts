import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, AnnotationSerializer, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer, { SaveType } from './data-serializer';
import {AnnotationSplitProcessor} from './annotation-split.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from './utilities';
import Connection from './connection';

describe('AnnotationSplitProcessor', () => {
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let connection: Connection;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    annotationObject = MockService(AnnotationObjectInfo);
    connection = MockService(Connection);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationSplitProcessor = TestBed.configureTestingModule({
      providers: [
        {
          provide: DataSerializer,
          useValue: dataSerializer,
        },
        {
          provide: Utilities,
          useValue: utilities,
        },
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObject,
        },
        {
          provide: Connection,
          useValue: connection,
        }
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

    describe('splitPointGroup', () => {
      it('should save the objects if NEW annotations were denoted as part of the split and is a group of points', () => {
        (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});
        spyOn(ObjectUtils, 'generateGuid').and.returnValue("NEW_GUID");      
  
        const annotation = {id:"456", groupId:"1234", takeoffId: "123"}
        const event = {
          objects: [annotation],
          group: [{id:"1234", groupId:"1234", takeoffId: "123"},annotation] 
        }
       
        annotationSplitProcessor.splitAnnotationGroup(event);
  
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
        expect(dataSerializer.saveObjectsAsTransaction).toHaveBeenCalledWith(
          [annotation,{id:"1234", groupId:"NEW_GUID"}],
          { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
      });
    });

    describe('split Connected Line At A Point', () => {
      it('should call splitConnectedLineAtACirclePoint if groupType is connectedLine and selected split location is a point', () => {
        (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});
        spyOn(ObjectUtils, 'generateGuid').and.returnValue("NEW_GUID");      

        spyOn(annotationSplitProcessor,"splitConnectedLineAtACirclePoint").and.returnValue();
  
        const annotationCircle1 = {groupId:"1234", type: "circle"}
        const annotationLine = {groupId:"1234", type: "line"}
        const annotationCircle2 = {groupId:"1234", type: "circle"}

        const event = {
          objects: [annotationCircle2],
          group: [{groupType: "connectedLine", annotations: [annotationCircle1,annotationLine, annotationCircle2] }]
        }
       
        annotationSplitProcessor.splitAnnotationGroup(event);
  
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(event);
        expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(annotationCircle2,event.group);
      });
    });
  });
  describe('splitConnectedLineAtACirclePoint', () => {
    it('should save two groups of annotations split at the point selected ', () => {
      let uniqueId = 0;
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});
      spyOn(ObjectUtils, 'generateGuid').and.callFake(() => {
        uniqueId++;
        return "NEW_GUID_" + uniqueId;
      });      


        spyOn(utilities,"setObjectSpecialStyle").and.returnValue();
        spyOn(annotationSplitProcessor,"addCircleToLine").and.returnValue();
  
        const annotationCircle1 = {groupId:"1234", type: "circle", id: "1"};
        const annotationLine = {groupId:"1234", type: "line", id: "2"};
        const annotationCircle2 = {
          groupId:"1234", 
          type: "circle", 
          id: "3",  
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
        };
        const annotationLine2 = {groupId:"1234", type: "line", id: "4"};
        const annotationCircle3 = {groupId:"1234", type: "circle", id: "5"};

        const expectedGroup = [
          jasmine.objectContaining(annotationCircle2),
          annotationLine2,
          annotationCircle3,          
          {groupId:"NEW_GUID_1", type: "circle", id: "1"},
          {groupId:"NEW_GUID_1", type: "line", id: "2"},
          jasmine.objectContaining({groupId:"NEW_GUID_1", type: "circle", id: "NEW_GUID_2"}),
        ]

        const selectedGroup = [annotationCircle1, annotationLine, annotationCircle2,annotationLine2,annotationCircle3] 
         
        annotationSplitProcessor.splitConnectedLineAtACirclePoint(annotationCircle2,selectedGroup);

        expect(dataSerializer.saveObjectsAsTransaction).toHaveBeenCalledWith(expectedGroup, { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
    });

    it('should not save two groups of annotations if the point to split from is the first point in the line', () => {
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => { return {x:123}});
      spyOn(ObjectUtils, 'generateGuid').and.returnValue("NEW_GROUP_ID");      

      spyOn(utilities,"setObjectSpecialStyle").and.returnValue();
      spyOn(annotationSplitProcessor,"addCircleToLine").and.returnValue();
  
      const annotationCircle1 = {groupId:"1234", type: "circle", id: "1"}
      const annotationLine = {groupId:"1234", type: "line", id: "2"}
      const annotationCircle2 = {groupId:"1234", type: "circle", id: "3"}
      const annotationLine2 = {groupId:"1234", type: "line", id: "4"}
      const annotationCircle3 = {groupId:"1234", type: "circle", id: "5"}

      const selectedGroup = [annotationCircle1,annotationLine, annotationCircle2,annotationLine2,annotationCircle3] 
        
      annotationSplitProcessor.splitConnectedLineAtACirclePoint(annotationCircle1,selectedGroup);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();         
    });
  });

  describe('addCircleToLine', () => {
    it('should set the top, left ordinal and adder properties on the new circle and add the circle to the canvas', () => {
      spyOn(annotationSplitProcessor,"findLocationOnLineCloseToCircle").and.returnValue(<any>{x: 20, y:30});
      spyOn(annotationSplitProcessor,"connectLineToCircle").and.returnValue();
      spyOn(Utilities, 'recalculateLineFromPoint').and.returnValue();      

      const line =  {
        groupId:"NEW_GROUP_ID", 
        type: "line", 
        id: "2", 
        ordinal: 5, 
        canvas: { 
          add(){}
        }
      };
      const newCircle =  {
        groupId:"NEW_GROUP_ID", 
        type: "circle", 
        id: "NEW_GUID2", 
        ordinal: 0, 
        top: 0,
        left: 0,
        set(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
        setCoords(){}
      };
      spyOn(newCircle,'setCoords');
      spyOn(line.canvas,'add');
        
      annotationSplitProcessor.addCircleToLine(line, newCircle);

      expect(annotationSplitProcessor.connectLineToCircle).toHaveBeenCalledWith(line,newCircle,'end');
      expect(line.canvas.add).toHaveBeenCalledWith(newCircle);
      expect(newCircle).toEqual(jasmine.objectContaining(<any>{groupId:"NEW_GROUP_ID", type: "circle", id: "NEW_GUID2", ordinal: 6 ,adder: 0, top: 30, left: 20 }));
      expect(Utilities.recalculateLineFromPoint).toHaveBeenCalledWith(newCircle,annotationObject);
    });
  });

  describe('connectLineToCircle', () => {
    it('should set the connection properties on the circle to be the line', () => {
      spyOn(connection,"connect").and.returnValue();
    
      const line =  {id: "LINE_123"};
      const newCircle =  {id: "NEW_CIRCLE"} 

      annotationSplitProcessor.connectLineToCircle(line, newCircle,'end');

      expect(connection.connect).toHaveBeenCalledWith(newCircle,[{attach: 'end', line: line}]);
    });
  });

  describe('findLocationOnLineCloseToCircle', () => {
    it('should return the location where the circle should be put', () => {
      const line =  {
        id: "LINE_123",
        rawLength: 479.8338,
        x1: -239.91663302705098,
        x2: 239.91663302705098,
        y1: 0.3638504222536625,
        y2: -0.3638504222536625
      };
      const newCircle =  {id: "NEW_CIRCLE", radius: 3, strokeWidth: 3} 

      const circleLocation = annotationSplitProcessor.findLocationOnLineCloseToCircle(line, newCircle);

      expect(circleLocation).toEqual(jasmine.objectContaining({x:230.91664304200424,y:-0.3502013054124439}));
    });
  });
});

