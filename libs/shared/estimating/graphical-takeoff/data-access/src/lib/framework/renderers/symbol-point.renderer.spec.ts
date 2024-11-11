import { TestBed } from '@angular/core/testing';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasRenderer } from './canvas-renderer';
import { SvgRenderer } from './svg-renderer';
import { SymbolPointRenderer } from './symbol-point.renderer';

describe('Symbol Point Renderer', () => {
  let spies;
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

  const svgRendererStub = {
    cachedSVGsByUrl: [],
    setCanvasContext() {},
    renderFromCacheByUrl() {},
    cacheByUrl() {},
    _cacheByUrl(svgUrl) {},
    renderSvgGroup(svgGroup, size, fill, strokeColor) {},
    outputSVGGroup(url, options) {},
  };

  const VALID_SYMBOL_POINT_ID = 'valid-symbol-point-id';
  const PNG_SYMBOL_POINT_ID = 'valid-symbol-point-id-png';
  const mockSymbolPoints = [
    <SymbolPoint>{
      id: VALID_SYMBOL_POINT_ID,
      fileType: 'svg',
      name: 'mock-symbol',
      url: 'mock-url-1',
      tags: [],
    },
    <SymbolPoint>{
      id: PNG_SYMBOL_POINT_ID,
      fileType: 'png',
      name: 'mock-symbol',
      url: 'mock-url-2',
      tags: [],
    },
  ];
  const stateServiceStub = {
    symbolPoints$: of(mockSymbolPoints),
  };
  let canvasRenderer: CanvasRenderer;
  let svgRenderer: SvgRenderer;
  let symbolPointRenderer: SymbolPointRenderer;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CanvasRenderer, useFactory: () => canvasRendererStub },
        { provide: SvgRenderer, useFactory: () => svgRendererStub },
        SymbolPointRenderer,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Store, useFactory: () => ({ select() {} }) },
      ],
    });

    canvasRenderer = TestBed.inject(CanvasRenderer);
    svgRenderer = TestBed.inject(SvgRenderer);
    symbolPointRenderer = TestBed.inject(SymbolPointRenderer);
    spies = {
      canvasRenderer: {
        setCanvasContext: jest.spyOn(canvasRenderer, 'setCanvasContext'),
        renderCircle: jest.spyOn(canvasRenderer, 'renderCircle'),
        renderTransparentCircle: jest.spyOn(canvasRenderer, 'renderTransparentCircle'),
      },
      svgRenderer: {
        cacheByUrl: jest.spyOn(svgRenderer, 'cacheByUrl').mockImplementation(() => Promise.resolve()),
        renderFromCacheByUrl: jest.spyOn(svgRenderer, 'renderFromCacheByUrl'),
      },
    };
  });

  const VALID_SIZE = 14;
  const VALID_FILL = '#123456';
  const VALID_STROKE_COLOR = '#abcdef';
  const VALID_STROKE = { color: VALID_STROKE_COLOR };
  const VALID_CACHE_MISS_CALLBACK = jest.fn().mockName('cacheMissCallback');

  describe('render', () => {
    it('should fail when symbolPointId is null or undefined ', () => {
      jest.spyOn(console, 'debug');
      symbolPointRenderer.render(undefined, VALID_SIZE, VALID_FILL, VALID_STROKE, VALID_CACHE_MISS_CALLBACK);
      expect(console.debug).toHaveBeenCalled();
    });

    it('should render a circle as a fallback when svg render fails', () => {
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(undefined, VALID_SIZE, VALID_FILL, VALID_STROKE, VALID_CACHE_MISS_CALLBACK);
      expect(spies.canvasRenderer.setCanvasContext).toHaveBeenCalled();
      expect(spies.canvasRenderer.renderCircle).toHaveBeenCalled();
    });

    it('should fail when symbolPoint is not found', () => {
      jest.spyOn(console, 'debug');
      symbolPointRenderer.render(
        VALID_SYMBOL_POINT_ID,
        VALID_SIZE,
        VALID_FILL,
        VALID_STROKE,
        VALID_CACHE_MISS_CALLBACK
      );
      expect(console.debug).toHaveBeenCalled();
    });

    it('should set canvas context and render a transparent circle', () => {
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(
        VALID_SYMBOL_POINT_ID,
        VALID_SIZE,
        VALID_FILL,
        VALID_STROKE,
        VALID_CACHE_MISS_CALLBACK
      );

      expect(spies.svgRenderer.renderFromCacheByUrl).toHaveBeenCalled();
    });

    it('should fail if file type is not svg', () => {
      jest.spyOn(console, 'debug');
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(PNG_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE, VALID_CACHE_MISS_CALLBACK);
      expect(console.debug).toHaveBeenCalled();
    });

    it('should fail if the ctx is undefined', () => {
      jest.spyOn(console, 'debug');
      symbolPointRenderer.render(PNG_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE, VALID_CACHE_MISS_CALLBACK);
      expect(console.debug).toHaveBeenCalled();
    });
  });

  describe('cacheSymbolPoints', () => {
    it('it should cache symbol points by url so they can be reused', async () => {
      const symbolPoints = [VALID_SYMBOL_POINT_ID, PNG_SYMBOL_POINT_ID];
      await symbolPointRenderer.cacheSymbolPoints(symbolPoints);
      expect(svgRenderer.cacheByUrl).toHaveBeenCalledTimes(2);
    });
  });
});
