import { fakeAsync, TestBed } from '@angular/core/testing';
import { DecorationSpecialTypes } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { FabricExtensionsLengthDecoration } from './fabric.extension.length-decoration';

describe('FabricExtensionLengthDecoration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({}).inject(FabricExtensionsLengthDecoration).initializeExtension();
  });

  it('should create an instance', () => {
    expect(new FabricExtensionsLengthDecoration()).toBeTruthy();
  });

  describe('initialize()', () => {
    it('should set default values if not given options', () => {
      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      expect(lengthDecoration.text).toEqual('mock-text');
      expect(lengthDecoration.specialType).toEqual(DecorationSpecialTypes.lengthDecoration);
      expect(lengthDecoration.fontSize).toEqual(16);
    });

    it('should initialize control with options', () => {
      const options: fabric.TextOptions = {
        fontFamily: 'font-Family',
        fontSize: 5,
        fontStyle: 'italic',
        fontWeight: 'font-Weight',
        stroke: 'stroke',
        backgroundColor: 'backgroundColor',
        padding: 10,
        borderColor: 'borderColor',
        selectable: false,
      };

      const lengthDecoration = new fabric.LengthDecoration('mock-text', options);
      expect(lengthDecoration.text).toEqual('mock-text');
      expect(lengthDecoration.specialType).toEqual(DecorationSpecialTypes.lengthDecoration);
      expect(lengthDecoration.fontSize).toEqual(5);
      expect(lengthDecoration.fontFamily).toEqual('font-Family');
      expect(lengthDecoration.fontStyle).toEqual('italic');
      expect(lengthDecoration.fontWeight).toEqual('font-Weight');
      expect(lengthDecoration.stroke).toEqual('stroke');
      expect(lengthDecoration.backgroundColor).toEqual('backgroundColor');
      expect(lengthDecoration.padding).toEqual(10);
      expect(lengthDecoration.borderColor).toEqual('borderColor');
      expect(lengthDecoration.selectable).toEqual(false);
    });
  });

  describe('toObject()', () => {
    it('should callSuper toObject()', () => {
      const obj = new fabric.LengthDecoration('mock-text');
      jest.spyOn(obj, 'callSuper').mockReturnValue({ func: 'callSuper' });

      const result = obj.toObject();
      expect(obj.callSuper).toHaveBeenCalled();
      expect(result).toEqual(
        expect.objectContaining({
          specialType: DecorationSpecialTypes.lengthDecoration,
        })
      );
    });
  });

  describe('render()', () => {
    it('should set fontSize based on canvas zoom if it is different', fakeAsync(() => {
      const canvas = FabricCanvasMock.getCanvas();
      jest.spyOn(canvas, 'getCanvasPanZoom').mockImplementation(() => {
        return { zoomValue: 10, absolutePanX: 1, absolutePanY: 2 };
      });

      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      lengthDecoration.canvas = canvas;

      const setSpy = jest.spyOn(lengthDecoration, 'set').mockImplementation();
      const callSuperSpy = jest.spyOn(lengthDecoration, 'callSuper').mockImplementation();
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
        save: jest.fn().mockName('ctx.save') as any,
        transform: jest.fn().mockName('ctx.transform ') as any,
      } as CanvasRenderingContext2D;

      lengthDecoration.render(ctx);

      expect(setSpy).toHaveBeenCalled();
      const setSpyArgs = setSpy.mock.lastCall as any as Array<any>;
      expect(setSpyArgs[0]).toEqual('fontSize');
      expect(setSpyArgs[1]).toEqual(1.6);
      expect(callSuperSpy).toHaveBeenCalledWith('render', ctx);
    }));

    it('should not set fontSize if it is the same', fakeAsync(() => {
      const canvas = FabricCanvasMock.getCanvas();
      jest.spyOn(canvas, 'getCanvasPanZoom').mockImplementation(() => {
        return { zoomValue: 1, absolutePanX: 1, absolutePanY: 2 };
      });

      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      lengthDecoration.canvas = canvas;

      const setSpy = jest.spyOn(lengthDecoration, 'set').mockImplementation();
      const callSuperSpy = jest.spyOn(lengthDecoration, 'callSuper').mockImplementation();
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
        save: jest.fn().mockName('ctx.save') as any,
        transform: jest.fn().mockName('ctx.transform ') as any,
      } as CanvasRenderingContext2D;

      lengthDecoration.render(ctx);

      expect(setSpy).not.toHaveBeenCalled();
      expect(callSuperSpy).toHaveBeenCalledWith('render', ctx);
    }));

    it('should set fontSize with defaultFontSize = 16 on exception', fakeAsync(() => {
      const canvas = FabricCanvasMock.getCanvas();
      jest.spyOn(canvas, 'getCanvasPanZoom').mockImplementation(() => {
        return { zoomValue: 10, absolutePanX: 1, absolutePanY: 2 };
      });

      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      lengthDecoration.canvas = canvas;

      const setSpy = jest.spyOn(lengthDecoration, 'set').mockImplementation();;
      const callSuperSpy = jest.spyOn(lengthDecoration, 'callSuper').mockImplementation();;
      const calculateFontSizeBasedOnCanvasZoomSpy = jest
        .spyOn(lengthDecoration, 'calculateFontSizeBasedOnCanvasZoom')
        .mockImplementation(() => {
          throw new Error('exception');
        });

      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
        save: jest.fn().mockName('ctx.save') as any,
        transform: jest.fn().mockName('ctx.transform ') as any,
      } as CanvasRenderingContext2D;

      lengthDecoration.render(ctx);

      expect(setSpy).toHaveBeenCalled();
      const setSpyArgs = setSpy.mock.lastCall as any as Array<any>;
      expect(setSpyArgs[0]).toEqual('fontSize');
      expect(setSpyArgs[1]).toEqual(16);

      expect(callSuperSpy).toHaveBeenCalledWith('render', ctx);
      expect(calculateFontSizeBasedOnCanvasZoomSpy).toHaveBeenCalledTimes(1);
      expect(calculateFontSizeBasedOnCanvasZoomSpy).toHaveBeenCalledWith(10, 16);
    }));
  });

  describe('calculateFontSizeBasedOnCanvasZoom()', () => {
    it('should return the maxFontSize parameter if zoom is too small', () => {
      const maxFontSize = 16;
      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      const result = lengthDecoration.calculateFontSizeBasedOnCanvasZoom(0.001, maxFontSize);

      expect(result).toEqual(maxFontSize);
    });

    it('should return fontSize = 1 if zoom is too big', () => {
      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      const result = lengthDecoration.calculateFontSizeBasedOnCanvasZoom(1000, 16);

      expect(result).toEqual(1);
    });

    it('should calculate font size based on canvas zoom', () => {
      const maxFontSize = 16;
      const lengthDecoration = new fabric.LengthDecoration('mock-text');
      const result = lengthDecoration.calculateFontSizeBasedOnCanvasZoom(10, maxFontSize);

      expect(result).toEqual(1.6);
    });
  });
});
