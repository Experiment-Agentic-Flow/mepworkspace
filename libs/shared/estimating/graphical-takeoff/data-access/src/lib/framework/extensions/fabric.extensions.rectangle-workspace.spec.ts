import { fabric } from 'fabric';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';

describe('FabricExtensionsRectangleWorkspace', () => {
  beforeEach(() => {
    FabricExtensionsRectangleWorkspace.initialize(true);
  });

  it('should define fabric.PolyVertex', () => {
    expect(fabric.RectangleWorkspace).toBeDefined();
  });

  describe('initialize()', () => {
    it('should set defaults if not given options', () => {
      const obj = new fabric.RectangleWorkspace();
      expect(obj.label).toBe('');
      expect(obj.fontSize).toBe(10);
      expect(obj.fontFamily).toBe('Helvetica');
      expect(obj.fontWeight).toBe('normal');
      expect(obj.type).toBe('rectangleWorkspace');
      expect(obj.groupType).toBe('rectangleWorkspace');
    });

    it('should set given label', () => {
      const label = 'Workspace 33';
      const obj = new fabric.RectangleWorkspace({ label });
      expect(obj.label).toBe(label);
    });

    it('should set given fontSize', () => {
      const fontSize = 13;
      const obj = new fabric.RectangleWorkspace({ fontSize });
      expect(obj.fontSize).toBe(fontSize);
    });

    it('should set given fontFamily', () => {
      const fontFamily = 'Comic Sans';
      const obj = new fabric.RectangleWorkspace({ fontFamily });
      expect(obj.fontFamily).toBe(fontFamily);
    });

    it('should set given fontWeight', () => {
      const fontWeight = 'bold';
      const obj = new fabric.RectangleWorkspace({ fontWeight });
      expect(obj.fontWeight).toBe(fontWeight);
    });

    it('should call super initialize() with given options', () => {
      const obj = new fabric.RectangleWorkspace({});
      jest.spyOn(obj, 'callSuper');
      jest.spyOn(obj, 'set');

      const options = { left: 100, top: 50 };
      obj.initialize(options);

      expect(obj.callSuper).toHaveBeenCalledBefore(jest.spyOn(obj, 'set'));
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', options);
    });

    it('should call super initialize() with empty options if not given any', () => {
      const obj = new fabric.RectangleWorkspace({});
      jest.spyOn(obj, 'callSuper');
      jest.spyOn(obj, 'set');

      obj.initialize();

      expect(obj.callSuper).toHaveBeenCalledBefore(jest.spyOn(obj, 'set'));
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', {});
    });
  });

  describe('cacheProperties', () => {
    it('should include Rect cache properties', () => {
      fabric.Rect.prototype.cacheProperties.forEach((prop) => {
        expect(fabric.RectangleWorkspace.prototype.cacheProperties.includes(prop)).toBe(true);
      });
    });

    it('should include label', () => {
      expect(fabric.RectangleWorkspace.prototype.cacheProperties.includes('label')).toBe(true);
    });
  });

  describe('_render()', () => {
    it('if size is valid, it should render label text', () => {
      const obj = new fabric.RectangleWorkspace({
        fontWeight: 'bold',
        fontSize: 16,
        fontFamily: 'Arial',
        stroke: 'pink',
        label: 'My Workspace',
      });
      jest.spyOn(obj, 'callSuper').mockImplementation();
      obj.isValidSize = () => true;
      obj.width = 100;
      obj.height = 400;
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
      } as CanvasRenderingContext2D;

      obj._render(ctx);

      expect(ctx.font).toBe('bold 16px Arial');
      expect(ctx.fillStyle).toBe('pink');
      expect(ctx.fillText).toHaveBeenCalledWith('My Workspace', -45, -179);
    });

    it('if size is valid, it should call super _render() before rendering text', () => {
      const obj = new fabric.RectangleWorkspace({});
      obj.isValidSize = () => true;
      jest.spyOn(obj, 'callSuper').mockImplementation();
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
      } as CanvasRenderingContext2D;

      obj._render(ctx);

      expect(obj.callSuper).toHaveBeenCalledBefore(ctx.fillText as jest.Mock);
      expect(obj.callSuper).toHaveBeenCalledWith('_render', ctx);
    });

    it('if size is NOT valid, it should only call super _render() but NOT render text', () => {
      const obj = new fabric.RectangleWorkspace({});
      obj.isValidSize = () => false;
      jest.spyOn(obj, 'callSuper').mockImplementation();
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
      } as CanvasRenderingContext2D;

      obj._render(ctx);

      expect(obj.callSuper).toHaveBeenCalledWith('_render', ctx);
      expect(ctx.fillText).not.toHaveBeenCalled();
    });
  });
});
