import { TestBed } from '@angular/core/testing';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasRenderer } from '../renderers/canvas-renderer';
import { PointStyleRenderer } from '../renderers/point-style-renderer';
import { SymbolPointRenderer } from '../renderers/symbol-point.renderer';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';

const validRadius = 20;
const validColorFill = 'rgb(255,105,180)';
const validColorStroke = 'rgb(0,0,0)';
const validWidth = 4;
const validRenderStroke = { width: validWidth, color: validColorStroke };
const validLeftOffset = 100;
const validTopOffset = 100;

function buildCircle(propertiesExtension) {
  const properties = Object.assign(
    {
      circleStyle: 'circle',
      radius: validRadius,
      fill: validColorFill,
      strokeWidth: validWidth,
      stroke: validColorStroke,
      left: validLeftOffset,
      top: validTopOffset,
    },
    propertiesExtension
  );
  return new fabric.Circle(properties);
}

describe('FabricExtensionsCircleStyled', () => {
  let fabricExtensionsCircleStyled: FabricExtensionsCircleStyled;
  let toastService: ToastService;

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

  const stateServiceStub = {
    symbolPoints$: of([]),
  };
  const symbolPointRendererStub = {
    setCanvasContext() {},
    render() {},
  };

  let symbolPointRenderer;

  beforeEach(() => {
    toastService = MockService(ToastService);
    const spyResults = {
      symbolPointRenderer: {
        render: { toSVG: () => 'svgFromSymbolPointRenderer' },
      },
    };
    spyOnAllFunctions(toastService);

    fabricExtensionsCircleStyled = TestBed.configureTestingModule({
      providers: [
        { provide: FabricExtensionsCircleStyled },
        { provide: PointStyleRenderer },
        { provide: CanvasRenderer },
        { provide: SymbolPointRenderer, useFactory: () => symbolPointRendererStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).inject(FabricExtensionsCircleStyled);

    fabricExtensionsCircleStyled.initializeExtension();
    symbolPointRenderer = TestBed.inject(SymbolPointRenderer);
    spyOn(symbolPointRenderer, 'render').and.callFake(() => spyResults.symbolPointRenderer.render);
    spyOn(symbolPointRenderer, 'setCanvasContext');
  });

  describe('_render()', () => {
    ['circle', null, undefined].forEach((cs) =>
      it(`should render circle if circleStyle is ${cs}`, function () {
        const pointStyleRenderer = TestBed.inject(PointStyleRenderer) as PointStyleRenderer;
        const properties = { circleStyle: cs };
        const fabricCircle = buildCircle(properties);
        spyOn(pointStyleRenderer, 'render');
        fabricCircle._render(ctx);

        expect(pointStyleRenderer.render).toHaveBeenCalled();
      })
    );
    it('should render symbol point if circleStyle is CircleStyle.symbolPoint', function () {
      const properties = { circleStyle: CircleStyle.symbolPoint, symbolPointId: 'test-symbolPointId' };
      const fabricCircle = buildCircle(properties);
      fabricCircle._requestRerender = jasmine.createSpy('_requestRerender');

      fabricCircle._render(ctx);

      expect(symbolPointRenderer.setCanvasContext).toHaveBeenCalledWith(ctx);
      expect(symbolPointRenderer.render).toHaveBeenCalledWith(
        'test-symbolPointId',
        validRadius * 2,
        validColorFill,
        validRenderStroke,
        jasmine.any(Function)
      );

      expect(fabricCircle._requestRerender).not.toHaveBeenCalled();
      const symbolPointCacheMissCallback = symbolPointRenderer.render.calls.mostRecent().args[4];
      symbolPointCacheMissCallback();
      expect(fabricCircle._requestRerender).toHaveBeenCalled();
    });
  });

  describe('toSVG', () => {
    it('should return the svg of the circle style', () => {
      const pointStyleRenderer = TestBed.inject(PointStyleRenderer) as PointStyleRenderer;
      spyOn(pointStyleRenderer, 'toSVG');

      const properties = { circleStyle: CircleStyle.symbolPoint, symbolPointId: 'test-symbolPointId' };
      const fabricCircle = buildCircle(properties);
      fabricCircle.toSVG();
      expect(pointStyleRenderer.toSVG).toHaveBeenCalledWith({
        ...properties,
        size: validRadius * 2,
        fill: validColorFill,
        stroke: { width: validWidth, color: validColorStroke },
        left: validLeftOffset,
        top: validTopOffset,
      });
    });
  });
});
