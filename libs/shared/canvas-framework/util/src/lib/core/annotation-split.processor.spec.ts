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
import { FabricExtensionsPoint } from '../extensions/fabric.extensions.point';

describe('AnnotationSplitProcessor', () => {
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let connection: Connection;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);
    jasmine.getEnv().allowRespy(true);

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

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if selectedObject is null ', () => {
      const event = {
        selectedObject: null
      }

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is null', () => {
      const event = {
        selectedObject: {id: "123"},
        objects: null
      }
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if the annotation group is null ', () => {
      const event = {
        objects: [{id:"1234"}],
        selectedObject: {id: "123"},
        group: null,
      }

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if the annotation group is empty', () => {
      const event = {
        objects: [{id:"1234"}],
        selectedObject: {id: "123"},
        group: []
      }

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is empty', () => {
      const event = {
        selectedObject: {id: "123"},
        objects: [],
        group: [{id:"1234"}],
      }
      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    it('should not save the objects if no NEW annotations were denoted as part of the split', () => {
      const annotation = {groupId:"1234"}
      const event = {
        objects: [annotation],
        selectedObject: {id: "123"},
        group: [annotation]
      }

      annotationSplitProcessor.splitAnnotationGroup(event);

      expect(dataSerializer.saveObjectsAsTransaction).not.toHaveBeenCalled();
    });

    describe('splitPointGroup', () => {
      it('should save the objects if NEW annotations were denoted as part of the split and is a group of points', () => {
        spyOn(ObjectUtils, 'generateGuid').and.returnValue("NEW_GUID");

        const annotation = {id:"456", groupId:"1234", takeoffId: "123"}
        const event = {
          objects: [annotation],
          group: [{id:"1234", groupId:"1234", takeoffId: "123"},annotation] ,
          selectedObject: {}
        }

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(dataSerializer.saveObjectsAsTransaction).toHaveBeenCalledWith(
          [annotation,{id:"1234", groupId:"NEW_GUID"}],
          { isNew: false, unCount: false, notify: true, context: null, saveType: SaveType.split });
      });
    });

    describe('split Connected Line At A Point', () => {
      it('should call splitConnectedLineAtACirclePoint if groupType is connectedLine, selectedObject is not null and selected split location is a point', () => {
        spyOn(annotationSplitProcessor,"splitConnectedLineAtACirclePoint").and.returnValue();

        const annotationCircle1 = {groupId:"1234", type: "circle"}
        const annotationLine = {groupId:"1234", type: "line"}
        const annotationCircle2 = {groupId:"1234", type: "circle",groupType: "connectedLine"}

        const event = {
          objects: [annotationCircle2],
          group: [{annotations: [annotationCircle1,annotationLine, annotationCircle2] }],
          selectedObject: annotationCircle2
        }

        annotationSplitProcessor.splitAnnotationGroup(event);

        expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(annotationCircle2,event.group);
      });
    });
  });
  describe('splitConnectedLineAtACirclePoint', () => {
    it('should save two groups of annotations split at the point selected ', () => {
      let uniqueId = 0;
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
  });

  describe('segmentLineWithPoint', () => {
    let annotationCircle1, annotationLine, annotationCircle2;

    beforeEach(() => {
      FabricExtensionsPoint.initialize();

      annotationCircle1 = {
        groupId:"1234",
        type: "circle",
        ordinal: 1,
        connectionIds:[{lineId: '1'}],
        canvas: {add: function(){}},
        setCoords: function(){},
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      }
      annotationLine = {
        groupId:"1234",
        type: "line",
        ordinal: 2,
        canvas: {add: function(){}},
        setCoords: function(){},
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      }
      annotationCircle2 = {
        groupId:"1234",
        type: "circle",
        ordinal: 3,
        connectionIds:[{lineId: '2'}],
        canvas: {add: function(){}},
        groupType: "connectedLine",
        setCoords: function(){},
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      }
    });
    it('should return a line segment with 3 circles and 2 lines', () => {
      const saveSpy = spyOn(dataSerializer, 'saveObjectsAsTransaction');

      const event = {
        group: [annotationCircle1,annotationLine, annotationCircle2],
        selectedObject: annotationLine,
        canvasClickPoint: {x: 5, y: 5}
      }

      annotationSplitProcessor.segmentLineWithPoint(event);

      const saveGroup = saveSpy.calls.mostRecent().args[0];
      expect(saveGroup.length).toEqual(5);
      expect(saveGroup.filter(x => x.type === "circle").length).toEqual(3);
      expect(saveGroup.filter(x => x.type === "line").length).toEqual(2);
    });

    it('should return a line segment with 4 circles and 3 lines', () => {
      const saveSpy = spyOn(dataSerializer, 'saveObjectsAsTransaction');

      let event = {
        group: [annotationCircle1,annotationLine, annotationCircle2],
        selectedObject: annotationLine,
        canvasClickPoint: {x: 5, y: 5}
      }

      annotationSplitProcessor.segmentLineWithPoint(event);

      let saveGroup = saveSpy.calls.mostRecent().args[0];

      event = {
        group: saveGroup,
        selectedObject: saveGroup[3],
        canvasClickPoint: {x: 10, y: 10}
      }

      annotationSplitProcessor.segmentLineWithPoint(event);

      saveGroup = saveSpy.calls.mostRecent().args[0];

      expect(saveGroup.length).toEqual(7);
      expect(saveGroup.filter(x => x.type === "circle").length).toEqual(4);
      expect(saveGroup.filter(x => x.type === "line").length).toEqual(3);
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

