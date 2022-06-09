import { TestBed } from '@angular/core/testing';
import { CIRCLE_STYLES } from '@hcworkspace/data-models/estimate-models';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import {  CanvasRenderer  } from './canvas-renderer';
import { PointStyleRenderer } from './point-style-renderer';
import { SymbolPointRenderer } from './symbol-point.renderer';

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
    toSVG(){},
  };

  const symbolPointRendererStub = {
    setCanvasContext(){},
    render(){},
    toSVG(){},
  };
  const symbolPointsFacadeStub = {
    allSymbolPoints$: of(),
    loadSymbolPoints() { },
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() { },
    saveSelectedSymbolPointIds() { }
  }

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
        { provide: SymbolPointRenderer, useFactory: () => symbolPointRendererStub },
        PointStyleRenderer,
        { provide: SymbolPointsFacade, useFactory: () => symbolPointsFacadeStub },
        { provide: Store, useFactory: () => ({ select() {} }) },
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

    it('should render a circle if render fails', () =>{
      spyOn(canvasRenderer, 'renderCircle');
      spyOn(console,'warn');
      spyOn(pointStyleRenderer, '_render').and.throwError('something went wrong');
      pointStyleRenderer.render(mockCanvas, mockStyle);

      expect(console.warn).toHaveBeenCalled();
      expect(canvasRenderer.renderCircle).toHaveBeenCalled();
    });
  });


  describe('_render',() => {
    let canvasRenderer;
    let pointStyleRenderer;
    let symbolPointRender;
    const mockCanvas = <any>{ctx, options: { renderFill: () =>{}, renderStroke: () => {}} };
    let mockStyle = <any>{ circleStyle:'circle' };

    beforeEach(() => {
      canvasRenderer = TestBed.inject(CanvasRenderer);
      canvasRenderer.options = {};
      pointStyleRenderer = TestBed.inject(PointStyleRenderer);
      symbolPointRender = TestBed.inject(SymbolPointRenderer);
    });

    it('should call symbolPointRenderer render method for type symbolPoint', () => {
      spyOn(symbolPointRender, 'render');
      mockStyle = { circleStyle: CIRCLE_STYLES.symbolPoint, size: 10, fill: 'fill', stroke: 'stroke', symbolPointId: '123'};
      pointStyleRenderer.render(mockCanvas, mockStyle);
      expect(symbolPointRender.render).toHaveBeenCalled();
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

  describe('toSVG', () => {
    it('should call symbolPointRender toSVG of circle style is symbol point', () =>{
      const mockRenderStyle =  {
        circleStyle: CIRCLE_STYLES.symbolPoint,
        symbolPointId: 'symbolPointId-1',
        size: '',
        fill: '',
        stroke: {color: ''},
        left: 0,
        top: 0
      };
      const symbolPointRenderer = TestBed.inject(SymbolPointRenderer);
      const pointStyleRenderer = TestBed.inject(PointStyleRenderer);
      spyOn(symbolPointRenderer, 'toSVG');

      pointStyleRenderer.toSVG(mockRenderStyle);

      expect(symbolPointRenderer.toSVG).toHaveBeenCalledWith(mockRenderStyle.symbolPointId, '', '', '', 0, 0);
    })

    const { circle, circleOutline, cross, crossDiagonal, square, squareOutline, triangle, triangleOutline } = CIRCLE_STYLES;
    [circle, circleOutline, cross, crossDiagonal, square, squareOutline, triangle, triangleOutline].forEach((circleStyle) =>{
      it(`should call canvasRenderer toSVG method for circle style ${circleStyle}`, () =>{
        const mockRenderStyle =  {
          circleStyle,
          size: '',
          fill: '',
          stroke: { color: ''},
          left: 0,
          top: 0
        };
        const canvasRenderer = TestBed.inject(CanvasRenderer);
        spyOn(canvasRenderer, 'toSVG');

        const pointStyleRenderer = TestBed.inject(PointStyleRenderer);
        pointStyleRenderer.toSVG(mockRenderStyle);

        expect(canvasRenderer.toSVG).toHaveBeenCalledWith(circleStyle, mockRenderStyle.size, mockRenderStyle.fill, mockRenderStyle.stroke, 0, 0);
      })
    })

  });
});