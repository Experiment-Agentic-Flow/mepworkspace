import { fabric } from 'fabric';
import { FabricExtensionsPolygonWorkspace } from './fabric.extensions.polygon-workspace';

describe('FabricExtensionsPolygonWorkspace', () => {
  let points: Array<{ x: number; y: number }>;

  beforeEach(() => {
    points = [
      { x: 10, y: 20 },
      { x: 20, y: 20 },
      { x: 20, y: 40 },
      { x: 10, y: 40 },
    ];
    FabricExtensionsPolygonWorkspace.initialize(true);
  });

  it('should define fabric.PolygonWorkspace', () => {
    expect(fabric.PolygonWorkspace).toBeDefined();
  });

  describe('initialize()', () => {
    it('should set defaults if not given options', () => {
      const obj = new fabric.PolygonWorkspace(points);
      expect(obj.label).toBe('');
      expect(obj.fontSize).toBe(10);
      expect(obj.fontFamily).toBe('Helvetica');
      expect(obj.fontWeight).toBe('normal');
      expect(obj.type).toBe('polygonWorkspace');
      expect(obj.groupType).toBe('polygonWorkspace');
    });

    it('should set given label', () => {
      const label = 'Workspace 33';
      const obj = new fabric.PolygonWorkspace(points, { label });
      expect(obj.label).toBe(label);
    });

    it('should set given fontSize', () => {
      const fontSize = 13;
      const obj = new fabric.PolygonWorkspace(points, { fontSize });
      expect(obj.fontSize).toBe(fontSize);
    });

    it('should set given fontFamily', () => {
      const fontFamily = 'Comic Sans';
      const obj = new fabric.PolygonWorkspace(points, { fontFamily });
      expect(obj.fontFamily).toBe(fontFamily);
    });

    it('should set given fontWeight', () => {
      const fontWeight = 'bold';
      const obj = new fabric.PolygonWorkspace(points, { fontWeight });
      expect(obj.fontWeight).toBe(fontWeight);
    });

    it('should call super initialize() with given options', () => {
      const obj = new fabric.PolygonWorkspace(points, {});
      jest.spyOn(obj, 'callSuper');
      jest.spyOn(obj, 'set');

      const options = { left: 100, top: 50 };
      (obj.initialize as any)(points, options);

      expect(obj.callSuper).toHaveBeenCalledBefore(jest.spyOn(obj, 'set'));
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', points, options);
    });

    it('should call super initialize() with empty options if not given any', () => {
      const obj = new fabric.PolygonWorkspace(points, {});
      jest.spyOn(obj, 'callSuper');
      jest.spyOn(obj, 'set');

      (obj.initialize as any)(points);

      expect(obj.callSuper).toHaveBeenCalledBefore(jest.spyOn(obj, 'set'));
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', points, {});
    });
  });

  describe('cacheProperties', () => {
    it('should include Polygon cache properties', () => {
      fabric.Polygon.prototype.cacheProperties.forEach((prop) => {
        expect(fabric.PolygonWorkspace.prototype.cacheProperties.includes(prop)).toBe(true);
      });
    });

    it('should include label', () => {
      expect(fabric.PolygonWorkspace.prototype.cacheProperties.includes('label')).toBe(true);
    });
  });

  describe('_render()', () => {
    it('should render label text', () => {
      const obj = new fabric.PolygonWorkspace(points, {
        fontWeight: 'bold',
        fontSize: 16,
        fontFamily: 'Arial',
        stroke: 'pink',
        label: 'My Workspace',
      });
      jest.spyOn(obj, 'callSuper').mockImplementation();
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

    it('should call super _render() before rendering text', () => {
      const obj = new fabric.PolygonWorkspace(points, {});
      jest.spyOn(obj, 'callSuper').mockImplementation();
      const ctx = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
      } as CanvasRenderingContext2D;

      obj._render(ctx);

      expect(obj.callSuper).toHaveBeenCalledBefore(jest.spyOn(ctx, 'fillText'));
      expect(obj.callSuper).toHaveBeenCalledWith('_render', ctx);
    });
  });

  describe('toObject()', () => {
    it('should callSuper toObject()', () => {
      const obj = new fabric.PolygonWorkspace(points, {});
      jest.spyOn(obj, 'callSuper').mockReturnValue({ func: 'callSuper' });
      jest.spyOn(obj, 'get').mockImplementation((args) => {
        return args as any;
      });

      const result = obj.toObject();
      expect(obj.callSuper).toHaveBeenCalled();
      expect(result).toEqual({
        fontFamily: 'fontFamily',
        fontSize: 'fontSize',
        fontWeight: 'fontWeight',
        func: 'callSuper',
        label: 'label',
        type: 'type',
      });
      expect(obj.get).toHaveBeenCalledTimes(5);
    });
  });

  describe('fromObject()', () => {
    it('should create a fabric polygon workspace from object', () => {
      jest.spyOn(fabric.Object, '_fromObject');

      fabric.PolygonWorkspace.fromObject({});
      expect(fabric.Object._fromObject).toHaveBeenCalledWith(
        'PolygonWorkspace',
        {} as fabric.Object,
        undefined,
        'points'
      );
    });
  });
});
