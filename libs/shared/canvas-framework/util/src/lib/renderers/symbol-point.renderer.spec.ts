import { TestBed } from '@angular/core/testing';
import {SymbolPoint} from '@hcworkspace/data-models/estimate-models';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CanvasRenderer } from './canvas-renderer';
import { SvgRenderer } from './svg-renderer';
import { SymbolPointRenderer } from './symbol-point.renderer';

fdescribe('Symbol Point Renderer', () => {
  let spyResults, spies;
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

  const svgRendererStub = {
    cachedSVGsByUrl: [],
    setCanvasContext(){},
    renderFromCacheByUrl(){},
    cacheByUrl() {},
    _cacheByUrl(svgUrl){},
    renderSvgGroup(svgGroup, size, fill, strokeColor){},
  };

  const symbolPointsFacadeStub = {
    allSymbolPoints$: of([]),
    loadSymbolPoints() { },
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() { },
    saveSelectedSymbolPointIds() { }
  }
  const VALID_SYMBOL_POINT_ID = 'valid-symbol-point-id';
  const PNG_SYMBOL_POINT_ID = 'valid-symbol-point-id-png'
  const mockSymbolPoints = [
    <SymbolPoint>{
      id: VALID_SYMBOL_POINT_ID,
      fileType: 'svg',
      name: 'mock-symbol',
      url: 'mock-url',
      tags: []
    },
    <SymbolPoint>{
      id: PNG_SYMBOL_POINT_ID,
      fileType: 'png',
      name: 'mock-symbol',
      url: 'mock-url',
      tags: []
    }
  ];
  let canvasRenderer: CanvasRenderer;
  let svgRenderer: SvgRenderer;
  let symbolPointsFacade: SymbolPointsFacade;
  let symbolPointRenderer: SymbolPointRenderer

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CanvasRenderer, useFactory: () => canvasRendererStub },
        { provide: SvgRenderer, useFactory: () => svgRendererStub },
        SymbolPointRenderer,
        { provide: SymbolPointsFacade, useFactory: () => symbolPointsFacadeStub },
        { provide: Store, useFactory: () => ({ select() {} }) },
      ]
    });

    canvasRenderer = TestBed.inject(CanvasRenderer);
    svgRenderer = TestBed.inject(SvgRenderer)
    symbolPointsFacade = TestBed.inject(SymbolPointsFacade);
    symbolPointRenderer = TestBed.inject(SymbolPointRenderer);
    symbolPointsFacade.allSymbolPoints$ = of(mockSymbolPoints);
    spies = {
      canvasRenderer: {
        setCanvasContext: spyOn(canvasRenderer, 'setCanvasContext'),
        renderCircle: spyOn(canvasRenderer, 'renderCircle'),
        renderTransparentCircle: spyOn(canvasRenderer, 'renderTransparentCircle'),
      },
      svgRenderer: {
        cacheByUrl: spyOn(svgRenderer, 'cacheByUrl').and.callFake(() => Promise.resolve()),
        renderFromCacheByUrl: spyOn(svgRenderer, 'renderFromCacheByUrl'),
      },
    };
  });


  const VALID_SIZE = 14;
  const VALID_FILL = '#123456';
  const VALID_STROKE_COLOR = '#abcdef';
  const VALID_STROKE = { color: VALID_STROKE_COLOR };
  const VALID_CACHE_MISS_CALLBACK = jasmine.createSpy('cacheMissCallback');


  describe('render', () => {
    it('should fail when symbolPointId is null or undefined ', () => {
      spyOn(console, 'warn');
      symbolPointRenderer.render(undefined, VALID_SIZE, VALID_FILL, VALID_STROKE);
      expect(console.warn).toHaveBeenCalled();
    });

    it('should render a circle as a fallback when svg render fails', () => {
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(undefined, VALID_SIZE, VALID_FILL, VALID_STROKE);
      expect(spies.canvasRenderer.setCanvasContext).toHaveBeenCalled();
      expect(spies.canvasRenderer.renderCircle).toHaveBeenCalled();
    });

    it('should fail when symbolPoint is not found', () => {
      spyOn(console, 'warn');
      symbolPointRenderer.symbolPoints = [];
      symbolPointRenderer.render(VALID_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE);
      expect(console.warn).toHaveBeenCalled();
    });

    it('should set canvas context and render a transparent circle', () => {
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(VALID_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE);

      expect(spies.svgRenderer.renderFromCacheByUrl).toHaveBeenCalled();
    });

    it('should fail if file type is not svg', () => {
      spyOn(console, 'warn');
      symbolPointRenderer.setCanvasContext({ con: 'text' });
      symbolPointRenderer.render(PNG_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE);
      expect(console.warn).toHaveBeenCalled();
    });

    it('should fail if the ctx is undefined', () => {
      spyOn(console, 'warn');
      symbolPointRenderer.render(PNG_SYMBOL_POINT_ID, VALID_SIZE, VALID_FILL, VALID_STROKE);
      expect(console.warn).toHaveBeenCalled();
    });
  })
});