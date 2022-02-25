import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import DataSerializer from './data-serializer';
import { AnnotationSplitProcessor } from './annotation-split.processor';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from './utilities';
import Connection from './connection';
import { ActionType } from '@hcworkspace/shared/annotations/model';
import { AnnotationAddPointProcessor } from './annotation-add-point.processor';
import { AttachPoint } from '../models/attach-point';

describe('AnnotationSplitProcessor', () => {
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let annotationObject: AnnotationObjectInfo;
  let connection: Connection;
  let annotationAddPointProcessor: AnnotationAddPointProcessor;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    annotationObject = MockService(AnnotationObjectInfo);
    connection = MockService(Connection);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    annotationAddPointProcessor = MockService(AnnotationAddPointProcessor);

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
        },
        {
          provide: AnnotationAddPointProcessor,
          useValue: annotationAddPointProcessor,
        },
      ],
    }).inject(AnnotationSplitProcessor);
  });

  describe('splitAnnotationGroup()', () => {
    beforeEach(() => {});

    it('should not save the objects if event is null', () => {
      annotationSplitProcessor.activateSplitMode(null);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if selectedObject is null ', () => {
      const event = {
        selectedObject: null,
      };

      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is null', () => {
      const event = {
        selectedObject: { id: '123' },
        objects: null,
      };
      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if the annotation group is null ', () => {
      const event = {
        objects: [{ id: '1234' }],
        selectedObject: { id: '123' },
        group: null,
      };

      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if the annotation group is empty', () => {
      const event = {
        objects: [{ id: '1234' }],
        selectedObject: { id: '123' },
        group: [],
      };

      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if objects to split is empty', () => {
      const event = {
        selectedObject: { id: '123' },
        objects: [],
        group: [{ id: '1234' }],
      };
      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if no NEW annotations were denoted as part of the split', () => {
      const annotation = { groupId: '1234' };
      const event = {
        objects: [annotation],
        selectedObject: { id: '123' },
        group: [annotation],
      };

      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not save the objects if group contains 3 or less annotations objects', () => {
      const annotation = { groupId: '1234' };
      const event = {
        objects: [annotation],
        selectedObject: { id: '123' },
        group: [annotation]
      };

      annotationSplitProcessor.activateSplitMode(event);

      expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    describe('splitPointGroup', () => {
      // ToDo: To be handled in the upcoming tickets
      /* it('should save the objects if NEW annotations were denoted as part of the split and is a group of points', () => {
        spyOn(ObjectUtils, 'generateGuid').and.returnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const event = {
          objects: [annotation],
          group: [{ id: '1234', groupId: '1234', takeoffId: '123' }, annotation],
          selectedObject: { firstItemSelected:{ id: '1234', groupId: '1234', takeoffId: '123' }, secondItemSelected: { id: '456', groupId: '456', takeoffId: '123' } }
        };

        annotationSplitProcessor.splitAnnotationGroup(event.selectedObject, event.group, event);

        expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(
          [
            { group: [annotation], crudOperation: 'save' },
            { group: [{ id: '1234', groupId: 'NEW_GUID' }], crudOperation: 'save' },
          ],
          { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split}
        );
      }); */

      it('should not save the objects if selectedAnnotation group is null', () => {
        spyOn(ObjectUtils, 'generateGuid').and.returnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const objectsToSplit =  [annotation];
        const selectedGroup = null;
          

        annotationSplitProcessor.splitPointGroup(objectsToSplit, selectedGroup);

        expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled()
      });
      
      it('should not save the objects if selectedAnnotation group is empty', () => {
        spyOn(ObjectUtils, 'generateGuid').and.returnValue('NEW_GUID');

        const annotation = { id: '456', groupId: '1234', takeoffId: '123' };
        const objectsToSplit =  [annotation];
        const selectedGroup = [];

        annotationSplitProcessor.splitPointGroup(objectsToSplit, selectedGroup);

        expect(dataSerializer.saveAnnotationGroups).not.toHaveBeenCalled()
      });
    });

    //Todo: need to revisit this method in upcoming tickets
    /* describe('split Connected Line At A Point', () => {
      it('should call splitConnectedLineAtACirclePoint if groupType is connectedLine, selectedObject is not null and selected split location is a point', () => {
        spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint').and.returnValue();

        const annotationCircle1 = { groupId: '1234', type: 'circle' };
        const annotationLine = { groupId: '1234', type: 'line' };
        const annotationCircle2 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };

        const event = {
          objects: [annotationCircle2],
          group: [{ annotations: [annotationCircle1, annotationLine, annotationCircle2] }],
          selectedObject: {firstItemSelected: annotationCircle2, secondItemSelected: annotationLine},
        };

        annotationSplitProcessor.splitAnnotationGroup(event.selectedObject, event.group, event);

        
        expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(
          annotationCircle2,
          event.group
        );
      });
    }); */
  });

  describe('splitConnectedLineAtACirclePoint', () => {

  // c1          li      c2         l1        c3 
  // v           v       v          v         v
  // O-------------------O--------------------O
  //        left side           right side

    it('should save two groups of annotations split at the point selected and keep the "right side" of the annotation group as linked', () => {
      spyOn(ObjectUtils, 'generateGuid').and.returnValue('NEW_GUID_LEFT_SIDE');
      spyOn(utilities, 'setObjectSpecialStyle').and.returnValue();
      spyOn(annotationSplitProcessor, 'addCircleToLine').and.returnValue();
      spyOn(utilities, 'cloneDistinct').and.returnValue({ groupId: '1234', type: 'circle', id: 'NEW_ID' });

      const annotationCircle1 = { groupId: '1234', type: 'circle', id: '1', ordinal: 1, takeoffId: '1' };
      const annotationLine = { groupId: '1234', type: 'line', id: '2', ordinal: 2, takeoffId: '2' };
      const annotationCircle2 = { groupId: '1234', type: 'circle', id: '3', ordinal: 3, takeoffId: '3' };
      const annotationLine2 = { groupId: '1234', type: 'line', id: '4', ordinal: 4, takeoffId: '4' };
      const annotationCircle3 = { groupId: '1234', type: 'circle', id: '5', ordinal: 5, takeoffId: '5' };

      const expectedSaveObjects = [
        {
          group: [
            { groupId: 'NEW_GUID_LEFT_SIDE', type: 'circle', id: '1', ordinal: 1 },
            { groupId: 'NEW_GUID_LEFT_SIDE', type: 'line', id: '2', ordinal: 2 },
            { groupId: 'NEW_GUID_LEFT_SIDE', type: 'circle', id: 'NEW_ID', ordinal: 3 },
          ],
          crudOperation: 'save',
        },
        {
          group: [
            annotationCircle2,
            annotationLine2,
            annotationCircle3, 
          ],
          crudOperation: 'save',
        },
      ];

      const selectedGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];

      annotationSplitProcessor.splitConnectedLineAtACirclePoint({firstItemSelected: annotationCircle2, secondItemSelected: annotationLine2 }, selectedGroup);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(expectedSaveObjects, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.split,
      });
    });

    it('should save two groups of annotations split at the point selected and keep the "left side" of the annotation group as linked', () => {
      spyOn(ObjectUtils, 'generateGuid').and.returnValue('NEW_GUID_RIGHT_SIDE');
      spyOn(utilities, 'setObjectSpecialStyle').and.returnValue();
      spyOn(annotationSplitProcessor, 'addCircleToLine').and.returnValue();
      spyOn(utilities, 'cloneDistinct').and.returnValue({ groupId: '1234', type: 'circle', id: 'NEW_ID' });

      const annotationCircle1 = { groupId: '1234', type: 'circle', id: '1', ordinal: 1, takeoffId: '1' };
      const annotationLine = { groupId: '1234', type: 'line', id: '2', ordinal: 2, takeoffId: '2' };
      const annotationCircle2 = { groupId: '1234', type: 'circle', id: '3', ordinal: 3, takeoffId: '3' };
      const annotationLine2 = { groupId: '1234', type: 'line', id: '4', ordinal: 4, takeoffId: '4' };
      const annotationCircle3 = { groupId: '1234', type: 'circle', id: '5', ordinal: 5, takeoffId: '5' };

      const expectedSaveObjects = [
        {
          group: [ annotationCircle1, annotationLine, annotationCircle2 ],
          crudOperation: 'save',
        },
        {
          group: [
            { groupId: 'NEW_GUID_RIGHT_SIDE', type: 'circle', id: 'NEW_ID', ordinal: 1 },
            { groupId: 'NEW_GUID_RIGHT_SIDE', type: 'line', id: '4', ordinal: 2 },
            { groupId: 'NEW_GUID_RIGHT_SIDE', type: 'circle', id: '5', ordinal: 3 }
          ],
          crudOperation: 'save',
        },
      ];

      const selectedGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];

      annotationSplitProcessor.splitConnectedLineAtACirclePoint({firstItemSelected: annotationCircle2, secondItemSelected: annotationLine }, selectedGroup);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(expectedSaveObjects, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.split,
      });
    });
  });

  describe('splitConnectedLineAtPointOnLine', () => {
    //ToDo: Revisit this method in upcoming tickets
    /* it('should be called by splitAnnotationGroup if groupType is connectedLine, selectedObject is not null and selected split location is a line', () => {
      spyOn(annotationSplitProcessor, 'splitConnectedLineAtPointOnLine').and.returnValue();

        const annotationCircle1 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };
        const annotationLine = { groupId: '1234', type: 'line', groupType: 'connectedLine' };
        const annotationCircle2 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };

        const event = {
          objects: [annotationCircle2],
          group: [{ annotations: [annotationCircle1, annotationLine, annotationCircle2] }],
          selectedObject: {firstItemSelected: annotationLine, secondItemSelected: {id: '423', type: 'line'}} ,
          canvasClickPoint: { x: 400, y: 400 }
        };

        annotationSplitProcessor.splitAnnotationGroup(event.selectedObject, event.group, event);

        expect(annotationSplitProcessor.splitConnectedLineAtPointOnLine).toHaveBeenCalledWith(
          event.selectedObject,
          event.group,
          event.canvasClickPoint
        );
    }); */

    it('should call annotationAddPointProcessor.addPointToLine with the correct parameters', () => {

      const annotationCircle1 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };
      const annotationLine = { groupId: '1234', type: 'line', groupType: 'connectedLine' };
      const annotationCircle2 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };
      const annotationLine2 = { groupId: '1234', type: 'line', groupType: 'connectedLine' };
      const annotationCircle3 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };

      const group = [annotationCircle1, annotationLine, annotationCircle2];
      const clickPoint = { x: 400, y: 400 };

      const newGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];
      spyOn(annotationAddPointProcessor, 'addPointToLine').and.returnValue(newGroup);
      spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint');

      annotationSplitProcessor.splitConnectedLineAtPointOnLine(annotationLine, group, clickPoint);

      expect(annotationAddPointProcessor.addPointToLine).toHaveBeenCalledWith(
        group,
        annotationLine,
        clickPoint,
        false
      );
    });

    it('should call splitConnectedLineAtACirclePoint with the results of addPointToLine', () => {

      const annotationCircle1 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };
      const annotationLine = { groupId: '1234', type: 'line', groupType: 'connectedLine' };
      const annotationCircle2 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };
      const annotationLine2 = { groupId: '1234', type: 'line', groupType: 'connectedLine' };
      const annotationCircle3 = { groupId: '1234', type: 'circle', groupType: 'connectedLine' };

      const group = [annotationCircle1, annotationLine, annotationCircle2];
      const clickPoint = { x: 400, y: 400 };

      const newGroup = [annotationCircle1, annotationLine, annotationCircle2, annotationLine2, annotationCircle3];
      spyOn(annotationAddPointProcessor, 'addPointToLine').and.returnValue(newGroup);
      spyOn(annotationSplitProcessor, 'splitConnectedLineAtACirclePoint');

      annotationSplitProcessor.splitConnectedLineAtPointOnLine(annotationLine, group, clickPoint);

      expect(annotationSplitProcessor.splitConnectedLineAtACirclePoint).toHaveBeenCalledWith(annotationCircle2, newGroup);
    });
  });

  describe('addCircleToLine', () => {
    it('should set the top, left ordinal and adder properties on the new circle and add the circle to the canvas', () => {
      spyOn(annotationSplitProcessor, 'findLocationOnLineCloseToCircle').and.returnValue(<any>{ x: 20, y: 30 });
      spyOn(utilities, 'connectLineToCircle').and.returnValue();
      spyOn(Utilities, 'recalculateLineFromPoint').and.returnValue();

      const line = {
        groupId: 'NEW_GROUP_ID',
        type: 'line',
        id: '2',
        ordinal: 5,
        canvas: {
          add() {},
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
      spyOn(newCircle, 'setCoords');
      spyOn(line.canvas, 'add');

      annotationSplitProcessor.addCircleToLine(line, newCircle, AttachPoint.end);

      expect(utilities.connectLineToCircle).toHaveBeenCalledWith(line, newCircle, 'end');
      expect(line.canvas.add).toHaveBeenCalledWith(newCircle);
      expect(newCircle).toEqual(
        jasmine.objectContaining(<any>{
          groupId: 'NEW_GROUP_ID',
          type: 'circle',
          id: 'NEW_GUID2',
          ordinal: 6,
          adder: 22,
          top: 30,
          left: 20,
        })
      );
      expect(Utilities.recalculateLineFromPoint).toHaveBeenCalledWith(newCircle, annotationObject);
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

      expect(circleLocation).toEqual(jasmine.objectContaining({ x: 230.91664304200424, y: -0.3502013054124439 }));
    });
  });
});
