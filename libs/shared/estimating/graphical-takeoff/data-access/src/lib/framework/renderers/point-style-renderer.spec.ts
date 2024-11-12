import { TestBed } from '@angular/core/testing';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasRenderer } from './canvas-renderer';
import { PointStyleRenderer } from './point-style-renderer';
import { SymbolPointRenderer } from './symbol-point.renderer';

describe('Point Style Renderer', () => {
  const canvasRendererStub = {
    options: null,
    setCanvasContext() {},
    resetOptions() {},
    renderCircle() {},
    renderCircleOutline() {},
    renderCross() {},
    renderCrossDiagonal() {},
    renderSquare() {},
    renderSquareOutline() {},
    renderTriangle() {},
    renderTriangleOutline() {},
    renderTransparentCircle() {},
    renderTransparentSquare() {},
    renderTransparentTriangle() {},
  };

  const symbolPointRendererStub = {
    setCanvasContext() {},
    render() {},
  };

  const ctx = (<any>{
    beginPath() {},
    closePath() {},
    arc() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fill() {},
    rotate() {},
  }) as CanvasRenderingContext2D;

  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation();
    jest.spyOn(console, 'debug').mockImplementation();
    jest.spyOn(console, 'log').mockImplementation();

    TestBed.configureTestingModule({
      providers: [
        { provide: CanvasRenderer, useFactory: () => canvasRendererStub },
        { provide: SymbolPointRenderer, useFactory: () => symbolPointRendererStub },
        PointStyleRenderer,
      ],
    });
  });

  it('should be created', () => {
    const pointStyleRenderer = TestBed.inject(PointStyleRenderer);
    expect(pointStyleRenderer).toBeTruthy();
  });

  describe('render', () => {
    let canvasRenderer;
    let pointStyleRenderer;
    const mockCanvas = <any>{ ctx, options: { renderFill: () => {}, renderStroke: () => {} } };
    const mockStyle = <any>{ circleStyle: 'circle' };

    beforeEach(() => {
      canvasRenderer = TestBed.inject(CanvasRenderer);
      canvasRenderer.options = {};
      pointStyleRenderer = TestBed.inject(PointStyleRenderer);
    });

    it('should call reset options on the canvas renderer', () => {
      jest.spyOn(canvasRenderer, 'resetOptions');
      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.resetOptions).toHaveBeenCalled();
    });

    it('should render a circle if render fails', () => {
      jest.spyOn(canvasRenderer, 'setCanvasContext');
      jest.spyOn(canvasRenderer, 'renderCircle');
      jest.spyOn(console, 'warn');
      jest.spyOn(pointStyleRenderer, '_render').mockImplementation(() => {
        throw '😥';
      });
      pointStyleRenderer.render(mockCanvas, mockStyle);

      expect(console.warn).toHaveBeenCalledWith('Failed to render point style.', '😥');
      expect(canvasRenderer.setCanvasContext).toHaveBeenCalledBefore(canvasRenderer.renderCircle);
      expect(canvasRenderer.renderCircle).toHaveBeenCalledWith(
        AnnotationsConstants.OBJECT_CONSTANTS.DEFAULT.RADIUS,
        'red',
        null
      );
    });
  });

  describe('_render', () => {
    let canvasRenderer;
    let pointStyleRenderer;
    let symbolPointRender;
    const mockCanvas = <any>{ ctx, options: { renderFill: () => {}, renderStroke: () => {} } };
    let mockStyle = <any>{ circleStyle: 'circle' };

    beforeEach(() => {
      canvasRenderer = TestBed.inject(CanvasRenderer);
      canvasRenderer.options = {};
      pointStyleRenderer = TestBed.inject(PointStyleRenderer);
      symbolPointRender = TestBed.inject(SymbolPointRenderer);
    });

    it('should call symbolPointRenderer render method for type symbolPoint', () => {
      jest.spyOn(symbolPointRender, 'render');
      mockStyle = {
        circleStyle: CircleStyle.symbolPoint,
        size: 10,
        fill: 'fill',
        stroke: 'stroke',
        symbolPointId: '123',
      };
      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(symbolPointRender.render).toHaveBeenCalled();
    });

    it('should call renderTransparentCircle and renderCircleOutline on the canvas renderer for type circleOutLine', () => {
      jest.spyOn(canvasRenderer, 'renderTransparentCircle');
      jest.spyOn(canvasRenderer, 'renderCircleOutline');
      mockStyle = { circleStyle: CircleStyle.circleOutline, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentCircle).toHaveBeenCalledWith(mockStyle.size / 2);
      expect(canvasRenderer.renderCircleOutline).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.stroke);
    });

    it('should call renderCross on the canvas renderer for type cross', () => {
      jest.spyOn(canvasRenderer, 'renderCross');
      mockStyle = { circleStyle: CircleStyle.cross, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCross).toHaveBeenCalledWith(
        mockStyle.size,
        mockStyle.size / 3,
        mockStyle.fill,
        mockStyle.stroke
      );
    });

    it('should call renderCrossDiagonal on the canvas renderer for type crossDiagonal', () => {
      jest.spyOn(canvasRenderer, 'renderCrossDiagonal');
      mockStyle = { circleStyle: CircleStyle.crossDiagonal, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCrossDiagonal).toHaveBeenCalledWith(
        mockStyle.size,
        mockStyle.size / 3,
        mockStyle.fill,
        mockStyle.stroke
      );
    });

    it('should call renderSquare on the canvas renderer for type square', () => {
      jest.spyOn(canvasRenderer, 'renderSquare');
      mockStyle = { circleStyle: CircleStyle.square, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderSquare).toHaveBeenCalledWith(mockStyle.size, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderTransparentSquare and renderSquareOutline on the canvas renderer for type squareOutline', () => {
      jest.spyOn(canvasRenderer, 'renderTransparentSquare');
      jest.spyOn(canvasRenderer, 'renderSquareOutline');
      mockStyle = { circleStyle: CircleStyle.squareOutline, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentSquare).toHaveBeenCalledWith(mockStyle.size);
      expect(canvasRenderer.renderSquareOutline).toHaveBeenCalledWith(mockStyle.size, mockStyle.stroke);
    });

    it('should call renderTriangle on the canvas renderer for type triangle', () => {
      jest.spyOn(canvasRenderer, 'renderTriangle');
      mockStyle = { circleStyle: CircleStyle.triangle, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTriangle).toHaveBeenCalledWith(mockStyle.size, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderTransparentTriangle and renderTriangleOutline on the canvas renderer for type triangleOutline', () => {
      jest.spyOn(canvasRenderer, 'renderTransparentTriangle');
      jest.spyOn(canvasRenderer, 'renderTriangleOutline');
      mockStyle = { circleStyle: CircleStyle.triangleOutline, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentTriangle).toHaveBeenCalledWith(mockStyle.size);
      expect(canvasRenderer.renderTriangleOutline).toHaveBeenCalledWith(mockStyle.size, mockStyle.stroke);
    });

    it('should call renderCircle on the canvas renderer for type circle', () => {
      jest.spyOn(canvasRenderer, 'renderCircle');
      mockStyle = { circleStyle: CircleStyle.circle, size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCircle).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderCircle on the canvas renderer for type not defined', () => {
      jest.spyOn(canvasRenderer, 'renderCircle');
      mockStyle = { circleStyle: '', size: 10, fill: 'fill', stroke: 'stroke' };

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCircle).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.fill, mockStyle.stroke);
    });
  });
});
