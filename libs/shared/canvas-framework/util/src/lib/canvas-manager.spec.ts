import { fabric } from 'fabric';
import ActiveCanvas from './+state/active-canvas';
import { CanvasManager } from './canvas-manager';
import Connection from './core/connection';
import Selector from './core/selector';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';

describe('Canvas Manager', () => {
  let canvasManager: CanvasManager;
  beforeEach(() => {
    canvasManager = new CanvasManager();

    ActiveCanvas.canvas = new fabric.Canvas('');
    spyOn(ActiveCanvas.canvas, 'bringForward');
    spyOn(ActiveCanvas.canvas, 'bringToFront');
    spyOn(ActiveCanvas.canvas, 'sendBackwards');
    spyOn(ActiveCanvas.canvas, 'sendToBack');

    spyOn(FabricExtensionsService, 'initialize');
  });

  let spyResults;
  beforeEach(() => {
    spyResults = {
      Selector: {
        getGroupByObject: [],
      },
    };

    spyOn(Connection, 'bindConnectedObjects');

    spyOn(Selector, 'getGroupByObject').and.callFake(() => spyResults.Selector.getGroupByObject);
    spyOn(Selector, 'getObjectGroup');
  });

  describe('constructor', () => {
    it('should initialize fabric extensions', () => {
      (FabricExtensionsService.initialize as jasmine.Spy).calls.reset();
      canvasManager = new CanvasManager();
      expect(FabricExtensionsService.initialize).toHaveBeenCalledWith();
    });
  });
  
  describe('bindConnectedObjects', () => {
    it('should bind all canvas connected objects', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];
      spyOn(ActiveCanvas.canvas, 'getObjects').and.returnValue([...objects] as any);

      canvasManager.bindConnectedObjects();

      expect(Connection.bindConnectedObjects).toHaveBeenCalledWith(objects);
    });
  });

  describe('changeAnnotationZOrder', function () {
    let objToChange;
    beforeEach(function () {
      objToChange = {};
    });

    const GROUP_ID = 'gid';
    let groupObj1, groupObj2;
    beforeEach(function () {
      objToChange.groupId = GROUP_ID;
      groupObj1 = { groupId: GROUP_ID, id: 'go1' };
      groupObj2 = { groupId: GROUP_ID, id: 'go2' };
      spyResults.Selector.getGroupByObject = [groupObj1, groupObj2];
    });

    it('"forward" should bring group forward', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'forward');

      expect((ActiveCanvas.canvas.bringForward as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"backward" should send group backwards', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'backward');

      expect((ActiveCanvas.canvas.sendBackwards as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"front" should bring group to front', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'front');

      expect((ActiveCanvas.canvas.bringToFront as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"back" should send group to back', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'back');

      expect((ActiveCanvas.canvas.sendToBack as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
    });

    it('invalid value should change nothing', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'invalid' as any);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });
  });
});
