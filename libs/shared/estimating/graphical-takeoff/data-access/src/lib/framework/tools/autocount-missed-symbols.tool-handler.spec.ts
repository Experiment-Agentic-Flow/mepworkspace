import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import {
  CanvasTool,
  FabricReviewCircle,
  MiscFabricGroupType,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants, { REVIEW_COLOR } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { AutocountMissedSymbolsToolHandler } from './autocount-missed-symbols.tool-handler';

describe('AutoCountMissedSymbolTool', () => {
  let utilities: Utilities;
  let tool: AutocountMissedSymbolsToolHandler;
  let autocountApi: AutocountApi;
  let objectFactory: ObjectFactory;
  let injector: Injector;
  let canvas: fabric.Canvas;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let calculate: Calculate;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({ x: e.clientX + 100, y: e.clientY + 100 }));

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: MiscFabricGroupType.autocountMissedSymbol } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    autocountApi = MockService(AutocountApi, {
      toggleAddingMissedSymbols: () => {},
      pendingMissedSymbolsChanged: () => {},
      get activeContext() {
        return signal({ type: AutocountContextType.AddingMissedSymbols, radius: 50 } as AutocountContext);
      },
    });
    spyOnAllFunctions(autocountApi);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    TestBed.configureTestingModule({
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: Calculate, useValue: calculate },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    });

    injector = TestBed.inject(Injector);

    tool = new AutocountMissedSymbolsToolHandler(injector);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not missedSymbol', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return false if active mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const result = tool.isActive();

      expect(result).toBe(false);
    });

    it('should return true if tool name is missedSymbol and mode is not pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({ name: MiscFabricGroupType.autocountMissedSymbol })
      );

      const result = tool.isActive();

      expect(result).toBe(true);
    });
  });

  describe('onMouseUp', () => {
    it('should not add a missed symbol if the mouse event is not a left click', () => {
      tool.onMouseUp({ e: { button: 1 } as MouseEvent });
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.add).not.toHaveBeenCalled();
    });

    it('should add a missed symbol if the mouse event is a left click', () => {
      const radius = 100;
      const mouseEvent = { e: { button: 0 } as MouseEvent };
      canvas.getPointer = jest.fn().mockReturnValue({ x: 100, y: 100 });
      jest
        .spyOn(autocountApi, 'activeContext')
        .mockReturnValue({ type: AutocountContextType.AddingMissedSymbols, radius: radius });
      const options: Partial<FabricReviewCircle> = {
        groupType: MiscFabricGroupType.autocountMissedSymbol,
        stroke: REVIEW_COLOR.borderGreen,
        vertexStroke: REVIEW_COLOR.borderGreen,
        fill: REVIEW_COLOR.fillGreen,
        baseFill: REVIEW_COLOR.fillGreen,
      };
      const missedSymbol = { id: 1, left: 100, top: 100 } as FabricReviewCircle;
      const coords = { x: 100, y: 100 };
      objectFactory.buildCircleForReview = jest.fn().mockReturnValue(missedSymbol);
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coords);
      jest.spyOn(autocountApi, 'pendingMissedSymbolsChanged');

      tool.onMouseUp(mouseEvent);

      expect(canvas.getPointer as any).toHaveBeenCalledWith(mouseEvent.e); //as any to avoid type error
      expect(objectFactory.buildCircleForReview).toHaveBeenCalledWith(options, 100, 100, radius);
      expect(autocountApi.pendingMissedSymbolsChanged).toHaveBeenCalledWith([coords]);

      expect(canvas.add).toHaveBeenCalledWith(missedSymbol);
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should add a missed symbol with a default radius of 50 if the mouse event is a left click and the context is not AddingMissedSymbols', () => {
      const defaultRadius = 50;
      const mouseEvent = { e: { button: 0 } as MouseEvent };
      canvas.getPointer = jest.fn().mockReturnValue({ x: 100, y: 100 });
      jest.spyOn(autocountApi, 'activeContext').mockReturnValue({ type: AutocountContextType.DrawingPrimarySearch });
      const options: Partial<FabricReviewCircle> = {
        groupType: MiscFabricGroupType.autocountMissedSymbol,
        stroke: REVIEW_COLOR.borderGreen,
        vertexStroke: REVIEW_COLOR.borderGreen,
        fill: REVIEW_COLOR.fillGreen,
        baseFill: REVIEW_COLOR.fillGreen,
      };
      const missedSymbol = { id: 1, left: 100, top: 100 } as FabricReviewCircle;
      const coords = { x: 100, y: 100 };
      objectFactory.buildCircleForReview = jest.fn().mockReturnValue(missedSymbol);
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coords);
      jest.spyOn(autocountApi, 'pendingMissedSymbolsChanged');

      tool.onMouseUp(mouseEvent);

      expect(canvas.getPointer as any).toHaveBeenCalledWith(mouseEvent.e); //as any to avoid type error
      expect(objectFactory.buildCircleForReview).toHaveBeenCalledWith(options, 100, 100, defaultRadius);
      expect(autocountApi.pendingMissedSymbolsChanged).toHaveBeenCalledWith([coords]);

      expect(canvas.add).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should remove a missed symbol if the same spot is left clicked', () => {
      const radius = 100;
      const mouseEvent = { e: { button: 0 } as MouseEvent };
      canvas.getPointer = jest.fn().mockReturnValue({ x: 100, y: 100 });
      jest.spyOn(autocountApi, 'activeContext').mockReturnValue(
        { type: AutocountContextType.AddingMissedSymbols, radius: radius }
      );
      const missedSymbol = { id: 1, left: 100, top: 100 } as FabricReviewCircle;
      missedSymbol.containsPoint = jest.fn().mockReturnValue(true);

      objectFactory.buildCircleForReview = jest.fn().mockReturnValue(missedSymbol);

      const coords = { x: 100, y: 100 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coords);
      jest.spyOn(autocountApi, 'pendingMissedSymbolsChanged');

      //Add a missed symbol
      tool.onMouseUp(mouseEvent);
      //Removed the missed symbol added earlier
      tool.onMouseUp(mouseEvent);

      expect(autocountApi.pendingMissedSymbolsChanged).toHaveBeenCalledWith([coords]);
      expect(canvas.remove).toHaveBeenCalledWith(missedSymbol);
      expect(canvas.requestRenderAll).toHaveBeenCalledTimes(2);
    });
  });

  describe('onKeyDown', () => {
    it('should not call toggleAddingMissedSymbols if the key entered is not enter', () => {
      jest.spyOn(autocountApi, 'toggleAddingMissedSymbols');
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(autocountApi.toggleAddingMissedSymbols).not.toHaveBeenCalled();
    });

    it('should call toggleAddingMissedSymbols if the key entered is enter', () => {
      jest.spyOn(autocountApi, 'toggleAddingMissedSymbols');
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(autocountApi.toggleAddingMissedSymbols).toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should call resetToolState', () => {
      const data = tool.cancelRun({ isExternal: true });

      expect(canvas.remove).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
      expect(data).toEqual({ isExternal: true });
    });
  });
});
