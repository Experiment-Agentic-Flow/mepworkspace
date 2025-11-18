import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricExtensionsAvoidanceArea } from './fabric.extensions.avoidance-area';

describe('FabricExtensionsAvoidanceArea', () => {
  let points: Array<{ x: number; y: number }>;

  beforeEach(() => {
    points = [
      { x: 10, y: 20 },
      { x: 20, y: 20 },
      { x: 20, y: 40 },
      { x: 10, y: 40 },
    ];

    new FabricExtensionsAvoidanceArea().initialize();
  });

  it('should define fabric.AvoidanceArea', () => {
    expect(fabric.AvoidanceArea).toBeDefined();
  });

  describe('initialize()', () => {
    it('should set defaults if not given options', () => {
      const obj = new fabric.AvoidanceArea(points);

      expect(obj.customDescription).toBe('');
      expect(obj.fontSize).toBe(20);
      expect(obj.fontFamily).toBe('Helvetica');
      expect(obj.fontWeight).toBe('normal');
      expect(obj.type).toBe(AnnotationType.avoidanceArea);
      expect(obj.groupType).toBe(AnnotationGroupType.avoidanceArea);
    });

    it('should set given customDescription', () => {
      const customDescription = 'Avoid this area';
      const obj = new fabric.AvoidanceArea(points, { customDescription });
      expect(obj.customDescription).toBe(customDescription);
    });

    it('should set given fontFamily', () => {
      const fontFamily = 'Comic Sans';
      const obj = new fabric.AvoidanceArea(points, { fontFamily });
      expect(obj.fontFamily).toBe(fontFamily);
    });

    it('should set given fontWeight', () => {
      const fontWeight = 'bold';
      const obj = new fabric.AvoidanceArea(points, { fontWeight });
      expect(obj.fontWeight).toBe(fontWeight);
    });

    it('should call super initialize() with given options', () => {
      const obj = new fabric.AvoidanceArea(points, {});
      jest.spyOn(obj, 'callSuper').mockImplementation();
      const setSpy = jest.spyOn(obj, 'set').mockImplementation();

      const options = { left: 100, top: 50 };

      (obj.initialize as any)(points, options);

      expect(obj.callSuper).toHaveBeenCalledBefore(setSpy);
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', points, options);
    });

    it('should call super initialize() with empty options if not given any', () => {
      const obj = new fabric.AvoidanceArea(points, {});
      jest.spyOn(obj, 'callSuper').mockImplementation();
      const setSpy = jest.spyOn(obj, 'set').mockImplementation();

      (obj.initialize as any)(points);

      expect(obj.callSuper).toHaveBeenCalledBefore(setSpy);
      expect(obj.callSuper).toHaveBeenCalledWith('initialize', points, {});
    });
  });

  describe('_render()', () => {
    it('should call super _render() before custom description', () => {
      const obj = new fabric.AvoidanceArea(points, {
        customDescription: 'No Go Zone',
        fontSize: 16,
        fontFamily: 'Arial',
        fontWeight: 'bold',
        stroke: 'red',
      });
      jest.spyOn(obj, 'callSuper').mockImplementation();

      const ctx: any = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
      } as CanvasRenderingContext2D;

      obj.width = 150;
      obj.height = 100;

      obj._render(ctx);

      expect(obj.callSuper).toHaveBeenCalledWith('_render', ctx);
      expect(obj.callSuper).toHaveBeenCalledBefore(ctx.fillText);
      expect(ctx.fillText).toHaveBeenCalledWith('No Go Zone', -obj.width / 2 + 5, -obj.height / 2 + obj.fontSize + 5);
    });

    it('should set font, fillStyle, custom description', () => {
      const obj = new fabric.AvoidanceArea(points, {
        customDescription: 'Restricted Area',
        fontSize: 18,
        fontFamily: 'Times New Roman',
        fontWeight: 'normal',
        stroke: 'blue',
      });
      jest.spyOn(obj, 'callSuper').mockImplementation();

      const ctx: any = {
        fillText: jest.fn().mockName('ctx.fillText') as any,
        beginPath: jest.fn().mockName('ctx.beginPath') as any,
      } as CanvasRenderingContext2D;

      obj.width = 120;
      obj.height = 80;

      obj._render(ctx);

      expect(ctx.font).toBe('normal 20px Times New Roman');
      expect(ctx.fillStyle).toBe('blue');
      expect(ctx.fillText).toHaveBeenCalledWith(
        'Restricted Area',
        -obj.width / 2 + 5,
        -obj.height / 2 + obj.fontSize + 5
      );
    });
  });

  describe('toObject()', () => {
    it('should include customDescription, fontSize, fontFamily, fontWeight, and type in toObject()', () => {
      const obj = new fabric.AvoidanceArea(points, {});
      jest.spyOn(obj, 'callSuper').mockReturnValue({ func: 'callSuper' });
      jest.spyOn(obj, 'get').mockImplementation((args) => {
        switch (args) {
          case 'customDescription':
            return 'No Entry';
          case 'fontSize':
            return 22;
          case 'fontFamily':
            return 'Verdana';
          case 'fontWeight':
            return 'lighter';
          case 'type':
            return AnnotationType.avoidanceArea;
          default:
            return null;
        }
      });

      const result = obj.toObject();

      expect(obj.callSuper).toHaveBeenCalled();

      expect(result).toEqual({
        customDescription: 'No Entry',
        fontSize: '22',
        fontFamily: 'Verdana',
        fontWeight: 'lighter',
        type: AnnotationType.avoidanceArea,
        func: 'callSuper',
      });
      expect(obj.get).toHaveBeenCalledTimes(5);
    });
  });
});
