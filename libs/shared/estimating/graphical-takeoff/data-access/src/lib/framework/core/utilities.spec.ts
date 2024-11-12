import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  ConnectableLine,
  ConnectedObject,
  FabricDecoration,
  FabricObjectWith,
  MODES,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { StateService } from '../../application-services/state.service';
import Config from '../config/config';
import { CURSORS } from '../config/constants';
import { AnnotationObjectStyler } from './annotation.object.styler';
import Calculate from './calculate';
import CallbackInvoker from './callback-invoker';
import Connection from './connection';
import Decoration from './decoration';
import { LocalizationUtilities } from './localization-utilities';
import Selector from './selector';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';

describe('Utilities', () => {
  let autocountApi: AutocountApi;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectStyler: AnnotationObjectStyler;
  let decoration: Decoration;
  let connection: Connection;
  let stateService: StateService;
  let localizationUtilities: LocalizationUtilities;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      get activeContext() {
        return signal({ type: AutocountContextType.None } as AutocountContext);
      },
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);
    annotationObjectInfo.supportsLock as jest.Mock;
    annotationObjectInfo.canBeLinkedWithEstimating as jest.Mock;

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    stateService = MockService(StateService, {
      canvasSettings$: EMPTY,
    });
    spyOnAllFunctions(stateService);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get takeoffEditingDisabled() {
        return signal(false);
      },
      get canvasTool() {
        return signal(undefined);
      },
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
          drawingUoM: { abbreviation: 'ft' },
        } as Scale);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    jest.spyOn(ActiveCanvas.circleAreaText, 'set');
    jest.spyOn(ActiveCanvas.circleLengthText, 'set');
    jest.spyOn(ActiveCanvas.rectangleAreaText, 'set');
    jest.spyOn(ActiveCanvas.rectangleLengthText, 'set');
    jest.spyOn(ActiveCanvas.polygonAreaText, 'set');
    jest.spyOn(ActiveCanvas.polygonLengthText, 'set');

    jest.spyOn(CallbackInvoker, 'invokeToggleForegroundCanvasCallback');

    (decoration.attach as any as jest.Mock).mockImplementation((obj, decoration) => {
      obj.decorations = [decoration];
      obj.updateDecorations = jest.fn().mockName('object.updateDecorations');
      obj.showDecorations = jest.fn().mockName('object.showDecorations');
      obj.removeDecorations = jest.fn().mockName('object.removeDecorations');
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: Connection, useValue: connection },
        { provide: Decoration, useValue: decoration },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
      ],
    });
  });

  describe('constructor', () => {
    it('should reset cursor when mode and tool change', async () => {
      const canvasMode = signal<MODES>(MODES.pan);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      // verify that it works even if canvases are not set at the time Utilities is instantiated
      ActiveCanvas.canvas = undefined;
      ActiveCanvas.foregroundCanvas = undefined;

      TestBed.inject(Utilities);

      await Promise.resolve(); // effect is executed after microtask

      ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
      ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

      canvasMode.set(MODES.select);
      await Promise.resolve();

      expect(ActiveCanvas.canvas.defaultCursor).toBe(CURSORS.default);
      expect(ActiveCanvas.canvas.hoverCursor).toBe(CURSORS.hover);
      expect(ActiveCanvas.foregroundCanvas.defaultCursor).toBe(CURSORS.default);
      expect(ActiveCanvas.foregroundCanvas.hoverCursor).toBe(CURSORS.hover);

      canvasTool.set({ name: AnnotationGroupType.arrow });
      await Promise.resolve();

      expect(ActiveCanvas.canvas.defaultCursor).toBe(CURSORS.activeTool);
      expect(ActiveCanvas.canvas.hoverCursor).toBe(CURSORS.activeTool);
      expect(ActiveCanvas.foregroundCanvas.defaultCursor).toBe(CURSORS.activeTool);
      expect(ActiveCanvas.foregroundCanvas.hoverCursor).toBe(CURSORS.activeTool);

      canvasMode.set(MODES.pan);
      await Promise.resolve();

      expect(ActiveCanvas.canvas.defaultCursor).toBe(CURSORS.pan);
      expect(ActiveCanvas.canvas.hoverCursor).toBe(CURSORS.pan);
      expect(ActiveCanvas.foregroundCanvas.defaultCursor).toBe(CURSORS.pan);
      expect(ActiveCanvas.foregroundCanvas.hoverCursor).toBe(CURSORS.pan);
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
        ActiveCanvas.canvas = { remove: jest.fn() } as any;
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
          jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => annotations);

          decoration.attach(annotation, {} as FabricDecoration);

          const utilities = TestBed.inject(Utilities);
          const annotationsByGroup = utilities.selectObjectsByGroup('groupId');

          expect(annotation.updateDecorations).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();

          expect(annotationsByGroup).toEqual(annotations);
        });
      });

      it(`should display decoration(s) for annotation with type="line", groupType="connectedLine"`, function () {
        const connectedLine = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[1];
        jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => [connectedLine]);

        const utilities = TestBed.inject(Utilities);
        const annotationsByGroup = utilities.selectObjectsByGroup('groupId');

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
        jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => [connectedLine]);

        decoration.attach(connectedLine, {} as FabricDecoration);

        const utilities = TestBed.inject(Utilities);
        const annotationsByGroup = utilities.selectObjectsByGroup('groupId');

        expect(connectedLine.updateDecorations).not.toHaveBeenCalled();
        expect(connectedLine.showDecorations).not.toHaveBeenCalled();

        expect(annotationsByGroup).toEqual([connectedLine]);
      });
    });
  });

  describe('displayAreaAndPerimeter()', () => {
    beforeEach(() => {
      jest.spyOn(Utilities, 'clearCanvasTextObjects').mockClear();
      jest.clearAllMocks();
    });

    it('should set area and perimeter for circle', () => {
      const circle = Object.assign(
        AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.circle,
        })[0],
        { area: 15.483, length: 26.894 }
      );
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
        drawingUoM: { abbreviation: 'm' },
      } as Scale);
      Config.area = 'Area';
      Config.perimeter = 'Perimeter';
      jest.spyOn(localizationUtilities, 'localizeNumber').mockReturnValueOnce('15.48m').mockReturnValueOnce('26.89m');

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(circle);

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

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jest.Mock);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.circleAreaText);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.circleLengthText);

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.rectangleAreaText);
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.rectangleLengthText);
    });

    it('should set area and perimeter for rectangle', () => {
      const rectangle = Object.assign(
        AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationGroupType.rectangle,
        }),
        { area: 15.483, length: 26.894 }
      );

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
        drawingUoM: { abbreviation: 'm' },
      } as Scale);
      Config.area = 'Area';
      Config.perimeter = 'Perimeter';
      jest.spyOn(localizationUtilities, 'localizeNumber').mockReturnValueOnce('15.48m').mockReturnValueOnce('26.89m');

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(rectangle);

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

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalledBefore(ActiveCanvas.canvas.add as jest.Mock);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.rectangleAreaText);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(ActiveCanvas.rectangleLengthText);

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.circleAreaText);
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalledWith(ActiveCanvas.circleLengthText);
    });

    it(`should not display area and perimeter for circle if drawing scale = ${ScaleType.NoScale}`, () => {
      const circle = Object.assign(
        AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.circle,
        })[0],
        { area: 15.483, length: 26.894 }
      );

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockImplementation(
        signal({
          scaleType: ScaleType.NoScale,
        } as Scale)
      );
      jest.spyOn(ActiveCanvas.circleLengthText, 'set').mockClear();

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(circle);

      expect(Utilities.clearCanvasTextObjects as jest.Mock).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set as jest.Mock).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set as jest.Mock).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add as jest.Mock).not.toHaveBeenCalled();
    });

    it(`should not display area and perimeter for rectangle if drawing scale = ${ScaleType.NoScale}`, () => {
      const rectangle = Object.assign(
        AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationGroupType.rectangle,
        }),
        { area: 15.483, length: 26.894 }
      );

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.NoScale,
      } as Scale);

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(rectangle);

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });

    it('should not set area and perimeter for circle if area or length is null or undefined', () => {
      const circle = Object.assign(
        AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.circle,
        })[0],
        { area: null, length: null }
      );

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
      } as Scale);
      Config.area = 'Area';
      Config.perimeter = 'Perimeter';

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(circle);

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });

    it('should not set area and perimeter for rectangle if area or length is null or undefined', () => {
      const rectangle = Object.assign(
        AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationGroupType.rectangle,
        }),
        { area: null, length: null }
      );

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue({
        scaleType: ScaleType.Metric,
        drawingUoM: { abbreviation: 'm' },
      } as Scale);

      const utilities = TestBed.inject(Utilities);
      utilities.displayAreaAndPerimeter(rectangle);

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();

      expect(ActiveCanvas.circleAreaText.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.circleLengthText.set).not.toHaveBeenCalled();

      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
    });
  });

  describe('setObjectSelectionBehavior()', () => {
    it(`should set behavior for unlocked circle`, () => {
      const object = {
        groupType: AnnotationGroupType.circle,
        type: 'circle',
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(true);
      expect(object.hasRotatingPoint).toBe(true);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockRotation).toBe(false);
      expect(object.lockScalingX).toBe(false);
      expect(object.lockScalingY).toBe(false);
    });

    it(`should set behavior for locked circle`, () => {
      const object = {
        groupType: AnnotationGroupType.circle,
        type: 'circle',
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.lineHighlighter,
      AnnotationGroupType.arrow,
      MiscFabricGroupType.scaleCalibration,
    ].forEach((groupType) => {
      it(`should set behavior for unlocked circle from ${groupType}`, () => {
        const object = {
          type: 'circle',
          groupType: groupType,
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(true);
        expect(object.hasBorders).toBe(true);
        expect(object.hasControls).toBe(false);
        expect(object.hasRotatingPoint).toBe(false);
        expect(object.lockMovementX).toBe(false);
        expect(object.lockMovementX).toBe(false);
        expect(object.lockRotation).toBe(true);
        expect(object.lockScalingX).toBe(true);
        expect(object.lockScalingY).toBe(true);
      });
    });

    [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].forEach((groupType) => {
      it(`should set behavior for unlocked circle from ${groupType}`, () => {
        const object = {
          type: 'circle',
          groupType: groupType,
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(true);
        expect(object.hasBorders).toBe(true);
        expect(object.hasControls).toBe(true);
        expect(object.hasRotatingPoint).toBe(true);
        expect(object.lockMovementX).toBe(false);
        expect(object.lockMovementX).toBe(false);
        expect(object.lockRotation).toBe(false);
        expect(object.lockScalingX).toBe(true);
        expect(object.lockScalingY).toBe(true);
      });
    });

    [AnnotationGroupType.lengthTakeoff, AnnotationGroupType.lineHighlighter, AnnotationGroupType.arrow].forEach(
      (groupType) => {
        it(`should set behavior for locked circle from ${groupType}`, () => {
          const object = {
            type: 'circle',
            groupType: groupType,
            set: jest.fn().mockName('object.set'),
            locked: true,
          } as any;

          const utilities = TestBed.inject(Utilities);
          utilities.setObjectSelectionBehavior(object);

          expect(object.selectable).toBe(true);
          expect(object.hasBorders).toBe(true);
          expect(object.hasControls).toBe(false);
          expect(object.hasRotatingPoint).toBe(false);
          expect(object.lockMovementX).toBe(true);
          expect(object.lockMovementX).toBe(true);
          expect(object.lockRotation).toBe(true);
          expect(object.lockScalingX).toBe(true);
          expect(object.lockScalingY).toBe(true);
        });
      }
    );

    [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].forEach((groupType) => {
      it(`should set behavior for locked circle from ${groupType}`, () => {
        const object = {
          type: 'circle',
          groupType: groupType,
          set: jest.fn().mockName('object.set'),
          locked: true,
        } as any;

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(true);
        expect(object.hasBorders).toBe(false);
        expect(object.hasControls).toBe(false);
        expect(object.hasRotatingPoint).toBe(false);
        expect(object.lockMovementX).toBe(true);
        expect(object.lockMovementX).toBe(true);
        expect(object.lockRotation).toBe(true);
        expect(object.lockScalingX).toBe(true);
        expect(object.lockScalingY).toBe(true);
      });
    });

    it('should set behavior for unlocked linked view', () => {
      const object = {
        type: AnnotationType.linkedView,
        groupType: AnnotationGroupType.linkedView,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked linked view', () => {
      const object = {
        type: AnnotationType.linkedView,
        groupType: AnnotationGroupType.linkedView,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked linked view', () => {
      const object = {
        type: AnnotationType.linkedView,
        groupType: AnnotationGroupType.linkedView,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked rectangle', () => {
      const object = {
        type: AnnotationType.rectangle,
        groupType: AnnotationGroupType.rectangle,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked image', () => {
      const object = {
        type: AnnotationType.connectImage,
        groupType: AnnotationGroupType.image,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked rectangle', () => {
      const object = {
        type: AnnotationType.rectangle,
        groupType: AnnotationGroupType.rectangle,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked triangle', () => {
      const object = {
        type: AnnotationType.triangle,
        groupType: AnnotationGroupType.arrow,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked triangle', () => {
      const object = {
        type: AnnotationType.triangle,
        groupType: AnnotationGroupType.arrow,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked line', () => {
      const object = {
        type: AnnotationType.line,
        groupType: AnnotationGroupType.arrow,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked line', () => {
      const object = {
        type: AnnotationType.line,
        groupType: AnnotationGroupType.arrow,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockRotation).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked path', () => {
      const object = {
        type: AnnotationType.path,
        groupType: AnnotationGroupType.freehandHighlighter,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementY).toBe(false);
    });

    it('should set behavior for locked path', () => {
      const object = {
        type: AnnotationType.path,
        groupType: AnnotationGroupType.freehandHighlighter,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementY).toBe(true);
    });

    it('should set behavior for unlocked sticky note', () => {
      const object = {
        type: AnnotationType.note,
        groupType: AnnotationGroupType.note,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(true);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockScalingX).toBe(false);
      expect(object.lockScalingY).toBe(false);
    });

    it('should set behavior for locked sticky note', () => {
      const object = {
        type: AnnotationType.note,
        groupType: AnnotationGroupType.note,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked rectangle workspace', () => {
      const object = {
        type: AnnotationType.rectangularWorkspace,
        groupType: AnnotationGroupType.rectangularWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(true);
      expect(object.hasControls).toBe(true);
      expect(object.hasRotatingPoint).toBe(true);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockScalingX).toBe(false);
      expect(object.lockScalingY).toBe(false);
    });

    it('should set behavior for locked rectangle workspace', () => {
      const object = {
        type: AnnotationType.rectangularWorkspace,
        groupType: AnnotationGroupType.rectangularWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked polygon workspace', () => {
      const object = {
        type: AnnotationType.polygonWorkspace,
        groupType: AnnotationGroupType.polygonWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked polygon workspace', () => {
      const object = {
        type: AnnotationType.polygonWorkspace,
        groupType: AnnotationGroupType.polygonWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for unlocked polygon', () => {
      const object = {
        type: AnnotationType.polygon,
        groupType: AnnotationGroupType.polygon,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockMovementX).toBe(false);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set behavior for locked polygon', () => {
      const object = {
        type: AnnotationType.polygon,
        groupType: AnnotationGroupType.polygon,
        set: jest.fn().mockName('object.set'),
        locked: true,
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
      expect(object.hasBorders).toBe(false);
      expect(object.hasControls).toBe(false);
      expect(object.hasRotatingPoint).toBe(false);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockMovementX).toBe(true);
      expect(object.lockScalingX).toBe(true);
      expect(object.lockScalingY).toBe(true);
    });

    it('should set object borderColor and borderScaleFactor properties with the values from user settings if toggle is active', () => {
      const object = {
        borderColor: 'green',
        borderScaleFactor: 2,
        set: jest
          .fn()
          .mockName('object.set')
          .mockImplementation(function (props) {
            return Object.assign(this, props);
          }),
      } as any;
      stateService.canvasSettings$ = of({ showOutline: true, outlineColor: 'red', strokeWidth: 3 } as CanvasSettings);
      const utilities = TestBed.inject(Utilities);

      utilities.setObjectSelectionBehavior(object);

      expect(object.borderColor).toBe('red');
      expect(object.borderScaleFactor).toBe(3);
    });

    it('should NOT set object borderColor and borderScaleFactor properties with the values from user settings if toggle is inactive', () => {
      const object = {
        borderColor: 'green',
        borderScaleFactor: 2,
        set: jest
          .fn()
          .mockName('object.set')
          .mockImplementation(function (props) {
            return Object.assign(this, props);
          }),
      } as any;
      stateService.canvasSettings$ = of(null);
      const utilities = TestBed.inject(Utilities);

      utilities.setObjectSelectionBehavior(object);

      expect(object.borderColor).toBe('rgba(255, 190, 0, 0.8)');
      expect(object.borderScaleFactor).toBe(3);
    });

    it('should NOT set object borderColor and borderScaleFactor properties with the values from user settings, even if toggle is active, for circles in highlighter line', () => {
      const object = {
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.lineHighlighter,
        set: jest
          .fn()
          .mockName('object.set')
          .mockImplementation(function (props) {
            return Object.assign(this, props);
          }),
      } as any;
      stateService.canvasSettings$ = of({
        showOutline: true,
        outlineColor: 'red',
        strokeWidth: 4,
      } as CanvasSettings);
      const yellowCode = 'rgba(255, 190, 0, 0.8)';
      const utilities = TestBed.inject(Utilities);

      utilities.setObjectSelectionBehavior(object);

      expect(object.borderColor).toBe(yellowCode);
      expect(object.borderScaleFactor).toBe(3);
    });

    it('should deselect the active object if it is not selectable', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(true);
      const object = {
        takeoffId: 'takeoffId',
        set: jest
          .fn()
          .mockName('object.set')
          .mockImplementation(function (props) {
            return Object.assign(this, props);
          }),
        canvas: {
          getActiveObjects: jest
            .fn()
            .mockName('object.canvas.getActiveObjects')
            .mockImplementation(() => [object]),
          discardActiveObject: jest.fn().mockName('object.canvas.discardActiveObject'),
        },
      } as any;

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.canvas.discardActiveObject).toHaveBeenCalled();
    });
  });

  describe('resetCursorForActiveMode()', () => {
    beforeEach(() => {
      jest.spyOn(Utilities, 'setCursors');
    });

    [true, false].forEach((inProgress) => {
      it('should set pan cursors for pan mode', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.note });
        const utilities = TestBed.inject(Utilities);
        utilities.resetCursorForActiveMode();

        expect(Utilities.setCursors).toHaveBeenCalledWith(CURSORS.pan, CURSORS.pan);
      });
    });

    [MODES.select].forEach((mode) => {
      it('should set activeTool cursors when active run is in progress', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(mode);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.note });
        const utilities = TestBed.inject(Utilities);
        utilities.resetCursorForActiveMode();

        expect(Utilities.setCursors).toHaveBeenCalledWith(CURSORS.activeTool, CURSORS.activeTool);
      });
    });

    [MODES.select].forEach((mode) => {
      it('should set default cursors when no active run in progress ', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(mode);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockReturnValue(undefined);
        const utilities = TestBed.inject(Utilities);
        utilities.resetCursorForActiveMode();

        expect(Utilities.setCursors).toHaveBeenCalledWith(CURSORS.default, CURSORS.hover);
      });
    });
  });

  describe('recalculateLineFromPoint', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should set the rawLength and length to 0 if the line is uncounted', () => {
      const connectedLine = {
        x1: -235.5214188913812,
        x2: 235.5214188913812,
        y1: 3.0507955814945795,
        y2: -3.0507955814945795,
        detailScaleMultiplier: null,
        rawLength: 0,
        counted: false,
        groupType: 'connectedLine',
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn().mockName('fabric.Object.setCoords').mockClear(),
      };
      const testPoint = {
        connections: [
          {
            attach: 'end',
            line: connectedLine,
          },
        ],
      };
      const annotationObject = {
        getAbsoluteCoords() {
          return { left: -287.43058414414793, top: 54.596636965471426 };
        },
      };

      const utilities = TestBed.inject(Utilities);
      utilities.recalculateLineFromPoint(testPoint, <any>annotationObject);

      expect(connectedLine).toEqual(
        expect.objectContaining({
          x2: -287.43058414414793,
          y2: 54.596636965471426,
          rawLength: 0,
          length: 0,
        })
      );
      jest.clearAllMocks();
    });

    it('should set the lineLength to the lineLength * the detailScaleMultiplier if detailScaleMultiplier is set', () => {
      jest.spyOn(Calculate, 'getLineLength').mockReturnValue(25.11111111111111);
      const connectedLine = {
        x1: 15,
        x2: 30,
        y1: 45,
        y2: 60,
        detailScaleMultiplier: 50,
        rawLength: 0,
        counted: true,
        groupType: 'connectedLine',
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn().mockName('fabric.Object.setCoords').mockClear(),
      };
      const testPoint = {
        connections: [
          {
            attach: 'end',
            line: connectedLine,
          },
        ],
      };
      const annotationObject = {
        getAbsoluteCoords() {
          return { left: -287.43058414414793, top: 54.596636965471426 };
        },
      };

      const utilities = TestBed.inject(Utilities);
      utilities.recalculateLineFromPoint(testPoint, <any>annotationObject);

      expect(connectedLine).toEqual(
        expect.objectContaining({
          rawLength: 25.11111111111111,
          length: 1255.56,
        })
      );
    });

    it('should not change lengths if isIsometric', () => {
      const connectedLine = {
        x1: 15,
        x2: 30,
        y1: 45,
        y2: 60,
        detailScaleMultiplier: 50,
        rawLength: 52.12456,
        length: 78.125648,
        counted: true,
        groupType: 'connectedLine',
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn().mockName('fabric.Object.setCoords').mockClear(),
      };
      const testPoint = {
        connections: [
          {
            attach: 'end',
            line: connectedLine,
          },
        ],
        isIsometric: true,
      };
      const annotationObject = {
        getAbsoluteCoords() {
          return { left: -287.43058414414793, top: 54.596636965471426 };
        },
      };

      const utilities = TestBed.inject(Utilities);
      utilities.recalculateLineFromPoint(testPoint, <any>annotationObject);

      expect(connectedLine).toEqual(
        expect.objectContaining({
          rawLength: 52.12456,
          length: 78.125648,
        })
      );
    });
    describe('point is at end of line', () => {
      it('should set properties on the line connected to the point', () => {
        const connectedLine = {
          x1: -235.5214188913812,
          x2: 235.5214188913812,
          y1: 3.0507955814945795,
          y2: -3.0507955814945795,
          detailScaleMultiplier: null,
          rawLength: 0,
          counted: true,
          groupType: 'connectedLine',
          decorations: true,
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn().mockName('fabric.Object.setCoords').mockClear(),
          updateDecorations: jest.fn().mockClear(),
          showDecorations: jest.fn().mockClear(),
        };
        const testPoint = {
          connections: [
            {
              attach: 'end',
              line: connectedLine,
            },
          ],
        };
        const annotationObject = {
          getAbsoluteCoords() {
            return { left: -287.43058414414793, top: 54.596636965471426 };
          },
        };

        const utilities = TestBed.inject(Utilities);
        utilities.recalculateLineFromPoint(testPoint, <any>annotationObject);

        expect(connectedLine).toEqual(
          expect.objectContaining({
            x2: -287.43058414414793,
            y2: 54.596636965471426,
            rawLength: 73.1542,
            length: 73.15,
          })
        );

        expect(connectedLine.updateDecorations).toHaveBeenCalledWith(true);
        expect(connectedLine.showDecorations).toHaveBeenCalledWith(true);
      });
    });

    describe('point is at start of line', () => {
      it('should set properties on the line connected to the point', () => {
        const connectedLine = {
          x1: 235.5214188913812,
          x2: -235.5214188913812,
          y1: -3.0507955814945795,
          y2: 3.0507955814945795,
          detailScaleMultiplier: null,
          rawLength: 0,
          counted: true,
          groupType: 'connectedLine',
          decorations: true,
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn().mockName('fabric.Object.setCoords').mockClear(),
          updateDecorations(update) {},
          showDecorations(show) {},
        };
        jest.spyOn(connectedLine, 'updateDecorations').mockClear();
        jest.spyOn(connectedLine, 'showDecorations').mockClear();
        const testPoint = {
          connections: [
            {
              attach: 'start',
              line: connectedLine,
            },
          ],
        };
        const annotationObject = {
          getAbsoluteCoords() {
            return { left: -287.43058414414793, top: 54.596636965471426 };
          },
        };

        const utilities = TestBed.inject(Utilities);
        utilities.recalculateLineFromPoint(testPoint, <any>annotationObject);

        expect(connectedLine).toEqual(
          expect.objectContaining({
            x1: -287.43058414414793,
            y1: 54.596636965471426,
            rawLength: 73.1542,
            length: 73.15,
          })
        );

        expect(connectedLine.updateDecorations).toHaveBeenCalledWith(true);
        expect(connectedLine.showDecorations).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('cloneDistinct', () => {
    it('should call clone on the object', () => {
      const obj = { clone: jest.fn().mockName('obj.clone') as any } as FabricObjectWith<'id'>;

      const utilities = TestBed.inject(Utilities);
      utilities.cloneDistinct(obj);

      expect(obj.clone).toHaveBeenCalled();
    });

    it("should set the id of the result to 'test'", () => {
      const obj = new fabric.Circle({ id: 'not-test' } as any) as FabricObjectWith<'id'>;
      const utilSpy = jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('test');

      const utilities = TestBed.inject(Utilities);
      const result = utilities.cloneDistinct(obj);

      expect(utilSpy).toHaveBeenCalled();
      expect(result.id).toEqual('test');
    });
  });

  describe('connectLineToCircle', () => {
    it('should set the connection properties on the circle to be the line', () => {
      const line = { id: 'LINE_123' } as ConnectableLine;
      const newCircle = { id: 'NEW_CIRCLE' };

      const utilities = TestBed.inject(Utilities);
      utilities.connectLineToCircle(line, newCircle, 'end');

      expect(connection.connect).toHaveBeenCalledWith(newCircle as Partial<ConnectedObject>, [{ attach: 'end', line }]);
    });
  });

  describe('showAnnotations()', () => {
    [null, undefined, false].forEach((value) => {
      it('should show annotations on canvas for not hidden annotations', () => {
        const annotations = [
          {
            decorations: [],
            hidden: true,
            set: jest.fn().mockName('annotation.set'),
            showDecorations: jest.fn().mockName('annotation.showDecorations'),
          },
          {
            decorations: [],
            hidden: value,
            set: jest.fn().mockName('annotation.set'),
            showDecorations: jest.fn().mockName('annotation.showDecorations'),
          },
        ];

        (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(annotations);

        Utilities.showAnnotations();

        const hiddenAnnotations = annotations.filter((annotation) => annotation.hidden === true);
        const notHiddenAnnotations = annotations.filter((annotation) => annotation.hidden !== true);

        notHiddenAnnotations.forEach((annotation) => {
          expect(annotation.set).toHaveBeenCalledWith({ visible: true });
          expect(annotation.showDecorations).toHaveBeenCalledWith(true);
        });

        hiddenAnnotations.forEach((annotation) => {
          expect(annotation.set).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();
        });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });

    [null, undefined, false].forEach((value) => {
      it('should show not hidden annotations on canvas without decorations if it are not set', () => {
        const annotations = [
          {
            hidden: true,
            set: jest.fn().mockName('annotation.set'),
            showDecorations: jest.fn().mockName('annotation.showDecorations'),
          },
          {
            hidden: value,
            set: jest.fn().mockName('annotation.set'),
            showDecorations: jest.fn().mockName('annotation.showDecorations'),
          },
        ];

        (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(annotations);

        Utilities.showAnnotations();

        const hiddenAnnotations = annotations.filter((annotation) => annotation.hidden === true);
        const notHiddenAnnotations = annotations.filter((annotation) => annotation.hidden !== true);

        notHiddenAnnotations.forEach((annotation) => {
          expect(annotation.set).toHaveBeenCalledWith({ visible: true });
          expect(annotation.showDecorations).not.toHaveBeenCalled();
        });

        hiddenAnnotations.forEach((annotation) => {
          expect(annotation.set).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();
        });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('hideAnnotations()', () => {
    it('should hide annotations on canvas except the provided group types', () => {
      const exceptGroupType = 'except';
      const annotations = [
        {
          groupType: 'not_except',
          decorations: [],
          set: jest.fn().mockName('annotation.set'),
          showDecorations: jest.fn().mockName('annotation.showDecorations'),
        },
        {
          groupType: exceptGroupType,
          decorations: [],
          set: jest.fn().mockName('annotation.set'),
          showDecorations: jest.fn().mockName('annotation.showDecorations'),
        },
      ];

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(annotations);

      const utilities = TestBed.inject(Utilities);
      utilities.hideAnnotations([exceptGroupType]);

      annotations.forEach((annotation) => {
        if (annotation.groupType !== exceptGroupType) {
          expect(annotation.set).toHaveBeenCalledWith({ visible: false });
          expect(annotation.showDecorations).toHaveBeenCalledWith(false);
        } else {
          expect(annotation.set).not.toHaveBeenCalled();
          expect(annotation.showDecorations).not.toHaveBeenCalled();
        }
      });

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should not hide decorations if are not set', () => {
      const annotations = [
        {
          groupType: 'groupType',
          set: jest.fn().mockName('annotation.set'),
          showDecorations: jest.fn().mockName('annotation.showDecorations'),
        },
        {
          groupType: 'groupType',
          set: jest.fn().mockName('annotation.set'),
          showDecorations: jest.fn().mockName('annotation.showDecorations'),
        },
      ];

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(annotations);

      const utilities = TestBed.inject(Utilities);
      utilities.hideAnnotations([]);

      annotations.forEach((annotation) => {
        expect(annotation.set).toHaveBeenCalledWith({ visible: false });
        expect(annotation.showDecorations).not.toHaveBeenCalled();
      });

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('disableAll()', () => {
    it('should disable all annotations on canvas', () => {
      const annotations = [
        {
          groupType: 'groupType1',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          set: jest.fn().mockName('annotation.set'),
        },
        {
          groupType: 'groupType2',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          set: jest.fn().mockName('annotation.set'),
        },
      ];

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(annotations);

      Utilities.disableAll();

      annotations.forEach((annotation) => {
        expect(annotation.set).toHaveBeenCalledWith({ selectable: false, hasControls: false, hasBorders: false });
      });

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('canObjectBeSelected()', () => {
    [
      { isLinkToEstimatingStep: true, isSelectable: false },
      { isLinkToEstimatingStep: false, isSelectable: true },
    ].forEach((testCase) => {
      it(`should set selectable property with ${testCase.isSelectable} when isLinkToEstimatingStep is ${testCase.isLinkToEstimatingStep} and the object cannot be linked with estimating`, () => {
        const object = {
          groupType: AnnotationGroupType.polygon,
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          isLinkToEstimatingStep: testCase.isLinkToEstimatingStep,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          canDraw: true,
        } as TakeoffInProgress);

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(testCase.isSelectable);
      });
    });

    it('objects should not be selectable if autocount context is reviewing on drawing', () => {
      const object = {
        groupType: AnnotationGroupType.polygonWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      jest.spyOn(autocountApi, 'activeContext').mockReturnValue({ type: AutocountContextType.ReviewingOnDrawing });

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(false);
    });

    it('objects could be selectable if autocount context is listing results', () => {
      const object = {
        groupType: AnnotationGroupType.polygonWorkspace,
        set: jest.fn().mockName('object.set'),
        locked: false,
      } as any;

      jest.spyOn(autocountApi, 'activeContext').mockReturnValue({ type: AutocountContextType.ListingResults });

      const utilities = TestBed.inject(Utilities);
      utilities.setObjectSelectionBehavior(object);

      expect(object.selectable).toBe(true);
    });

    [{ isLinkToEstimatingStep: true }, { isLinkToEstimatingStep: false }].forEach((testCase) => {
      it(`should set selectable property with true when isLinkToEstimatingStep is ${testCase.isLinkToEstimatingStep} and the object can be linked with estimating `, () => {
        const object = {
          groupType: AnnotationGroupType.lengthTakeoff,
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          isLinkToEstimatingStep: testCase.isLinkToEstimatingStep,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          canDraw: true,
        } as TakeoffInProgress);

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(true);
      });
    });

    [
      { takeoffEditingDisabled: false, isSelectable: true },
      { takeoffEditingDisabled: true, isSelectable: false },
    ].forEach((testCase) => {
      it(`should set selectable property with ${testCase.isSelectable} for object if the takeoffEditingEnabled is ${testCase.takeoffEditingDisabled} and the object is linked`, () => {
        const object = {
          isLinkToEstimatingStep: false,
          groupType: AnnotationGroupType.autoCountTakeoff,
          takeoffId: 'takeoffId',
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled')
          .mockReturnValue(testCase.takeoffEditingDisabled);

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(testCase.isSelectable);
      });
    });

    [{ takeoffEditingDisabled: false }, { takeoffEditingDisabled: true }].forEach((testCase) => {
      it(`should set selectable property with true for object if the takeoffEditingEnabled is ${testCase.takeoffEditingDisabled} and the object is unlinked`, () => {
        const object = {
          isLinkToEstimatingStep: false,
          groupType: AnnotationGroupType.autoCountTakeoff,
          takeoffId: undefined,
          set: jest.fn().mockName('object.set'),
          locked: false,
        } as any;

        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled')
          .mockReturnValue(testCase.takeoffEditingDisabled);

        const utilities = TestBed.inject(Utilities);
        utilities.setObjectSelectionBehavior(object);

        expect(object.selectable).toBe(true);
      });
    });
  });
});
