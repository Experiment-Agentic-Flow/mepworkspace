import { fabric } from 'fabric';
import ActiveCanvas from './+state/active-canvas';
import ActiveTool from './+state/active-tool';
import { CanvasManager } from './canvas-manager';
import Config from './config/config';
import CallbackHandler from './core/callback-handler';
import Connection from './core/connection';
import Selector from './core/selector';
import Utilities from './core/utilities';
import CursorEventsHandler from './events/cursor-events.handler';
import KeyboardEvents from './events/keyboard';
import ObjectEvents from './events/object';
import { FabricExtensionsAnnotationCanvas } from './extensions/fabric.extensions.annotation-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import CrosshairMode from './modes/crosshair';
import PanMode from './modes/pan';
import PatternSearchMode from './modes/pattern-search';
import ArrowLineTool from './tools/arrow-line';
import CalibrateScaleTool from './tools/calibrate-scale';
import CircleTool from './tools/circle';
import ConnectedLineTool from './tools/connected-line';
import DimensionLineTool from './tools/dimension-line';
import HighlighterTool from './tools/highlighter';
import HighlighterLineTool from './tools/highlighter-line';
import LinkedViewTool from './tools/linked-view';
import PaintBrushTool from './tools/paint-brush';
import PointGroupTool from './tools/point-group';
import PolygonTool from './tools/polygon';
import { PolygonWorkspaceTool } from './tools/polygon-workspace';
import RectangleTool from './tools/rectangle';
import RectangleWorkspaceTool from './tools/rectangle-workspace';
import SearchResultsTool from './tools/search-result';
import StickyNoteTool from './tools/sticky-note';
import { AnnotationToolsHandler } from './tools/tools.handler';

describe('Canvas Manager', () => {
  let canvasManager: CanvasManager;
  let cursorEventsHandler: CursorEventsHandler;
  beforeEach(() => {
    cursorEventsHandler = {
      bindCursorEvents: jasmine.createSpy() as any,
    } as CursorEventsHandler;
    canvasManager = new CanvasManager(cursorEventsHandler);

    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = new fabric.AnnotationCanvas('');
    spyOn(ActiveCanvas.canvas, 'bringForward');
    spyOn(ActiveCanvas.canvas, 'bringToFront');
    spyOn(ActiveCanvas.canvas, 'sendBackwards');
    spyOn(ActiveCanvas.canvas, 'sendToBack');

    spyOn(ActiveTool, 'changeProperties');

    spyOn(AnnotationToolsHandler.prototype, 'bindTools');
    spyOn(ArrowLineTool, 'bindToolArrowLine');
    spyOn(CalibrateScaleTool, 'bindToolCalibrateScale');

    spyOn(CallbackHandler, 'setCallbackHandler');

    spyOn(CircleTool, 'bindToolCircle');
    spyOn(CrosshairMode, 'bindCrosshairMode');

    spyOn(FabricExtensionsService, 'initialize');

    spyOn(HighlighterTool, 'bindToolHighlighter');
    spyOn(KeyboardEvents, 'bindKeyboardEvents');
    spyOn(LinkedViewTool, 'bindToolLinkedView');
    spyOn(ObjectEvents, 'bindObjectEvents');
    spyOn(PaintBrushTool, 'bindToolBrush');
    spyOn(PanMode, 'bindPanMode');
    spyOn(PatternSearchMode, 'bindModePatternSearch');
    spyOn(PolygonTool, 'bindTool');
    spyOn(RectangleTool, 'bindToolRectangle');
    spyOn(SearchResultsTool, 'bindToolSearchResult');
    spyOn(StickyNoteTool, 'bindToolStickyNote');

    spyOn(Utilities, 'setCursors');
  });

  let spyResults;
  let spies;
  beforeEach(() => {
    spyResults = {
      Selector: {
        getGroupByObject: [],
      },
    };

    spyOn(Connection, 'bindConnectedObjects');

    spyOn(Selector, 'getGroupByObject').and.callFake(() => spyResults.Selector.getGroupByObject);
    spyOn(Selector, 'getObjectGroup');

    spies = {
      fabric: {
        util: {
          getKlass: {},
        },
      },
    };

    spyOn(fabric.util, 'getKlass').and.callFake((type) => {
      if (!spies.fabric.util.getKlass[type]) {
        spies.fabric.util.getKlass[type] = {};
      }
      if (!spies.fabric.util.getKlass[type].fromObject) {
        spies.fabric.util.getKlass[type].fromObject = jasmine
          .createSpy(`[${type}]fromObject`)
          .and.callFake((o, cb) => cb(Object.assign({ type, enlivened: true }, o)));
      }

      return { fromObject: spies.fabric.util.getKlass[type].fromObject };
    });
  });

  function buildDocs(length) {
    const annotationDocuments = [
      { type: 'circle', id: 0 },
      { type: 'line', id: 1 },
      { type: 'circle', id: 2 },
      { type: 'line', id: 3 },
      { type: 'circle', id: 4 },
      { type: 'line', id: 5 },
    ];
    if (length) {
      annotationDocuments.length = length;
    }
    return annotationDocuments;
  }

  describe('constructor', () => {
    it('should initialize fabric extensions', () => {
      (FabricExtensionsService.initialize as jasmine.Spy).calls.reset();
      canvasManager = new CanvasManager(cursorEventsHandler);
      expect(FabricExtensionsService.initialize).toHaveBeenCalledWith();
    });
  });

  describe('init', () => {
    it('should bind tools', () => {
      canvasManager.init({
        keybindings: Config.keybindings,
        snapAngles: Config.snapAngles,
        callback: CallbackHandler.invoke,
      });

      expect(AnnotationToolsHandler.prototype.bindTools).toHaveBeenCalledWith(ActiveCanvas.canvas, [
        jasmine.any(DimensionLineTool),
        jasmine.any(HighlighterLineTool),
        jasmine.any(RectangleWorkspaceTool),
        jasmine.any(PointGroupTool),
        jasmine.any(ConnectedLineTool),
        jasmine.any(PolygonWorkspaceTool),
      ]);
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

  describe('changeTool', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'changeToolProperties');
    });

    it('should change tool properties if given a style', () => {
      const style = { prop: 'value' };
      canvasManager.changeTool({ style });
      expect(canvasManager.changeToolProperties).toHaveBeenCalledWith(style);
    });

    it('should NOT change tool properties if NOT given a style', () => {
      canvasManager.changeTool({});
      expect(canvasManager.changeToolProperties).not.toHaveBeenCalled();
    });
  });

  describe('changeToolProperties', () => {
    it('it should change active tool properties', () => {
      const properties = { prop: 'value' };
      canvasManager.changeToolProperties(properties);
      expect(ActiveTool.changeProperties).toHaveBeenCalledWith(properties);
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

  describe('enlivenObjects', () => {
    it('it should enliven annotation objects', () => {
      const annotationObject = { objects: buildDocs(2) };
      const result = canvasManager.enlivenObjects(annotationObject);

      const fromObject0 = spies.fabric.util.getKlass[buildDocs(2)[0].type].fromObject.calls.all();
      expect(
        fromObject0.some((call) => {
          return call.args[0].id === buildDocs(2)[0].id;
        })
      ).toBe(true);

      const expected = buildDocs(2).map((x: any) => {
        x.enlivened = true;
        return x;
      });
      expect(result).toEqual(expected);
    });
  });
});
