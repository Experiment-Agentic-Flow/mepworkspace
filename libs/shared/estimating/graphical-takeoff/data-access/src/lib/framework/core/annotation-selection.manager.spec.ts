import { TestBed } from '@angular/core/testing';
import { FabricObjectWith } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AnnotationSelectionManager } from './annotation-selection.manager';
import Selector from './selector';

describe('AnnotationSelectionManager', () => {
  let service: AnnotationSelectionManager;

  beforeEach(() => {
    jest.spyOn(fabric, 'ActiveSelection').mockImplementation(function (objects, args) {
      Object.assign(this, args);
      this.type = 'mockActiveSelection';
      this._objects = objects;

      return this;
    });

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    TestBed.configureTestingModule({});
    service = TestBed.inject(AnnotationSelectionManager);
  });

  afterEach(() => {
    ActiveCanvas.canvas = null;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('selectAnnotationsByGroupIds', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should select annotations by group ids on canvas', () => {
      // Arrange
      const groupIds = ['1', '2', '3'];
      const isExternal = false;

      const selectorGetObjectGroupSpy = jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        return [{ id: groupId, selectable: true } as FabricObjectWith<'groupId'>];
      });

      // Act
      service.selectAnnotationsByGroupIds(groupIds, isExternal);

      // Assert
      expect(selectorGetObjectGroupSpy).toHaveBeenCalledTimes(3);

      groupIds.forEach((groupId) => {
        expect(selectorGetObjectGroupSpy).toHaveBeenCalledWith(groupId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          canvas: ActiveCanvas.canvas,
          type: 'mockActiveSelection',
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should select annotations by group ids on canvas with distinct group ids', () => {
      // Arrange
      const groupIds = ['1', '2', '1', '3', '2', '3'];
      const isExternal = false;

      const selectorGetObjectGroupSpy = jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        return [{ id: groupId, selectable: true } as FabricObjectWith<'groupId'>];
      });

      // Act
      service.selectAnnotationsByGroupIds(groupIds, isExternal);

      // Assert
      expect(selectorGetObjectGroupSpy).toHaveBeenCalledTimes(3);

      groupIds.forEach((groupId) => {
        expect(selectorGetObjectGroupSpy).toHaveBeenCalledWith(groupId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mockActiveSelection',
          canvas: ActiveCanvas.canvas,
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not select annotations if there are no selectable objects', () => {
      // Arrange
      const groupIds = ['1', '2', '3'];

      const selectorGetObjectGroupSpy = jest.spyOn(Selector, 'getObjectGroup').mockImplementation((groupId) => {
        return [{ id: groupId, selectable: false } as FabricObjectWith<'groupId'>];
      });

      // Act
      service.selectAnnotationsByGroupIds(groupIds);

      // Assert
      expect(selectorGetObjectGroupSpy).toHaveBeenCalledTimes(3);

      groupIds.forEach((groupId) => {
        expect(selectorGetObjectGroupSpy).toHaveBeenCalledWith(groupId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not select annotations if there are no canvas objects', () => {
      // Arrange
      const groupIds = ['1', '2', '3'];
      const isExternal = false;

      const selectorGetObjectGroupSpy = jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => {
        return [];
      });

      // Act
      service.selectAnnotationsByGroupIds(groupIds, isExternal);

      // Assert
      expect(selectorGetObjectGroupSpy).toHaveBeenCalledTimes(3);
      groupIds.forEach((groupId) => {
        expect(selectorGetObjectGroupSpy).toHaveBeenCalledWith(groupId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not select annotations if there are no group ids', () => {
      // Arrange
      const groupIds = [];
      const isExternal = false;

      const selectorGetObjectGroupSpy = jest.spyOn(Selector, 'getObjectGroup');

      // Act
      service.selectAnnotationsByGroupIds(groupIds, isExternal);

      // Assert
      expect(selectorGetObjectGroupSpy).not.toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
    });
  });

  describe('selectAnnotationsByTakeoffIds', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should select annotations by takeoff ids on canvas', () => {
      // Arrange
      const takeoffIds = ['1', '2', '3'];
      const isExternal = false;

      const selectorGetObjectsByTakeoffIdSpy = jest
        .spyOn(Selector, 'getObjectsByTakeoffId')
        .mockImplementation((takeoffId) => {
          return [{ id: takeoffId, selectable: true } as FabricObjectWith<'takeoffId'>];
        });

      // Act
      service.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);

      // Assert
      expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledTimes(3);

      takeoffIds.forEach((takeoffId) => {
        expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledWith(takeoffId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mockActiveSelection',
          canvas: ActiveCanvas.canvas,
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should select annotations by takeoff ids on canvas with distinct takeoff ids', () => {
      // Arrange
      const takeoffIds = ['1', '2', '1', '3', '2', '3'];
      const isExternal = false;

      const selectorGetObjectsByTakeoffIdSpy = jest
        .spyOn(Selector, 'getObjectsByTakeoffId')
        .mockImplementation((takeoffId) => {
          return [{ id: takeoffId, selectable: true } as FabricObjectWith<'takeoffId'>];
        });

      // Act
      service.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);

      // Assert

      expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledTimes(3);
      takeoffIds.forEach((takeoffId) => {
        expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledWith(takeoffId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mockActiveSelection',
          canvas: ActiveCanvas.canvas,
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not select annotations if there are no selectable objects', () => {
      // Arrange
      const takeoffIds = ['1', '2', '3'];

      const selectorGetObjectsByTakeoffIdSpy = jest
        .spyOn(Selector, 'getObjectsByTakeoffId')
        .mockImplementation((takeoffId) => {
          return [{ id: takeoffId, selectable: false } as FabricObjectWith<'takeoffId'>];
        });

      // Act
      service.selectAnnotationsByTakeoffIds(takeoffIds);

      // Assert
      expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledTimes(3);
      takeoffIds.forEach((takeoffId) => {
        expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledWith(takeoffId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not select annotations if there are no canvas objects', () => {
      // Arrange
      const takeoffIds = ['1', '2', '3'];
      const isExternal = false;

      const selectorGetObjectsByTakeoffIdSpy = jest.spyOn(Selector, 'getObjectsByTakeoffId').mockImplementation(() => {
        return [];
      });

      // Act
      service.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);

      // Assert
      expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledTimes(3);
      takeoffIds.forEach((takeoffId) => {
        expect(selectorGetObjectsByTakeoffIdSpy).toHaveBeenCalledWith(takeoffId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not select annotations if there are no takeoff ids', () => {
      // Arrange
      const takeoffIds = [];
      const isExternal = false;

      const selectorGetObjectsByTakeoffIdSpy = jest.spyOn(Selector, 'getObjectsByTakeoffId');

      // Act
      service.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);

      // Assert
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(selectorGetObjectsByTakeoffIdSpy).not.toHaveBeenCalled();
      expect(fabric.ActiveSelection).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });
  });

  describe('selectAnnotationsByMeasurementIds', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should select annotations by measurement ids on canvas', () => {
      // Arrange
      const measurementIds = ['1', '2', '3'];
      const isExternal = false;

      const selectorGetObjectsByMeasurementIdSpy = jest
        .spyOn(Selector, 'getObjectsByGroupOrMultiPageId')
        .mockImplementation((measurementId) => {
          return [{ id: measurementId, selectable: true } as FabricObjectWith<'multiPageId'>];
        });

      // Act
      service.selectAnnotationsByMeasurementIds(measurementIds, isExternal);

      // Assert
      expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledTimes(3);
      measurementIds.forEach((measurementId) => {
        expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledWith(measurementId);
      });
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mockActiveSelection',
          canvas: ActiveCanvas.canvas,
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should select annotations by measurement ids on canvas with distinct measurement ids', () => {
      // Arrange
      const measurementIds = ['1', '2', '1', '3', '2', '3'];
      const isExternal = false;

      const selectorGetObjectsByMeasurementIdSpy = jest
        .spyOn(Selector, 'getObjectsByGroupOrMultiPageId')
        .mockImplementation((measurementId) => {
          return [{ id: measurementId, selectable: true } as FabricObjectWith<'multiPageId'>];
        });

      // Act
      service.selectAnnotationsByMeasurementIds(measurementIds, isExternal);

      // Assert
      expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledTimes(3);
      measurementIds.forEach((measurementId) => {
        expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledWith(measurementId);
      });

      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();

      expect(fabric.ActiveSelection).toHaveBeenCalledWith(
        [
          { id: '1', selectable: true },
          { id: '2', selectable: true },
          { id: '3', selectable: true },
        ],
        {
          canvas: ActiveCanvas.canvas,
        }
      );
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mockActiveSelection',
          canvas: ActiveCanvas.canvas,
          _objects: [
            { id: '1', selectable: true },
            { id: '2', selectable: true },
            { id: '3', selectable: true },
          ],
        }),
        { isExternal } as any
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });
});
