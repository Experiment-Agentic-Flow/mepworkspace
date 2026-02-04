import { TestBed } from '@angular/core/testing';
import {
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { clone, cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AnnotationAddPointProcessor } from './annotation-add-point.processor';
import { AnnotationSaveProcessor } from './annotation-save-processor';
import Connection from './connection';
import Utilities from './utilities';

describe('AnnotationAddPointProcessor', () => {
  let annotationAddPointProcessor: AnnotationAddPointProcessor;
  let utilities: Utilities;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let connection: Connection;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    annotationAddPointProcessor = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationSaveProcessor,
          useValue: annotationSaveProcessor,
        },
        {
          provide: Utilities,
          useValue: utilities,
        },
        {
          provide: Connection,
          useValue: connection,
        },
      ],
    }).inject(AnnotationAddPointProcessor);
  });

  let saveSpy;
  let annotationCircle1: FabricLengthTakeoffCircleAnnotation;
  let annotationLine1: FabricLengthTakeoffLineAnnotation;
  let annotationCircle2: FabricLengthTakeoffCircleAnnotation;

  beforeEach(() => {
    utilities.cloneDistinct = jest.fn().mockImplementation((obj) => {
      let result = cloneDeep(obj);
      if (result.type === 'line') {
        result.id = 'l2';
      } else if (result.type === 'circle') {
        result.id = 'c1a';
      }
      return result;
    });

    utilities.connectLineToCircle = jest.fn().mockImplementation((line, circle, point) => {
      if (!circle.connectionIds) {
        circle.connectionIds = [];
      }
      circle.connectionIds.push({ attach: point, lineId: line.id });
    });

    jest.spyOn(Connection, 'disconnect').mockImplementation((circle, lineId) => {
      circle.connectionIds?.splice(
        circle.connectionIds?.findIndex((x) => x.lineId === lineId),
        1
      );
      return null;
    });

    saveSpy = annotationSaveProcessor.saveAnnotationObjects = jest.fn();

    const canvas = { add: function () {}, requestRenderAll: function () {} };
    annotationCircle1 = {
      groupId: '1234',
      id: 'c1',
      type: 'circle',
      ordinal: 1,
      canvas,
      connectionIds: [{ attach: 'start', lineId: 'l1' }],
      setCoords: function () {},
      set: function (item) {
        this.ordinal = item.ordinal;
        this.adder = item.adder;
        this.top = item.top;
        this.left = item.left;
      },
    } as FabricLengthTakeoffCircleAnnotation;
    annotationLine1 = {
      groupId: '1234',
      id: 'l1',
      type: 'line',
      ordinal: 2,
      canvas,
      setCoords: function () {},
      set: function (item) {
        this.ordinal = item.ordinal;
        this.adder = item.adder;
        this.top = item.top;
        this.left = item.left;
      },
    } as FabricLengthTakeoffLineAnnotation;
    annotationCircle2 = {
      groupId: '1234',
      id: 'c2',
      type: 'circle',
      ordinal: 3,
      canvas,
      connectionIds: [{ attach: 'end', lineId: 'l1' }],
      groupType: 'connectedLine',
      setCoords: function () {},
      set: function (item) {
        this.ordinal = item.ordinal;
        this.adder = item.adder;
        this.top = item.top;
        this.left = item.left;
      },
    } as FabricLengthTakeoffCircleAnnotation;
  });

  describe('addPointToLineAndSave', () => {
    it('should call saveObjects with and return a connectedLine with 3 circles and 2 lines', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      annotationAddPointProcessor.addPointToLineAndSave(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.mock.lastCall[0];

      expect(saveGroup.length).toEqual(5);
      expect(saveGroup.filter((x) => x.type === 'circle').length).toEqual(3);
      expect(saveGroup.filter((x) => x.type === 'line').length).toEqual(2);
    });

    it('should call saveObjects with and return a connectedLine with 4 circles and 3 lines', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      let canvasClickPoint = { x: 5, y: 5 };

      annotationAddPointProcessor.addPointToLineAndSave(group, selectedObject, canvasClickPoint);

      let saveGroup = saveSpy.mock.lastCall[0];

      canvasClickPoint = { x: 10, y: 10 };

      annotationAddPointProcessor.addPointToLineAndSave(saveGroup, saveGroup[3], canvasClickPoint);

      saveGroup = saveSpy.mock.lastCall[0];

      expect(saveGroup.length).toEqual(7);
      expect(saveGroup.filter((x) => x.type === 'circle').length).toEqual(4);
      expect(saveGroup.filter((x) => x.type === 'line').length).toEqual(3);
    });

    it('should call saveObjects with and return a connectedLine with the correct types and ordinal values', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      annotationAddPointProcessor.addPointToLineAndSave(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.mock.lastCall[0];

      expect(saveGroup[0].ordinal).toEqual(1);
      expect(saveGroup[0].type).toEqual('circle');
      expect(saveGroup[1].ordinal).toEqual(2);
      expect(saveGroup[1].type).toEqual('line');
      expect(saveGroup[2].ordinal).toEqual(3);
      expect(saveGroup[2].type).toEqual('circle');
      expect(saveGroup[3].ordinal).toEqual(4);
      expect(saveGroup[3].type).toEqual('line');
      expect(saveGroup[4].ordinal).toEqual(5);
      expect(saveGroup[4].type).toEqual('circle');
    });

    it('should call saveObjects with a connectedLine in which the circles all have the correct connectionIds', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      annotationAddPointProcessor.addPointToLineAndSave(group, selectedObject, canvasClickPoint);

      const saveGroup = saveSpy.mock.lastCall[0];

      expect(saveGroup[0].connectionIds[0]).toEqual({
        attach: 'start',
        lineId: 'l1',
      });
      expect(saveGroup[0].id).toEqual('c1');
      expect(saveGroup[1].id).toEqual('l1');

      expect(saveGroup[2].connectionIds[0]).toEqual({
        attach: 'end',
        lineId: 'l1',
      });
      expect(saveGroup[2].connectionIds[1]).toEqual({
        attach: 'start',
        lineId: 'l2',
      });
      expect(saveGroup[2].id).toEqual('c1a');
      expect(saveGroup[3].id).toEqual('l2');

      expect(saveGroup[4].connectionIds[0]).toEqual({
        attach: 'end',
        lineId: 'l2',
      });
      expect(saveGroup[4].id).toEqual('c2');
    });
  });

  describe('addPointToLine', () => {
    it('should return a connectedLine with 3 circles and 2 lines', () => {
      const group = [annotationCircle1, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      const { group: returned } = annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      expect(returned.length).toEqual(5);
      expect(returned.filter((x) => x.type === 'circle').length).toEqual(3);
      expect(returned.filter((x) => x.type === 'line').length).toEqual(2);
    });

    it('should remove multiDrawingLink and supportHover from the added point', () => {
      const firstCircleMultiDrawingLink = clone(annotationCircle1);
      firstCircleMultiDrawingLink.multiDrawingLink = {
        linkDrawingName: 'link-drawing-name',
        linkPointId: 'link-point-id',
        linkGroupId: 'link-group-id',
        linkRevisionId: 'link-revision-id',
        thisDrawingName: 'this-drawing-name',
        thisRevisionId: 'this-revision-id',
        allCounts: [],
      };
      firstCircleMultiDrawingLink.supportHover = true;
      const group = [firstCircleMultiDrawingLink, annotationLine1, annotationCircle2];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      const { addedPoint } = annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      expect((addedPoint as FabricLengthTakeoffCircleAnnotation).multiDrawingLink).toBeNull();
      expect((addedPoint as FabricLengthTakeoffCircleAnnotation).supportHover).toBeFalse();
    });

    it('should always add a counted point', () => {
      const previousCircle = clone(annotationCircle1);
      previousCircle.counted = false;
      const nextCircle = clone(annotationCircle2);
      nextCircle.counted = false;
      const group = [previousCircle, annotationLine1, nextCircle];
      const selectedObject = annotationLine1;
      const canvasClickPoint = { x: 5, y: 5 };

      const { addedPoint } = annotationAddPointProcessor.addPointToLine(group, selectedObject, canvasClickPoint);

      expect(addedPoint.counted).toBeTrue();
    });
  });

  describe('moveToLine', () => {
    it('should return a point on a line given a nearby point', () => {
      const point = new fabric.Point(51, 49);
      const expected = new fabric.Point(50, 50);
      const line = new fabric.Line([0, 0, 100, 100]);

      const result = annotationAddPointProcessor.movePointToLine(point, line);

      expect(Math.floor(result.x)).toEqual(expected.x);
      expect(Math.floor(result.y)).toEqual(expected.y);
    });
  });
});
