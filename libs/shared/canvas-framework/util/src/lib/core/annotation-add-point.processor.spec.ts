import { TestBed } from "@angular/core/testing";
import { MockService } from "ng-mocks";
import ActiveCanvas from "../+state/active-canvas";
import FabricCanvasMock from "../../../test/mocks/fabric-canvas-mock.spec";
import Connection from "./connection";
import DataSerializer from "./data-serializer";
import Utilities from "./utilities";
import {AnnotationAddPointProcessor} from './annotation-add-point.processor';

describe('AnnotationAddPointProcessor', () => {
  let annotationAddPointProcessor: AnnotationAddPointProcessor;
  let utilities: Utilities;
  let dataSerializer: DataSerializer;
  let connection: Connection;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationAddPointProcessor = TestBed.configureTestingModule({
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
          provide: Connection,
          useValue: connection,
        }
      ],
    }).inject(AnnotationAddPointProcessor);
  });

  describe('addPointToLine', () => {
    let saveSpy;
    let annotationCircle1, annotationLine1, annotationCircle2;

    beforeEach(() => {

      (utilities.cloneDistinct as jasmine.Spy).and.callFake((obj) => {
        let result = Object.assign({}, obj);
        if(result.type === 'line') {
          result.id = "l2";
        }
        else if(result.type === 'circle') {
          result.id = "c1a";
        }
        return result;
      });

      (utilities.moveToLine as jasmine.Spy).and.returnValue({x: 6, y: 6});

      (utilities.connectLineToCircle as jasmine.Spy).and.callFake((connection, line, circle, point) => {
        if(!circle.connectionIds) {
          circle.connectionIds = [];
        }
        circle.connectionIds.push({attach: point, lineId: line.id});
      });

      spyOn(Connection, 'disconnect').and.callFake((circle, lineId) => {
        circle.connectionIds?.splice(circle.connectionIds?.findIndex(x => x.lineId === lineId), 1);
        return null;
      });

      saveSpy = (dataSerializer.saveAnnotationGroups as jasmine.Spy);

      annotationCircle1 = {
        groupId:"1234",
        id:"c1",
        type: "circle",
        ordinal: 1,
        canvas: {add: function(){}},
        setCoords: function(){},
        set: function(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      };
      annotationLine1 = {
        groupId:"1234",
        id:"l1",
        type: "line",
        ordinal: 2,
        canvas: {add: function(){}},
        setCoords: function(){},
        set: function(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      };
      annotationCircle2 = {
        groupId:"1234",
        id:"c2",
        type: "circle",
        ordinal: 3,
        canvas: {add: function(){}},
        groupType: "connectedLine",
        setCoords: function(){},
        set: function(item){
          this.ordinal = item.ordinal;
          this.adder = item.adder;
          this.top = item.top;
          this.left = item.left;
        },
      };
    });

    it('should return a connectedLine with 3 circles and 2 lines', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = {x: 5, y: 5};

      annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.calls.mostRecent().args[0][0].group;
      expect(saveGroup.length).toEqual(5);
      expect(saveGroup.filter(x => x.type === "circle").length).toEqual(3);
      expect(saveGroup.filter(x => x.type === "line").length).toEqual(2);
    });

    it('should return a connectedLine with 4 circles and 3 lines', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      let canvasClickPoint = {x: 5, y: 5};

      annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      let saveGroup = saveSpy.calls.mostRecent().args[0][0].group;

      canvasClickPoint = {x: 10, y: 10}

      annotationAddPointProcessor.addPointToLine(saveGroup, saveGroup[3], canvasClickPoint);

      saveGroup = saveSpy.calls.mostRecent().args[0][0].group;

      expect(saveGroup.length).toEqual(7);
      expect(saveGroup.filter(x => x.type === "circle").length).toEqual(4);
      expect(saveGroup.filter(x => x.type === "line").length).toEqual(3);
    });

    it('should return a connectedLine with the correct types and ordinal values', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = {x: 5, y: 5};

      annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.calls.mostRecent().args[0][0].group;
      expect(saveGroup[0].ordinal).toEqual(1);
      expect(saveGroup[0].type).toEqual("circle");
      expect(saveGroup[1].ordinal).toEqual(2);
      expect(saveGroup[1].type).toEqual("line");
      expect(saveGroup[2].ordinal).toEqual(3);
      expect(saveGroup[2].type).toEqual("circle");
      expect(saveGroup[3].ordinal).toEqual(4);
      expect(saveGroup[3].type).toEqual("line");
      expect(saveGroup[4].ordinal).toEqual(5);
      expect(saveGroup[4].type).toEqual("circle");
    });

    it('should return a connectedLine in which the circles all have the correct connectionIds', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = {x: 5, y: 5};

      annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.calls.mostRecent().args[0][0].group;
      expect(saveGroup[0].connectionIds[0]).toEqual({
        attach: 'start',
        lineId: 'l1'
      });
      expect(saveGroup[0].id).toEqual("c1");
      expect(saveGroup[1].id).toEqual("l1");

      expect(saveGroup[2].connectionIds[0]).toEqual({
        attach: 'end',
        lineId: 'l1'
      });
      expect(saveGroup[2].connectionIds[1]).toEqual({
        attach: 'start',
        lineId: 'l2'
      });
      expect(saveGroup[2].id).toEqual("c1a");
      expect(saveGroup[3].id).toEqual("l2");

      expect(saveGroup[4].connectionIds[0]).toEqual({
        attach: 'end',
        lineId: 'l2'
      });
      expect(saveGroup[4].id).toEqual("c2");
    });
  });
})
