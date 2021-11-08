import { TestBed } from '@angular/core/testing';
import { CanvasRenderer } from './canvas-renderer';

describe('Canvas Renderer', () => {
  let ctx;
  let canvasRenderer;
  const validRadius = 10;
  const validLength = 5;
  const validLengthSecondary = 3;
  const validFill = 'rgba(200, 10, 20, 1)';
  const validStroke = {width: 2, color: 'rgba(15, 214, 35, 1)'};
  const validOffset = {x: 3, y: 5};

  const errorMessageNoFillNoStroke = 'Cannot render shapes with no fill and no stroke.';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ CanvasRenderer ]
    });
    ctx = {
      beginPath: jasmine.createSpy('ctx.beginPath') as any,
      closePath: jasmine.createSpy('ctx.closePath') as any,
      arc: jasmine.createSpy('ctx.arc') as any,
      moveTo: jasmine.createSpy('ctx.moveTo') as any,
      lineTo: jasmine.createSpy('ctx.lineTo') as any,
      stroke: jasmine.createSpy('ctx.stroke') as any,
      fill: jasmine.createSpy('ctx.fill') as any,
      rotate: jasmine.createSpy('ctx.rotate') as any,
    } as CanvasRenderingContext2D;

    canvasRenderer = TestBed.inject(CanvasRenderer);

    canvasRenderer.setCanvasContext(ctx);

    spyOn(canvasRenderer.options, 'renderFill').and.callThrough();
    spyOn(canvasRenderer.options, 'renderStroke').and.callThrough();
  });

  it('should be created', () => {
    expect(canvasRenderer).toBeTruthy();
  });

  describe('renderCircle()', function () {
    it('should render a path with an arc', function () {
      canvasRenderer.renderCircle(validRadius, validFill, validStroke, validOffset);

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledWith(validOffset.x, validOffset.y, validRadius, 0, 2 * Math.PI);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render at [0,0] if not given an offset', function () {
      canvasRenderer.renderCircle(validRadius, validFill, validStroke);
      expect(ctx.arc).toHaveBeenCalledWith(0, 0, validRadius, 0, 2 * Math.PI);
    });

    it('should render fill if given a fill', function () {
      canvasRenderer.renderCircle(validRadius, validFill, validStroke);
      expect(canvasRenderer.options.renderFill).toHaveBeenCalled();
    });

    it('should not render fill if not given a fill', function () {
      canvasRenderer.renderCircle(validRadius, undefined, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke if given a stroke', function () {
      canvasRenderer.renderCircle(validRadius, validFill, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should not render stroke if not given a stroke', function () {
      canvasRenderer.renderCircle(validRadius, validFill, undefined);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });

    it('should throw error if given no fill and no stroke', function () {
      expect(() => canvasRenderer.renderCircle(validRadius, undefined, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((radius) => it(`should throw error if given radius = ${radius}`, function () {
      expect(() => canvasRenderer.renderCircle(radius, validFill, validStroke))
          .toThrow(Error(`Cannot render circles with radius = ${radius}.`));
    }));
  });

  describe('renderCircleOutline()', function () {
    it('should render a path with an arc', function () {
      canvasRenderer.renderCircleOutline(validRadius, validStroke, validOffset);

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledWith(validOffset.x, validOffset.y, validRadius, 0, 2 * Math.PI);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render at [0,0] if not given an offset', function () {
      canvasRenderer.renderCircleOutline(validRadius, validStroke);
      expect(ctx.arc).toHaveBeenCalledWith(0, 0, validRadius, 0, 2 * Math.PI);
    });

    it('should not render fill', function () {
      canvasRenderer.renderCircleOutline(validRadius, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke', function () {
      canvasRenderer.renderCircleOutline(validRadius, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should throw error if given no stroke', function () {
      expect(() => canvasRenderer.renderCircleOutline(validRadius, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((radius) => it(`should throw error if given radius = ${radius}`, function () {
      expect(() => canvasRenderer.renderCircleOutline(radius, validFill, validStroke))
          .toThrow(Error(`Cannot render circles with radius = ${radius}.`));
    }));
  });

  describe('renderCross()', function () {
    it('should render a path with 12 points', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, validFill, validStroke, validOffset);

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalled();
      expect(ctx.moveTo.calls.count()).toEqual(1);
      expect(ctx.lineTo).toHaveBeenCalled();
      expect(ctx.lineTo.calls.count()).toEqual(11);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render at [0,0] if not given an offset', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, validFill, validStroke);
      expect(ctx.moveTo).toHaveBeenCalledWith(-validLength / 2, -validLengthSecondary / 2);
    });

    it('should render fill if given a fill', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, validFill, validStroke);
      expect(canvasRenderer.options.renderFill).toHaveBeenCalled();
    });

    it('should not render fill if not given a fill', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, undefined, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke if given a stroke', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, validFill, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should not render stroke if not given a stroke', function () {
      canvasRenderer.renderCross(validLength, validLengthSecondary, validFill, undefined);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });

    it('should throw error if given no fill and no stroke', function () {
      expect(() => canvasRenderer.renderCross(validRadius, undefined, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((lineLength) => it(`should throw error if given lineLength = ${lineLength}`, function () {
      expect(() => canvasRenderer.renderCross(lineLength, validLengthSecondary, validFill, validStroke))
          .toThrow(Error(`Cannot render crosses with lineLength = ${lineLength}.`));
    }));
  });

  describe('renderCrossDiagonal()', function () {
    it('should render a path with an 12 points rotated by 45deg', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, validFill, validStroke, validOffset);

      expect(ctx.rotate).toHaveBeenCalledWith(1/4 * Math.PI);
      expect(ctx.rotate).toHaveBeenCalledWith(-1/4 * Math.PI);

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalled();
      expect(ctx.moveTo.calls.count()).toEqual(1 + 1); // 1 additional moveTo to create an empty path before resetting rotate; workaround for rotation not being correctly applied by canvas2svg (see MEPLE-4096)
      expect(ctx.lineTo).toHaveBeenCalled();
      expect(ctx.lineTo.calls.count()).toEqual(11);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render at [0,0] if not given an offset', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, validFill, validStroke);
      expect(ctx.moveTo).toHaveBeenCalledWith(-validLength / 2, -validLengthSecondary / 2);
    });

    it('should render fill if given a fill', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, validFill, validStroke);
      expect(canvasRenderer.options.renderFill).toHaveBeenCalled();
    });

    it('should not render fill if not given a fill', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, undefined, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke if given a stroke', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, validFill, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should not render stroke if not given a stroke', function () {
      canvasRenderer.renderCrossDiagonal(validLength, validLengthSecondary, validFill, undefined);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });

    it('should throw error if given no fill and no stroke', function () {
      expect(() => canvasRenderer.renderCrossDiagonal(validRadius, undefined, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((lineLength) => it(`should throw error if given lineLength = ${lineLength}`, function () {
      expect(() => canvasRenderer.renderCrossDiagonal(lineLength, validLengthSecondary, validFill, validStroke))
          .toThrow(Error(`Cannot render crosses with lineLength = ${lineLength}.`));
    }));
  });

  describe('renderSquare()', function () {
    it('should render a square\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderSquare(validLength, validFill, validStroke, validOffset);

      const x1 = validOffset.x - validLength / 2;
      const x2 = validOffset.x + validLength / 2;
      const y1 = validOffset.y - validLength / 2;
      const y2 = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderSquare(validLength, validFill, validStroke);

      const x1 = 0 - validLength / 2;
      const x2 = 0 + validLength / 2;
      const y1 = 0 - validLength / 2;
      const y2 = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render fill if given a fill', function () {
      canvasRenderer.renderSquare(validLength, validFill, validStroke);
      expect(canvasRenderer.options.renderFill).toHaveBeenCalled();
    });

    it('should not render fill if not given a fill', function () {
      canvasRenderer.renderSquare(validLength, undefined, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke if given a stroke', function () {
      canvasRenderer.renderSquare(validLength, validFill, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should not render stroke if not given a stroke', function () {
      canvasRenderer.renderSquare(validLength, validFill, undefined);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });

    it('should throw error if given no fill and no stroke', function () {
      expect(() => canvasRenderer.renderSquare(validLength, undefined, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((sideLength) => it(`should throw error if given sideLength = ${sideLength}`, function () {
      expect(() => canvasRenderer.renderSquare(sideLength, validFill, validStroke))
          .toThrow(Error(`Cannot render squares with sideLength = ${sideLength}.`));
    }));
  });

  describe('renderSquareOutline()', function () {
    it('should render a square\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderSquareOutline(validLength, validStroke, validOffset);

      const x1 = validOffset.x - validLength / 2;
      const x2 = validOffset.x + validLength / 2;
      const y1 = validOffset.y - validLength / 2;
      const y2 = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderSquareOutline(validLength, validStroke);

      const x1 = 0 - validLength / 2;
      const x2 = 0 + validLength / 2;
      const y1 = 0 - validLength / 2;
      const y2 = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should not render fill', function () {
      canvasRenderer.renderSquareOutline(validLength, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke', function () {
      canvasRenderer.renderSquareOutline(validLength, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should throw error if given no stroke', function () {
      expect(() => canvasRenderer.renderSquareOutline(validLength, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((sideLength) => it(`should throw error if given sideLength = ${sideLength}`, function () {
      expect(() => canvasRenderer.renderSquareOutline(sideLength, validStroke))
          .toThrow(Error(`Cannot render squares with sideLength = ${sideLength}.`));
    }));
  });

  describe('renderTriangle()', function () {
    it('should render a triangle\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderTriangle(validLength, validFill, validStroke, validOffset);

      const xTop = validOffset.x;
      const yTop = validOffset.y - validLength / 2;

      const xBottomLeft = validOffset.x - validLength / 2;
      const xBottomRight = validOffset.x + validLength / 2;
      const yBottom = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderTriangle(validLength, validFill, validStroke);

      const xTop = 0;
      const yTop = 0 - validLength / 2;

      const xBottomLeft = 0 - validLength / 2;
      const xBottomRight = 0 + validLength / 2;
      const yBottom = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render fill if given a fill', function () {
      canvasRenderer.renderTriangle(validLength, validFill, validStroke);
      expect(canvasRenderer.options.renderFill).toHaveBeenCalled();
    });

    it('should not render fill if not given a fill', function () {
      canvasRenderer.renderTriangle(validLength, undefined, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke if given a stroke', function () {
      canvasRenderer.renderTriangle(validLength, validFill, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should not render stroke if not given a stroke', function () {
      canvasRenderer.renderTriangle(validLength, validFill, undefined);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });

    it('should throw error if given no fill and no stroke', function () {
      expect(() => canvasRenderer.renderTriangle(validLength, undefined, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((sideLength) => it(`should throw error if given sideLength = ${sideLength}`, function () {
      expect(() => canvasRenderer.renderTriangle(sideLength, validFill, validStroke))
          .toThrow(Error(`Cannot render triangles with sideLength = ${sideLength}.`));
    }));
  });

  describe('renderTriangleOutline()', function () {
    it('should render a triangle\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderTriangleOutline(validLength, validStroke, validOffset);

      const xTop = validOffset.x;
      const yTop = validOffset.y - validLength / 2;

      const xBottomLeft = validOffset.x - validLength / 2;
      const xBottomRight = validOffset.x + validLength / 2;
      const yBottom = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderTriangleOutline(validLength, validStroke);

      const xTop = 0;
      const yTop = 0 - validLength / 2;

      const xBottomLeft = 0 - validLength / 2;
      const xBottomRight = 0 + validLength / 2;
      const yBottom = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should not render fill', function () {
      canvasRenderer.renderTriangleOutline(validLength, validStroke);
      expect(canvasRenderer.options.renderFill).not.toHaveBeenCalled();
    });

    it('should render stroke', function () {
      canvasRenderer.renderTriangleOutline(validLength, validStroke);
      expect(canvasRenderer.options.renderStroke).toHaveBeenCalled();
    });

    it('should throw error if given no stroke', function () {
      expect(() => canvasRenderer.renderTriangleOutline(validLength, undefined))
          .toThrow(Error(errorMessageNoFillNoStroke));
    });

    [null, undefined, '', 'a string', 0, -1].forEach((sideLength) => it(`should throw error if given sideLength = ${sideLength}`, function () {
      expect(() => canvasRenderer.renderTriangleOutline(sideLength, validStroke))
          .toThrow(Error(`Cannot render triangles with sideLength = ${sideLength}.`));
    }));
  });

  describe('renderTransparentCircle()', function () {
    it('should render a path with an arc', function () {
      canvasRenderer.renderTransparentCircle(validRadius, validOffset);

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.arc).toHaveBeenCalledWith(validOffset.x, validOffset.y, validRadius, 0, 2 * Math.PI);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render at [0,0] if not given an offset', function () {
      canvasRenderer.renderTransparentCircle(validRadius);
      expect(ctx.arc).toHaveBeenCalledWith(0, 0, validRadius, 0, 2 * Math.PI);
    });

    it('should fill with rgba(255, 255, 255, 0.01)', function () {
      canvasRenderer.renderTransparentCircle(validRadius, validOffset);
      expect(ctx.fillStyle).toEqual('rgba(255, 255, 255, 0.01)');
    });

    it('should not render stroke', function () {
      canvasRenderer.renderTransparentCircle(validLength);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });
  });

  describe('renderTransparentSquare()', function () {
    it('should render a square\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderTransparentSquare(validLength, validOffset);

      const x1 = validOffset.x - validLength / 2;
      const x2 = validOffset.x + validLength / 2;
      const y1 = validOffset.y - validLength / 2;
      const y2 = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderTransparentSquare(validLength);

      const x1 = 0 - validLength / 2;
      const x2 = 0 + validLength / 2;
      const y1 = 0 - validLength / 2;
      const y2 = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(x1, y1);
      expect(ctx.lineTo).toHaveBeenCalledWith(x1, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y2);
      expect(ctx.lineTo).toHaveBeenCalledWith(x2, y1);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should fill with rgba(255, 255, 255, 0.01)', function () {
      canvasRenderer.renderTransparentSquare(validRadius, validOffset);
      expect(ctx.fillStyle).toEqual('rgba(255, 255, 255, 0.01)');
    });

    it('should not render stroke', function () {
      canvasRenderer.renderTransparentSquare(validRadius, validOffset);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });
  });

  describe('renderTransparentTriangle()', function () {
    it('should render a triangle\'s path using moveTo and lineTo', function () {
      canvasRenderer.renderTransparentTriangle(validLength, validOffset);

      const xTop = validOffset.x;
      const yTop = validOffset.y - validLength / 2;

      const xBottomLeft = validOffset.x - validLength / 2;
      const xBottomRight = validOffset.x + validLength / 2;
      const yBottom = validOffset.y + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should render around [0,0] if not given an offset', function () {
      canvasRenderer.renderTransparentTriangle(validLength);

      const xTop = 0;
      const yTop = 0 - validLength / 2;

      const xBottomLeft = 0 - validLength / 2;
      const xBottomRight = 0 + validLength / 2;
      const yBottom = 0 + validLength / 2;

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.moveTo).toHaveBeenCalledWith(xTop, yTop);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomLeft, yBottom);
      expect(ctx.lineTo).toHaveBeenCalledWith(xBottomRight, yBottom);
      expect(ctx.closePath).toHaveBeenCalled();
    });

    it('should fill with rgba(255, 255, 255, 0.01)', function () {
      canvasRenderer.renderTransparentTriangle(validRadius, validOffset);
      expect(ctx.fillStyle).toEqual('rgba(255, 255, 255, 0.01)');
    });

    it('should not render stroke', function () {
      canvasRenderer.renderTransparentTriangle(validRadius, validOffset);
      expect(canvasRenderer.options.renderStroke).not.toHaveBeenCalled();
    });
  });

  describe('options', function () {
    describe('renderFill()', function () {
      it('should exist', function () {
        expect(typeof canvasRenderer.options.renderFill).toEqual('function');
      });

      // Todo - fix the test
      // it('by default, should render canvas context fill', function () {
      //   canvasRenderer.options.renderFill();
      //   expect(ctx.fill).toHaveBeenCalled();
      // });

      // Todo - fix the test
      // it('after reset, should render canvas context fill', function () {
      //   canvasRenderer.resetOptions();
      //   canvasRenderer.options.renderFill();
      //   expect(ctx.fill).toHaveBeenCalled();
      // });
    });

    describe('renderStroke()', function () {
      it('should exist', function () {
        expect(typeof canvasRenderer.options.renderStroke).toEqual('function');
      });
      // Todo - fix the test
      // it('by default, should render canvas context stroke', function () {
      //   canvasRenderer.options.renderStroke();
      //   expect(ctx.stroke).toHaveBeenCalled();
      // });
      // Todo - fix the test
      // it('after reset, should render canvas context stroke', function () {
      //   canvasRenderer.resetOptions();
      //   canvasRenderer.options.renderStroke();
      //   expect(ctx.stroke).toHaveBeenCalled();
      // });
    });
  });

  describe('resetOptions()', function () {
    let testObject;

    beforeEach(function () {
      testObject = {testFunction: function () {}};
      spyOn(testObject, 'testFunction');
    });

    it('should reset options.renderFill', function () {
      canvasRenderer.options.renderFill = testObject.testFunction;
      canvasRenderer.resetOptions();
      canvasRenderer.options.renderFill();
      expect(testObject.testFunction).not.toHaveBeenCalled();
    });

    it('should reset options.renderStroke', function () {
      canvasRenderer.options.renderStroke = testObject.testFunction;
      canvasRenderer.resetOptions();
      canvasRenderer.options.renderStroke();
      expect(testObject.testFunction).not.toHaveBeenCalled();
    });
  });
});