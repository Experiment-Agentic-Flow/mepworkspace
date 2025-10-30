import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType, ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationToDeleteInfo,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  MiscFabricGroupType,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';
import { AnnotationDeleteProcessor } from './annotation-delete.processor';
import AnnotationSaveProcessor from './annotation-save-processor';
import { AnnotationObjectStyler } from './annotation.object.styler';
import { AnnotationReverter } from './annotation.reverter';
import Calculate from './calculate';
import Connection from './connection';
import Selector from './selector';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';
import WorkspaceUtil from './utilities.workspace';

describe('AnnotationDeleteProcessor', () => {
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationReverter: AnnotationReverter;
  let annotationsApi: AnnotationsApi;
  let calculate: Calculate;
  let connection: Connection;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let destroySpy;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let toastService: MepToastService;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let selectionRectangleService: SelectionRectangleService;

  let spyResults;
  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      persistGroups: jest.fn(),
      handleGroupDeletion: jest.fn(),
    });

    selectionRectangleService = MockService(SelectionRectangleService);
    spyOnAllFunctions(selectionRectangleService);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationReverter = MockService(AnnotationReverter);
    spyOnAllFunctions(annotationReverter);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);
    jest.spyOn(calculate, 'getScaledLineLengths').mockReturnValue({ length: 1, rawLength: 2 });

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    spyResults = {
      Selector: {
        getObjectGroup: [],
      },
    };

    jest.spyOn(Connection, 'disconnect');

    destroySpy = jest.spyOn(ObjectUtils, 'destroy');
    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => [...spyResults.Selector.getObjectGroup]);
    jest.spyOn(Utilities, 'clearCanvasTextObjects');

    annotationDeleteProcessor = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationReverter, useValue: annotationReverter },
        { provide: Calculate, useValue: calculate },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: MepToastService, useValue: toastService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
      ],
    }).inject(AnnotationDeleteProcessor);
  });

  describe('deleteActiveObjects()', () => {
    beforeEach(() => {
      jest.spyOn(annotationDeleteProcessor, 'deleteObjects').mockImplementation();
    });

    it('should not delete anything if there are no active objects', () => {
      ActiveCanvas.canvas.getActiveObjects = jest.fn().mockReturnValue([]);

      annotationDeleteProcessor.deleteActiveObjects();

      expect(annotationDeleteProcessor.deleteObjects).not.toHaveBeenCalled();
    });
    it('should not delete the sticky note if the active object is in editing text mode', () => {
      ActiveCanvas.canvas.getActiveObjects = jest
        .fn()
        .mockImplementation(() => [{ groupType: 'stickyNote', isEditing: true }]);
      annotationDeleteProcessor.deleteActiveObjects();

      expect(annotationDeleteProcessor.deleteObjects).not.toHaveBeenCalled();
    });

    it('should delete the polygon if the active object is a circle of a polygon', () => {
      const polygon = { type: 'polygon' };
      ActiveCanvas.canvas.getActiveObjects = jest
        .fn()
        .mockImplementation(() => [{ groupType: 'polygonCircle', type: 'polygonCircle', polygon }]);

      annotationDeleteProcessor.deleteActiveObjects();

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([polygon], false);
    });

    it('should delete the polygon if the active object is a circle of a polygon workspace', () => {
      const polygon = { type: 'polygonWorkspace' };
      ActiveCanvas.canvas.getActiveObjects = jest
        .fn()
        .mockImplementation(() => [{ groupType: 'polygonWorkspaceCircle', type: 'polygonWorkspaceCircle', polygon }]);

      annotationDeleteProcessor.deleteActiveObjects();

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([polygon], false);
    });

    it('should delete active objects without removing group by default', () => {
      const obj1 = { type: 'someObj1' };
      const obj2 = { type: 'someObj2' };
      ActiveCanvas.canvas.getActiveObjects = jest.fn().mockImplementation(() => [obj1, obj2]);

      annotationDeleteProcessor.deleteActiveObjects();

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1, obj2], false);
    });

    it('should delete active objects without removing group if specified', () => {
      const obj1 = { type: 'someObj1' };
      const obj2 = { type: 'someObj2' };
      ActiveCanvas.canvas.getActiveObjects = jest.fn().mockImplementation(() => [obj1, obj2]);

      annotationDeleteProcessor.deleteActiveObjects(false);

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1, obj2], false);
    });

    it('should delete active objects removing group if specified', () => {
      const obj1 = { type: 'someObj1' };
      const obj2 = { type: 'someObj2' };
      ActiveCanvas.canvas.getActiveObjects = jest.fn().mockImplementation(() => [obj1, obj2]);

      annotationDeleteProcessor.deleteActiveObjects(true);

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1, obj2], true);
    });
  });

  describe('deleteObject()', () => {
    beforeEach(() => {
      jest.spyOn(annotationDeleteProcessor, 'deleteObjects').mockImplementation();
    });

    it('should delete object without removing group by default', () => {
      const obj1 = { type: 'someObj1' };

      annotationDeleteProcessor.deleteObject(obj1);

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1], false);
    });

    it('should delete object without removing group if specified', () => {
      const obj1 = { type: 'someObj1' };

      annotationDeleteProcessor.deleteObject(obj1, false);

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1], false);
    });

    it('should delete object removing group if specified', () => {
      const obj1 = { type: 'someObj1' };

      annotationDeleteProcessor.deleteObject(obj1, true);

      expect(annotationDeleteProcessor.deleteObjects).toHaveBeenCalledWith([obj1], true);
    });
  });

  describe('deleteObjects()', () => {
    it('should call cancelSelectionRectangle if a selection rectangle passing its id', () => {
      const selectionRectangle = {
        id: '123',
        groupType: MiscFabricGroupType.selectionRectangle,
      };

      const objectDeleted = annotationDeleteProcessor.deleteObjects([selectionRectangle]);

      expect(objectDeleted).toBe(false);
      expect(selectionRectangleService.cancelSelectionRectangle).toHaveBeenCalledWith("123");
    });

    describe('delete Linked View', () => {
      it('should call deleteLinkedView if the groupType is linkedView', () => {
        const linkedViewObject = {
          groupId: '123',
          groupType: AnnotationGroupType.linkedView,
        };

        jest.spyOn(annotationDeleteProcessor, 'deleteLinkedView').mockReturnValue(true);
        annotationDeleteProcessor.deleteObjects([linkedViewObject]);

        expect(annotationDeleteProcessor.deleteLinkedView).toHaveBeenCalledWith([linkedViewObject]);
      });

      it('should not call saveObjects if the groupType is linkedView', () => {
        const linkedViewObject = {
          groupId: '123',
          groupType: AnnotationGroupType.linkedView,
        };

        spyResults.Selector.getObjectGroup = [
          {
            groupId: '123',
            groupType: AnnotationGroupType.linkedView,
          },
        ];
        jest.spyOn(annotationDeleteProcessor, 'deleteLinkedView').mockReturnValue(true);

        annotationDeleteProcessor.deleteObjects([linkedViewObject]);

        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      });
    });

    describe('if objectsToSave.length > 0', () => {
      let objectToDelete;
      beforeEach(() => {
        objectToDelete = {
          userId: `annotationManager.activeUser.id`,
          line1Id: 'test-line-id',
          line1: 'test-line',
        };

        // connectedObjects
        spyResults.Selector.getObjectGroup = [
          {
            // circle using the same line id as the deleted object will trigger save
            type: 'circle',
            line2Id: objectToDelete.line1Id,
          },
        ];
      });

      it('should discard active object before removing any objects', () => {
        annotationDeleteProcessor.deleteObject(objectToDelete);
        expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalledBefore(ObjectUtils.destroy as jest.Mock);
      });
    });

    describe('if deleting multiple circles in connected line', () => {
      let expectedToBeReverted;
      beforeEach(() => {
        expectedToBeReverted = {};

        ObjectUtils.destroy = jest.fn().mockImplementation((obj) => {
          obj && delete obj.canvas;
          const group = spyResults.Selector.getObjectGroup;
          const index = group.indexOf(obj);
          if (index >= 0) {
            group.splice(index, 1);
          }
        });
        annotationReverter.registerObjectToRevert = jest.fn().mockImplementation((obj) => {
          // ASSERT at the time they are registered, they should only be modified after!
          const expected = expectedToBeReverted[obj.id];
          if (expected) {
            expect(obj.canvas).toBeDefined();

            const connectionIds = obj.connectionIds as ObjectConnectionIds[];
            const connection1Id = connectionIds?.find((c) => c.attach === 'end');
            expect(connection1Id?.lineId).toBe(expected.line1Id);
            const connection2Id = connectionIds?.find((c) => c.attach === 'start');
            expect(connection2Id?.lineId).toBe(expected.line2Id);

            const connections = obj.connections as ObjectConnection[];
            const connection1 = connections?.find((c) => c.attach === 'end');
            expect(connection1?.line).toBe(expected.line1);
            const connection2 = connections?.find((c) => c.attach === 'start');
            expect(connection2?.line).toBe(expected.line2);

            delete expectedToBeReverted[obj.id];
          }
        });
      });

      it('should revert saves/deletes if action is prevented (cannot delete a disconnected segment)', () => {
        // see scenario of MEPLE-5162
        //
        // deleting these
        // v      v     v
        // o------o-----o-----o
        //              ^
        //   should be prevented here

        // ARRANGE
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(4, 'test-gid');

        const objectsToDelete = [connectedLine[0], connectedLine[2], connectedLine[4]];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        expectedToBeReverted = {
          [connectedLine[0].id]: {
            line2: connectedLine[1],
            line2Id: connectedLine[1].id,
          },
          [connectedLine[1].id]: {},
          [connectedLine[2].id]: {
            line1: connectedLine[1],
            line1Id: connectedLine[1].id,
            line2: connectedLine[3],
            line2Id: connectedLine[3].id,
          },
          [connectedLine[3].id]: {},
        };

        // ACT
        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        // ASSERT
        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
        expect(annotationReverter.registerObjectToRevert).toHaveBeenCalled();
        expect(Object.getOwnPropertyNames(expectedToBeReverted).length).toBe(0);
        expect(annotationReverter.revert).toHaveBeenCalled();
        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalledWith('test-gid');
      });

      it('should revert deletes if action is cannotDeleteMultiDrawingLink', () => {
        const connectedLine = [{ multiDrawingLink: { linkRevisionId: 'test' }, groupId: 'test-gid' }];
        const objectsToDelete = [...connectedLine];
        spyResults.Selector.getObjectGroup = [...connectedLine];

        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        expect(toastService.warning).toHaveBeenCalled();
        expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.multiPageRun.toast.deleteWarning');
      });
      it('should revert deletes if action is cannotDeleteMultiDrawingLink & connectedObjects less than 3', () => {
        const connectedLine = [{ multiPageId: 'test', groupId: 'test-gid' }];
        const objectsToDelete = [...connectedLine];
        spyResults.Selector.getObjectGroup = [...connectedLine];

        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        expect(toastService.warning).toHaveBeenCalled();
        expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.multiPageRun.toast.deleteWarning');
      });

      it('should revert deletes if action is cannotDeleteLastLinkedPoint', () => {
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(2, 'test-gid', {
          takeoffId: 'takeoffToHide',
        });
        const objectsToDelete = [connectedLine[0]];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalledWith('test-gid');
      });

      it('should revert saves/deletes if action is prevented (cannot delete a disconnected segment)', () => {
        // see scenario of MEPLE-5162
        //
        //       deleting these
        //       v     v      v
        // o-----o-----o------o
        //                    ^
        //   should be prevented here

        // ARRANGE
        /** @type {{id:string, line1Id:string, line2Id:string}[]} */
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(4, 'test-gid');

        const objectsToDelete = [connectedLine[2], connectedLine[4], connectedLine[6]];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        expectedToBeReverted = {
          [connectedLine[2].id]: {
            line1: connectedLine[1],
            line1Id: connectedLine[1].id,
            line2: connectedLine[3],
            line2Id: connectedLine[3].id,
          },
          [connectedLine[3].id]: {},
          [connectedLine[4].id]: {
            line1: connectedLine[3],
            line1Id: connectedLine[3].id,
            line2: connectedLine[5],
            line2Id: connectedLine[5].id,
          },
          [connectedLine[5].id]: {},
        };

        // ACT
        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        // ASSERT
        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
        expect(annotationReverter.registerObjectToRevert).toHaveBeenCalled();
        expect(Object.getOwnPropertyNames(expectedToBeReverted)).toEqual([]);
        expect(annotationReverter.revert).toHaveBeenCalled();
        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalledWith('test-gid');
      });

      it('should remove group if removing every circle', () => {
        // deleting these
        // v   v    v   v
        // o---o----o---o

        // ARRANGE
        /** @type {{id:string, line1Id:string, line2Id:string}[]} */
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(4);

        const objectsToDelete = [connectedLine[0], connectedLine[2], connectedLine[4], connectedLine[6]];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        // ACT
        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        // ASSERT
        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalled();
        expect(annotationReverter.revert).not.toHaveBeenCalled();
        expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalled();
      });

      it('should clear objects registered to be reverted', () => {
        //    deleting these
        //       v     v
        // o-----o-----o-----o

        // ARRANGE
        /** @type {{id:string, line1Id:string, line2Id:string}[]} */
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(4);

        const objectsToDelete = [connectedLine[2], connectedLine[4]];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        // ACT
        annotationDeleteProcessor.deleteObjects(objectsToDelete);

        // ASSERT
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        expect(annotationReverter.revert).not.toHaveBeenCalled();
        expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalled();
      });
    });

    describe('if deleting circle in connected line', () => {
      describe('if circle has line 1 and line 2', () => {
        it("if line 1 is NOT counted and line 2 is NOT counted, should delete circle's line 2 and reconnect circle's line 1 to next circle", () => {
          // see scenario of MEPLE-3781
          //
          // o------o - - o - - o------o
          //              ^
          //    deleting this
          //
          // should result:
          // o------o - - - - - o------o

          // ARRANGE
          const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5);

          const objectToDelete = connectedLine[4];
          const previousLine = connectedLine[3];
          previousLine.counted = false;
          const nextLine = connectedLine[5];
          nextLine.counted = false;

          spyResults.Selector.getObjectGroup = [...connectedLine];

          // ACT
          annotationDeleteProcessor.deleteObject(objectToDelete);

          // ASSERT
          // delete next line
          expect(ObjectUtils.destroy).toHaveBeenCalledWith(nextLine);
          // reconnect previous line to next circle
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          const nextCircle = connectedLine[6];
          expect(
            connectedLine.some(
              (obj) =>
                obj.id === nextCircle.id &&
                (obj.connectionIds as ObjectConnectionIds[]).find((c) => c.attach === 'end').lineId === previousLine.id
            )
          ).toEqual(true);
          // disconnected line should persist
          const updatedGroup = connectedLine.filter((o) => o.id !== objectToDelete.id && o.id !== nextLine.id);
          expect(updatedGroup[1].counted).toBe(true);
          expect(updatedGroup[3].counted).toBe(false);
          expect(updatedGroup[5].counted).toBe(true);
        });

        it("if line 1 is NOT counted and line 2 is counted, should delete circle's line 2 and reconnect circle's line 1 to next circle", () => {
          // see scenario of MEPLE-3968
          //
          // o------o - - o-----o-----o
          //              ^
          //    deleting this
          //
          // should result:
          // o------o - - - - - o-----o

          // ARRANGE
          const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5);

          const objectToDelete = connectedLine[4];
          const previousLine = connectedLine[3];
          previousLine.counted = false;
          const nextLine = connectedLine[5];
          nextLine.counted = true;

          spyResults.Selector.getObjectGroup = [...connectedLine];

          // ACT
          annotationDeleteProcessor.deleteObject(objectToDelete);

          // ASSERT
          // delete next line
          expect(ObjectUtils.destroy).toHaveBeenCalledWith(nextLine);
          // reconnect previous line to next circle
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          const nextCircle = connectedLine[6];
          expect(
            connectedLine.some(
              (obj) =>
                obj.id === nextCircle.id &&
                (obj.connectionIds as ObjectConnectionIds[]).find((c) => c.attach === 'end').lineId === previousLine.id
            )
          ).toEqual(true);
          // disconnected line should persist
          const updatedGroup = connectedLine.filter((o) => o.id !== objectToDelete.id && o.id !== nextLine.id);
          // console.log(updatedGroup.map(o => o.type + ' ' + o.counted));
          expect(updatedGroup[1].counted).toBe(true);
          expect(updatedGroup[3].counted).toBe(false);
          expect(updatedGroup[5].counted).toBe(true);
        });

        it("if line 1 is counted and line 2 is NOT counted, should delete circle's line 2 and reconnect circle's line 1 to next circle", () => {
          // see scenario of MEPLE-3968
          //
          // o------o-----o - - o-----o
          //              ^
          //    deleting this
          //
          // should result:
          // o------o - - - - - o-----o

          // ARRANGE
          const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5);

          const objectToDelete = connectedLine[4];
          const previousLine = connectedLine[3];
          previousLine.counted = true;
          const nextLine = connectedLine[5];
          nextLine.counted = false;

          spyResults.Selector.getObjectGroup = [...connectedLine];

          // ACT
          annotationDeleteProcessor.deleteObject(objectToDelete);

          // ASSERT
          // delete next line
          expect(ObjectUtils.destroy).toHaveBeenCalledWith(nextLine);
          // reconnect previous line to next circle
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          const nextCircle = connectedLine[6];
          expect(
            connectedLine.some(
              (obj) =>
                obj.id === nextCircle.id &&
                (obj.connectionIds as ObjectConnectionIds[]).find((c) => c.attach === 'end').lineId === previousLine.id
            )
          ).toEqual(true);
          // disconnected line should persist
          const updatedGroup = connectedLine.filter((o) => o.id !== objectToDelete.id && o.id !== nextLine.id);
          expect(updatedGroup[1].counted).toBe(true);
          expect(updatedGroup[3].counted).toBe(false);
          expect(updatedGroup[5].counted).toBe(true);
        });
      });

      describe('if segment of circle is disconnected', () => {
        it('(MEPLE-5349) should delete both circles, if deleting first circle of a 2 circle disconnected segment', () => {
          // see MEPLE-5349
          //
          // o------o - - o-----o - - o------o
          //              ^
          //    deleting this
          //
          // should result:
          // o------o - - - - - - - - o------o

          // ARRANGE
          const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(6);

          const objectToDelete = connectedLine[4];
          const previousLine = connectedLine[3];
          previousLine.counted = false;
          const nextLine = connectedLine[5];
          const nextCircle = connectedLine[6];
          const nextNextLine = connectedLine[7];
          nextNextLine.counted = false;
          const nextNextCircle = connectedLine[8];

          spyResults.Selector.getObjectGroup = [...connectedLine];

          // ACT
          annotationDeleteProcessor.deleteObject(objectToDelete);

          // ASSERT
          // delete next line
          const objectsToBeDeleted = [objectToDelete, nextLine, nextCircle, nextNextLine];
          objectsToBeDeleted.forEach((obj) => {
            expect(ObjectUtils.destroy).toHaveBeenCalledWith(obj);
          });
          // disconnected line should persist
          const updatedGroup = connectedLine.filter((o) => !objectsToBeDeleted.map((obj) => obj.id).includes(o.id));
          expect(updatedGroup[1].counted).toBe(true);
          expect(updatedGroup[3].counted).toBe(false);
          expect(updatedGroup[5].counted).toBe(true);
          // reconnect previous line to next circle
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          expect(
            connectedLine.some(
              (obj) =>
                obj.id === nextNextCircle.id &&
                (obj.connectionIds as ObjectConnectionIds[]).find((c) => c.attach === 'end').lineId === previousLine.id
            )
          ).toEqual(true);
        });

        it('(MEPLE-5349) should delete both circles, if deleting last circle of a 2 circle disconnected segment', () => {
          // see MEPLE-5349
          //
          // o------o - - o-----o - - o------o
          //                    ^
          //          deleting this
          //
          // should result:
          // o------o - - - - - - - - o------o

          // ARRANGE
          const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(6);

          const objectToDelete = connectedLine[6];
          const previousLine = connectedLine[3];
          previousLine.counted = false;
          const prevLine = connectedLine[5];
          const prevCircle = connectedLine[4];
          const nextLine = connectedLine[7];
          nextLine.counted = false;
          const nextCircle = connectedLine[8];

          spyResults.Selector.getObjectGroup = [...connectedLine];

          // ACT
          annotationDeleteProcessor.deleteObject(objectToDelete);

          // ASSERT
          // delete next line
          const objectsToBeDeleted = [objectToDelete, prevLine, prevCircle, nextLine];
          objectsToBeDeleted.forEach((obj) => {
            expect(ObjectUtils.destroy).toHaveBeenCalledWith(obj);
          });
          // disconnected line should persist
          const updatedGroup = connectedLine.filter((o) => !objectsToBeDeleted.map((obj) => obj.id).includes(o.id));
          expect(updatedGroup[1].counted).toBe(true);
          expect(updatedGroup[3].counted).toBe(false);
          expect(updatedGroup[5].counted).toBe(true);
          // reconnect previous line to next circle
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          expect(
            connectedLine.some(
              (obj) =>
                obj.id === nextCircle.id &&
                (obj.connectionIds as ObjectConnectionIds[]).find((c) => c.attach === 'end').lineId === previousLine.id
            )
          ).toEqual(true);
        });
      });

      describe('if a circle has 3 or more connections', () => {
        it('happy', () => {
          // deleting X...
          //         C
          //         |
          //         |
          //         |
          //         |
          // A-------X----B
          //         |
          //         |
          //         |
          //         |
          //         D
          //
          // ...should result:
          //         C
          //          \
          //           \
          //            \
          //             \
          // A------------B
          //             /
          //            /
          //           /
          //          /
          //         D

          // ARRANGE
          const horizontalRun = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, {
            idPrefix: 'horizontal-',
          });
          const pointA = horizontalRun[0] as FabricLengthTakeoffCircleAnnotation;
          const lineAX = horizontalRun[1] as FabricLengthTakeoffLineAnnotation;
          const pointX = horizontalRun[2] as FabricLengthTakeoffCircleAnnotation;
          const lineXB = horizontalRun[3] as FabricLengthTakeoffLineAnnotation;
          const pointB = horizontalRun[4] as FabricLengthTakeoffCircleAnnotation;

          const verticalRun = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(3, { idPrefix: 'vertical-' });
          const pointC = verticalRun[0] as FabricLengthTakeoffCircleAnnotation;
          const lineCX = verticalRun[1] as FabricLengthTakeoffLineAnnotation;
          const lineDX = verticalRun[3] as FabricLengthTakeoffLineAnnotation;
          const pointD = verticalRun[4] as FabricLengthTakeoffCircleAnnotation;

          pointC.connectionIds = [{ attach: 'end', lineId: lineCX.id }];
          pointC.connections = [{ attach: 'end', line: lineCX }];
          pointX.connectionIds.push({ attach: 'start', lineId: lineCX.id });
          pointX.connections.push({ attach: 'start', line: lineCX });

          pointD.connectionIds = [{ attach: 'end', lineId: lineDX.id }];
          pointD.connections = [{ attach: 'end', line: lineDX }];
          pointX.connectionIds.push({ attach: 'start', lineId: lineDX.id });
          pointX.connections.push({ attach: 'start', line: lineDX });

          spyResults.Selector.getObjectGroup = [pointA, lineAX, pointX, lineXB, pointB, lineCX, pointC, lineDX, pointD];
          ObjectUtils.destroy = jest.fn().mockImplementation((obj) => {
            obj && delete obj.canvas;
            const group = spyResults.Selector.getObjectGroup;
            const index = group.indexOf(obj);
            if (index >= 0) {
              group.splice(index, 1);
            }
          });

          // ACT
          const result = annotationDeleteProcessor.deleteObject(pointX);
          expect(result).toEqual(true);

          // ASSERT
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
          const objectsToSave = jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects').mock.lastCall[0];
          expect(objectsToSave.length).toBe(7);
          expect(objectsToSave).toEqual([pointA, lineAX, pointB, lineCX, pointC, lineDX, pointD]);
          expect(pointA.connections).toEqual([{ attach: 'start', line: lineAX }]);
          expect(pointB.connections).toEqual([
            { attach: 'end', line: lineAX },
            { attach: 'start', line: lineCX },
            { attach: 'start', line: lineDX },
          ]);
          expect(pointC.connections).toEqual([{ attach: 'end', line: lineCX }]);
          expect(pointD.connections).toEqual([{ attach: 'end', line: lineDX }]);
        });
      });

      it('should delete end circle with an invalid connection', () => {
        // 07 Oct 2021: when saving connectedLine by committing takeoff from side panel, the last circle
        // incorrectly retains a connection to the line in progress which was never placed or saved. This
        // tests that this circle is still deleted as if it had 1 connection, not 2 (because 1 is invalid).
        //
        //  previousCircleEndLine    previousCircle
        //      v                      v
        // o---------------------------o---------------------------o
        //                                  ^                      ^
        //                     objectToDeleteEndLine      objectToDelete
        //
        // should result:
        // o---------------------------o

        // ARRANGE
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
        const destroySpy = jest.spyOn(ObjectUtils, 'destroy');
        destroySpy.mockClear();

        const objectToDelete = connectedLine[4];
        objectToDelete.connectionIds.push({
          attach: 'start',
          lineId: 'id-of-line-that-does-not-exist',
        });

        const objectToDeleteEndLine = connectedLine[3];
        const previousCircle = connectedLine[2];
        const previousCircleEndLine = connectedLine[1];

        spyResults.Selector.getObjectGroup = [...connectedLine];

        // ACT
        annotationDeleteProcessor.deleteObject(objectToDelete);

        // ASSERT
        expect(destroySpy.mock.calls.length).toBe(2);
        expect(destroySpy).toHaveBeenCalledWith(objectToDelete);
        expect(destroySpy).toHaveBeenCalledWith(objectToDeleteEndLine);
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        expect(previousCircle.connectionIds as ObjectConnectionIds[]).toEqual([
          { attach: 'end', lineId: previousCircleEndLine.id },
        ]);
        expect(previousCircle.connections as ObjectConnection[]).toEqual([
          { attach: 'end', line: previousCircleEndLine },
        ]);
      });

      it('should call saveObjects with annotationIdentifierToDeleteList populated', () => {
        // Arrange a connected line where deleting a middle circle triggers saveObjects
        const connectedLine = AnnotationsHelper.generateAnnotationObjects_connectedLine(5);

        // pick a middle circle to delete so the group remains and saveObjects is invoked
        const objectToDelete = connectedLine[4];
        const previousLine = connectedLine[3];
        previousLine.counted = true; // any mix that allows deletion
        const nextLine = connectedLine[5];
        nextLine.counted = false;

        spyResults.Selector.getObjectGroup = [...connectedLine];

        // Act
        annotationDeleteProcessor.deleteObject(objectToDelete);

        // Assert
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const lastCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.lastCall;
        const options = lastCall[1] as {
          annotationsToDeleteInfo: AnnotationToDeleteInfo[];
          actionType: ActionType;
        };
        const targets = options.annotationsToDeleteInfo as AnnotationToDeleteInfo[];
        expect(Array.isArray(targets)).toBe(true);
        expect(targets.length).toBe(1);
        expect(targets).toEqual([
          {
            measurementId: objectToDelete.multiPageId ?? objectToDelete.groupId,
            annotationId: objectToDelete.id,
          },
        ]);
        expect(options.actionType).toBe(ActionType.deleteAnnotations);
      });
    });

    describe('delete legend', () => {
      it('should hide legend on canvas if group type is legend', () => {
        const objs = [];
        objs.push(AnnotationsHelper.generateLegend());

        const result = annotationDeleteProcessor.deleteObjects(objs);
        expect(sharedGraphicalTakeoffFacade.toggleLegend).toHaveBeenCalled();
        expect(result).toEqual(false);
      });
    });

    describe('updating colliding objects', () => {
      beforeEach(() => {
        ObjectUtils.destroy = jest.fn().mockImplementation((obj) => {
          obj && delete obj.canvas;
          const group = spyResults.Selector.getObjectGroup;
          const index = group.indexOf(obj);
          if (index >= 0) {
            group.splice(index, 1);
          }
        });
      });

      it('should update the objects inside annotation if annotation is workspace', () => {
        const objectToDelete = AnnotationsHelper.generateRectangleWorkspace();
        spyResults.Selector.getObjectGroup = [objectToDelete];

        annotationDeleteProcessor.deleteObjects([objectToDelete]);

        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalled();
        expect(annotationSaveProcessor.updateAndSaveCollidingObjects).toHaveBeenCalledWith(
          expect.anything(),
          ActionType.deleteWorkspace
        );
      });

      it('should NOT update the objects inside annotation if annotation is NOT workspace', () => {
        const objectToDelete = AnnotationsHelper.generateAnnotationObjects_connectedLine(3);
        spyResults.Selector.getObjectGroup = [objectToDelete];

        annotationDeleteProcessor.deleteObjects([objectToDelete]);

        expect(annotationsApi.handleGroupDeletion).toHaveBeenCalled();
        expect(annotationSaveProcessor.updateAndSaveCollidingObjects).not.toHaveBeenCalled();
      });
    });
  });

  describe('deleteLinkedView', () => {
    it('should invoke delete linked views callback with the link and its partner to delete', () => {
      const linkedViewObject = {
        groupId: '123',
        drawingId: 'DRAW_123',
        groupType: AnnotationGroupType.linkedView,
        linkedView: {
          linkedViewPartnerDrawingId: 'DRAW_234',
          linkedViewPartnerGroupId: 'GRP_567',
        },
      };
      const annotationsPersistenceGroup = {
        groupsToSave: [],
        groupIdsToDelete: [linkedViewObject.groupId, linkedViewObject.linkedView.linkedViewPartnerGroupId],
        annotationsToDeleteInfo: [],
        actionType: ActionType.deleteLinkedView,
      };

      annotationDeleteProcessor.deleteLinkedView([linkedViewObject]);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationsPersistenceGroup);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith([linkedViewObject]);
    });

    it('should destroy the linkedView partner and the selected link annotation if both on the same drawing', () => {
      destroySpy.mockClear();
      const linkedViewObject = {
        groupId: '123',
        groupType: AnnotationGroupType.linkedView,
        drawingId: 'DRAW_123',
        linkedView: {
          linkedViewPartnerDrawingId: 'DRAW_123',
          linkedViewPartnerGroupId: 'GRP_567',
        },
      };
      const linkViewPartner = {
        groupId: 'GRP_567',
        groupType: AnnotationGroupType.linkedView,
        drawingId: 'DRAW_123',
        linkedView: {
          linkedViewPartnerDrawingId: 'DRAW_123',
          linkedViewPartnerGroupId: '123',
        },
      };
      spyResults.Selector.getObjectGroup = [linkViewPartner];
      const annotationsPersistenceGroup = {
        groupsToSave: [],
        groupIdsToDelete: [linkedViewObject.groupId, linkedViewObject.linkedView.linkedViewPartnerGroupId],
        annotationsToDeleteInfo: [],
        actionType: ActionType.deleteLinkedView,
      };

      annotationDeleteProcessor.deleteLinkedView([linkedViewObject]);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationsPersistenceGroup);
      expect(destroySpy.mock.calls[0]).toEqual([[linkViewPartner]]);
      expect(destroySpy.mock.calls[1]).toEqual([[linkedViewObject]]);
    });

    it('should only destroy the selected link annotation if links are on different drawings', () => {
      destroySpy.mockClear();
      const linkedViewObject = {
        groupId: '123',
        drawingId: 'DRAW_123',
        groupType: AnnotationGroupType.linkedView,
        linkedView: {
          linkedViewPartnerDrawingId: 'DRAW_234',
          linkedViewPartnerGroupId: 'GRP_567',
        },
      };
      const linkViewPartner = {
        groupId: 'GRP_567',
        groupType: AnnotationGroupType.linkedView,
        drawingId: 'DRAW_567',
        linkedView: {
          linkedViewPartnerDrawingId: 'DRAW_123',
          linkedViewPartnerGroupId: '123',
        },
      };
      spyResults.Selector.getObjectGroup = [linkViewPartner];
      const annotationsPersistenceGroup = {
        groupsToSave: [],
        groupIdsToDelete: [linkedViewObject.groupId, linkedViewObject.linkedView.linkedViewPartnerGroupId],
        annotationsToDeleteInfo: [],
        actionType: ActionType.deleteLinkedView,
      };

      annotationDeleteProcessor.deleteLinkedView([linkedViewObject]);

      expect(annotationsApi.persistGroups).toHaveBeenCalledWith(annotationsPersistenceGroup);
      expect(destroySpy).toHaveBeenCalledTimes(1);
      expect(destroySpy).toHaveBeenCalledWith([linkedViewObject]);
    });
  });
});
