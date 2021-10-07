import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import { FabricExtensionsAnnotationCanvas } from '../extensions/fabric.extensions.annotation-canvas';
import CallbackHandler from './callback-handler';
import Calculate from './calculate';
import Decoration from './decoration';
import Selector from './selector';
import Utilities from './utilities';
import WorkspaceUtil from './utilities.workspace';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';

describe('Utilities', () => {
  beforeEach(() => {
    FabricExtensionsAnnotationCanvas.initialize(true);
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    spyOn(ActiveCanvas.circleAreaText, 'set');
    spyOn(ActiveCanvas.circleLengthText, 'set');
    spyOn(ActiveCanvas.rectangleAreaText, 'set');
    spyOn(ActiveCanvas.rectangleLengthText, 'set');
    spyOn(ActiveCanvas.polygonAreaText, 'set');
    spyOn(ActiveCanvas.polygonLengthText, 'set');

    spyOn(CallbackHandler, 'invokeToggleForegroundCanvasCallback');

    spyOn(Decoration, 'attach').and.callFake((obj, decoration) => {
      obj.decorations = [decoration];
      obj.updateDecorations = jasmine.createSpy('object.updateDecorations');
      obj.showDecorations = jasmine.createSpy('object.showDecorations');
      obj.removeDecorations = jasmine.createSpy('object.removeDecorations');
    });

    spyOn(WorkspaceUtil, 'areAnnotationsInWorkspace').and.returnValue(false);
  });

  describe('getDetailScale', () => {
    it('should return falsy detailScaleMultiplier if are not workspaces', () => {
      // see MANTA-2858, HON-8654
      ActiveCanvas.canvas = <any>{ getObjects: jasmine.createSpy().and.returnValue([]) };
      const detailScale = Utilities.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
    });

    it('should return detailScaleMultiplier of workspace if annotation in workspace', () => {
      (WorkspaceUtil.areAnnotationsInWorkspace as jasmine.Spy).and.returnValue(true);
      spyOn(Calculate, 'getScaleMultiplier').and.returnValue(2.456);

      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;
      polygonWorkspace.detailScale = {
        screenUoM: {},
      };

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = Utilities.getDetailScale({});

      expect(detailScale.detailScaleMultiplier).toEqual(2.456);
      expect(detailScale.workspaceId).toEqual('test-id');
    });

    it('should return falsy detailScaleMultiplier if the workspace has not detailScale', () => {
      (WorkspaceUtil.areAnnotationsInWorkspace as jasmine.Spy).and.returnValue(true);
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = Utilities.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });

    it('should return falsy detailScaleMultiplier if annotations are not in workspace', () => {
      const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace() as any;

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([polygonWorkspace]);

      const detailScale = Utilities.getDetailScale({});
      expect(detailScale.detailScaleMultiplier).toBeFalsy();
      expect(detailScale.workspaceId).toBeFalsy();
    });
  });

  describe('clearCanvasTextObjects()', () => {
    [
      'line1Text',
      'polygonLengthText',
      'polygonAreaText',
      'circleLengthText',
      'circleAreaText',
      'rectangleLengthText',
      'rectangleAreaText',
    ].forEach((textObjectName) => {
      it(`should remove ActiveCanvas.${textObjectName} from canvas`, () => {
        ActiveCanvas.canvas = { remove: jasmine.createSpy() } as any;
        Utilities.clearCanvasTextObjects();
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas[textObjectName]);
      });
    });
  });

  describe('selectObjectsByGroup', function () {
    const annotations = [
      AnnotationsHelper.generateAnnotationObjects.arrow()[2],
      AnnotationsHelper.generateAnnotationObjects.lines(1)[0],
    ];

    describe('if annotationManager.showSegmentLength is true', function () {
      beforeEach(function () {
        Config.showSegmentLength = true;
      });

      annotations.forEach((annotation) => {
        it(`should not display decoration(s) for annotation with type="${annotation.type}", groupType="${annotation.groupType}"`, function () {
          spyOn(Selector, 'getObjectGroup').and.callFake(() => annotations);

          Decoration.attach(annotation, [{}, {}]);

          const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

          expect(annotation.updateDecorations).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();

          expect(annotationsByGroup).toEqual(annotations);
        });
      });

      it(`should display decoration(s) for annotation with type="line", groupType="connectedLine"`, function () {
        const connectedLine = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[1];
        spyOn(Selector, 'getObjectGroup').and.callFake(() => [connectedLine]);

        const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

        expect(connectedLine.updateDecorations).toHaveBeenCalled();
        expect(connectedLine.showDecorations).toHaveBeenCalledWith(true);

        expect(annotationsByGroup).toEqual([connectedLine]);
      });
    });

    describe('if annotationManager.showSegmentLength is false', function () {
      beforeEach(function () {
        Config.showSegmentLength = false;
      });

      it(`should NOT display decoration(s) for annotation with type="line", groupType="connectedLine"`, function () {
        const connectedLine = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[1];
        spyOn(Selector, 'getObjectGroup').and.callFake(() => [connectedLine]);

        Decoration.attach(connectedLine, [{}, {}]);

        const annotationsByGroup = Utilities.selectObjectsByGroup('groupId');

        expect(connectedLine.updateDecorations).not.toHaveBeenCalled();
        expect(connectedLine.showDecorations).not.toHaveBeenCalled();

        expect(annotationsByGroup).toEqual([connectedLine]);
      });
    });
  });

  describe('convertHexToRGBA', () => {
    [
      ['#000000', 0.1, 'rgba(0,0,0,0.1)'],
      ['#aabbcc', 0.5, 'rgba(170,187,204,0.5)'],
      ['#ffffff', 1, 'rgba(255,255,255,1)'],
    ].forEach(([hex, opacity, rgba]) => {
      it(`should convert ${hex} and ${opacity} to ${rgba}`, () => {
        const result = Utilities.convertHexToRGBA(hex as string, opacity as number);
        expect(result).toBe(rgba as string);
      });
    });
  });

  describe('displayAreaAndPerimeter()', () => {
    beforeEach(() => {
      spyOn(Utilities, 'clearCanvasTextObjects');
    });

    it('should set area and perimeter for circle', () => {
      const circle = Object.assign(
        AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.circle,
        })[0],
        { area: 15.483, length: 26.894 }
      );
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
      Config.area = 'Area';
      Config.perimeter = 'Perimeter';

      Utilities.displayAreaAndPerimeter(circle);

      expect(ActiveCanvas.circleAreaText.set).toHaveBeenCalledWith({
        left: circle.left,
        top: circle.top,
        text: 'Area: 15.48m',
      });
      expect(ActiveCanvas.circleLengthText.set).toHaveBeenCalledWith({
        left: circle.left,
        top: circle.top + 25,
        text: 'Perimeter: 26.89m',
      });

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.circleAreaText);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.circleLengthText);

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.rectangleAreaText);
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.rectangleLengthText);
    });

    it('should set area and perimeter for rectangle', () => {
      const rectangle = Object.assign(
        AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
        }),
        { area: 15.483, length: 26.894 }
      );

      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
      Config.area = 'Area';
      Config.perimeter = 'Perimeter';

      Utilities.displayAreaAndPerimeter(rectangle);

      expect(ActiveCanvas.rectangleAreaText.set).toHaveBeenCalledWith({
        left: rectangle.left,
        top: rectangle.top,
        text: 'Area: 15.48m',
      });
      expect(ActiveCanvas.rectangleLengthText.set).toHaveBeenCalledWith({
        left: rectangle.left,
        top: rectangle.top + 25,
        text: 'Perimeter: 26.89m',
      });

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jasmine.Spy);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.rectangleAreaText);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.rectangleLengthText);

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.circleAreaText);
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.circleLengthText);
    });

    it('should not display area and perimeter for circle if drawing scale = "NoScale"', () => {
      const circle = Object.assign(
        AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.circle,
        })[0],
        { area: 15.483, length: 26.894 }
      );

      Config.DRAWINGSCALE.scaleType = 'NoScale';

      Utilities.displayAreaAndPerimeter(circle);

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });

    it('should not display area and perimeter for rectangle if drawing scale = "NoScale"', () => {
      const rectangle = Object.assign(
        AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationsConstants.GROUP_TYPE.rectangle,
        }),
        { area: 15.483, length: 26.894 }
      );

      Config.DRAWINGSCALE.scaleType = 'NoScale';

      Utilities.displayAreaAndPerimeter(rectangle);

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });
  });

  describe('reset active tool', () => {
    it('should disable foreground canvas when tool is reset', () => {
      Utilities.resetActiveTool();

      expect(CallbackHandler.invokeToggleForegroundCanvasCallback).toHaveBeenCalledWith(false);
    });
  });

  describe('setObjectSelectionBehavior()', () => {
    it(`should set behavior for circle`, () => {
      const object = { type: 'circle', set: jasmine.createSpy('object.set') } as any;

      Utilities.setObjectSelectionBehavior(object);

      expect(object.hasControls).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.lockScalingX).toBe(false);
      expect(object.lockScalingY).toBe(false);
    });

    [
      AnnotationsConstants.GROUP_TYPE.connectedLine,
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.searchResults,
      AnnotationsConstants.GROUP_TYPE.highlighterLine,
    ].forEach((groupType) => {
      it(`should set behavior for circle from ${groupType}`, () => {
        const object = { type: 'circle', groupType: groupType, set: jasmine.createSpy('object.set') } as any;

        Utilities.setObjectSelectionBehavior(object);

        expect(object.hasControls).toBe(false);
        expect(object.lockRotation).toBe(true);
        expect(object.lockScalingX).toBe(true);
        expect(object.lockScalingY).toBe(true);
        expect(object.hasRotatingPoint).toBe(false);
      });
    });
  });
});
