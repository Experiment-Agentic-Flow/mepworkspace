import { TestBed } from '@angular/core/testing';
import { CIRCLE_STYLES } from '@hcworkspace/data-models/estimate-models';
import { CanvasRenderer } from './canvas-renderer';
import {PointStyleRenderer} from './point-style-renderer';

describe('Point Style Renderer', () => {
  const canvasRendererStub = {
    options: null,
    setCanvasContext(){},
    resetOptions(){},
    renderCircle(){},
    renderCircleOutline(){},
    renderCross(){},
    renderCrossDiagonal(){},
    renderSquare(){},
    renderSquareOutline(){},
    renderTriangle(){},
    renderTriangleOutline(){},
    renderTransparentCircle(){},
    renderTransparentSquare(){},
    renderTransparentTriangle(){},
  };

  const ctx = <any> {
    beginPath(){},
    closePath(){},
    arc(){},
    moveTo(){},
    lineTo(){},
    stroke(){},
    fill(){},
    rotate(){},
  } as CanvasRenderingContext2D;



  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        { provide: CanvasRenderer, useFactory: () => canvasRendererStub },
        PointStyleRenderer
      ]
    });


  });

  it('should be created', () => {
    const pointStyleRenderer = TestBed.inject(PointStyleRenderer);
    expect(pointStyleRenderer).toBeTruthy();
  });

  describe('render',() => {
    let canvasRenderer;
    let pointStyleRenderer;
    const mockCanvas = <any>{ctx, options: { renderFill: () =>{}, renderStroke: () => {}} };
    const mockStyle = <any>{ circleStyle:'circle' };

    beforeEach(() => {
      canvasRenderer = TestBed.inject(CanvasRenderer);
      canvasRenderer.options = {};
      pointStyleRenderer = TestBed.inject(PointStyleRenderer);
    });

    it('should call reset options on the canvas renderer', () => {
        spyOn(canvasRenderer, 'resetOptions');
        pointStyleRenderer.render(mockCanvas, mockStyle);
        expect(canvasRenderer.resetOptions).toHaveBeenCalled();
    });
  });


  describe('_render',() => {
    let canvasRenderer;
    let pointStyleRenderer;
    const mockCanvas = <any>{ctx, options: { renderFill: () =>{}, renderStroke: () => {}} };
    let mockStyle = <any>{ circleStyle:'circle' };

    beforeEach(() => {
      canvasRenderer = TestBed.inject(CanvasRenderer);
      canvasRenderer.options = {};
      pointStyleRenderer = TestBed.inject(PointStyleRenderer);
    });

    it('should call renderTransparentCircle and renderCircleOutline on the canvas renderer for type circleOutLine', () => {
      spyOn(canvasRenderer, 'renderTransparentCircle');
      spyOn(canvasRenderer, 'renderCircleOutline');
      mockStyle = { circleStyle: CIRCLE_STYLES.circleOutline, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentCircle).toHaveBeenCalledWith(mockStyle.size / 2);
      expect(canvasRenderer.renderCircleOutline).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.stroke);
    });

    it('should call renderCross on the canvas renderer for type cross', () => {
      spyOn(canvasRenderer, 'renderCross');
      mockStyle = { circleStyle: CIRCLE_STYLES.cross, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCross).toHaveBeenCalledWith(mockStyle.size, mockStyle.size / 3, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderCrossDiagonal on the canvas renderer for type crossDiagonal', () => {
      spyOn(canvasRenderer, 'renderCrossDiagonal');
      mockStyle = { circleStyle: CIRCLE_STYLES.crossDiagonal, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCrossDiagonal).toHaveBeenCalledWith(mockStyle.size, mockStyle.size / 3, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderSquare on the canvas renderer for type square', () => {
      spyOn(canvasRenderer, 'renderSquare');
      mockStyle = { circleStyle: CIRCLE_STYLES.square, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderSquare).toHaveBeenCalledWith(mockStyle.size, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderTransparentSquare and renderSquareOutline on the canvas renderer for type squareOutline', () => {
      spyOn(canvasRenderer, 'renderTransparentSquare');
      spyOn(canvasRenderer, 'renderSquareOutline');
      mockStyle = { circleStyle: CIRCLE_STYLES.squareOutline, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentSquare).toHaveBeenCalledWith(mockStyle.size);
      expect(canvasRenderer.renderSquareOutline).toHaveBeenCalledWith(mockStyle.size, mockStyle.stroke);
    });

    it('should call renderTriangle on the canvas renderer for type triangle', () => {
      spyOn(canvasRenderer, 'renderTriangle');
      mockStyle = { circleStyle: CIRCLE_STYLES.triangle, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTriangle).toHaveBeenCalledWith(mockStyle.size, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderTransparentTriangle and renderTriangleOutline on the canvas renderer for type triangleOutline', () => {
      spyOn(canvasRenderer, 'renderTransparentTriangle');
      spyOn(canvasRenderer, 'renderTriangleOutline');
      mockStyle = { circleStyle: CIRCLE_STYLES.triangleOutline, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderTransparentTriangle).toHaveBeenCalledWith(mockStyle.size);
      expect(canvasRenderer.renderTriangleOutline).toHaveBeenCalledWith(mockStyle.size, mockStyle.stroke);
    });

    it('should call renderCircle on the canvas renderer for type circle', () => {
      spyOn(canvasRenderer, 'renderCircle');
      mockStyle = { circleStyle: CIRCLE_STYLES.circle, size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCircle).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.fill, mockStyle.stroke);
    });

    it('should call renderCircle on the canvas renderer for type not defined', () => {
      spyOn(canvasRenderer, 'renderCircle');
      mockStyle = { circleStyle: '', size: 10, fill: 'fill', stroke: 'stroke'};

      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(canvasRenderer.renderCircle).toHaveBeenCalledWith(mockStyle.size / 2, mockStyle.fill, mockStyle.stroke);
    });
  });
});