import { TestBed } from '@angular/core/testing';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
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

function buildCircle(propertiesExtension = null) {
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
    jest.spyOn(symbolPointRenderer, 'render').mockImplementation(() => spyResults.symbolPointRenderer.render);
    jest.spyOn(symbolPointRenderer, 'setCanvasContext');
  });

  describe('_render()', () => {
    ['circle', null, undefined].forEach((cs) =>
      it(`should render circle if circleStyle is ${cs}`, function () {
        const pointStyleRenderer = TestBed.inject(PointStyleRenderer) as PointStyleRenderer;
        const properties = { circleStyle: cs };
        const fabricCircle = buildCircle(properties);
        jest.spyOn(pointStyleRenderer, 'render');
        fabricCircle._render(ctx);

        expect(pointStyleRenderer.render).toHaveBeenCalled();
      })
    );
    it('should render symbol point if circleStyle is CircleStyle.symbolPoint', function () {
      const properties = { circleStyle: CircleStyle.symbolPoint, symbolPointId: 'test-symbolPointId' };
      const fabricCircle = buildCircle(properties);
      fabricCircle._requestRerender = jest.fn().mockName('_requestRerender');

      fabricCircle._render(ctx);

      expect(symbolPointRenderer.setCanvasContext).toHaveBeenCalledWith(ctx);
      expect(symbolPointRenderer.render).toHaveBeenCalledWith(
        'test-symbolPointId',
        validRadius * 2,
        validColorFill,
        validRenderStroke,
        expect.any(Function)
      );

      expect(fabricCircle._requestRerender).not.toHaveBeenCalled();
      const symbolPointCacheMissCallback = symbolPointRenderer.render.mock.lastCall[4];
      symbolPointCacheMissCallback();
      expect(fabricCircle._requestRerender).toHaveBeenCalled();
    });
  });

  describe('_toSVG()', function () {
    it('should return an array of strings', function () {
      const fabricCircle = buildCircle();

      const svgArray = fabricCircle._toSVG() as any;

      expect(Array.isArray(svgArray)).toBe(true);
      expect(svgArray.every((x) => typeof x === 'string')).toBe(true);
    });

    it(`should include basic circle markup`, function () {
      const fabricCircle = buildCircle({ radius: 14 });

      const svg = (fabricCircle._toSVG() as any).join();

      expect(svg.startsWith('<circle')).toBe(true);
      expect(svg.includes('COMMON_PARTS')).toBe(true);
      expect(svg.includes('r="14"')).toBe(true);
      expect(svg.endsWith('/>\n')).toBe(true);
    });

    it(`should include circleStyle and symbolPointId`, function () {
      const properties = { circleStyle: 'someStyle', symbolPointId: '12ran-d3om' };
      const fabricCircle = buildCircle(properties);

      const svg = (fabricCircle._toSVG() as any).join();

      expect(svg.includes('circleStyle="someStyle"'));
      expect(svg.includes('symbolPointId="12ran-d3om"'));
    });
  });

  describe('fromElement()', function () {
    it('should parse symbolPointId that begins with a digit as string', function (done) {
      const element = document.createElement('circle');
      element.setAttribute('r', '14');
      element.setAttribute('circleStyle', CircleStyle.symbolPoint);
      element.setAttribute('symbolPointId', '12ran-d3om');

      (fabric.Circle.fromElement as any)(element, (result) => {
        expect(result.symbolPointId).toBe('12ran-d3om');
        done();
      });
    });
  });

  describe('convert to SVG and back', function () {
    it('happy', function (done) {
      const props = {
        circleStyle: CircleStyle.symbolPoint,
        symbolPointId: '12ran-d3om',
        angle: -270,
        flipX: true,
        flipY: true,
      };
      const initialCircle = buildCircle(props);

      const svg = initialCircle.toSVG();

      fabric.loadSVGFromString(svg, (results) => {
        const result = results[0] as any;
        expect(result.type).toBe('circle');
        expect(result.circleStyle).toBe(CircleStyle.symbolPoint);
        expect(result.symbolPointId).toBe('12ran-d3om');
        expect(result.angle).toBe(-270);
        expect(result.flipX).toBe(true);
        expect(result.flipY).toBe(true);
        expect(result.radius).toBe(validRadius);
        expect(result.fill).toBe(validColorFill);
        expect(result.strokeWidth).toBe(validWidth);
        expect(result.stroke).toBe(validColorStroke);
        done();
      });
    });

    describe('angle', function () {
      [
        { initial: null, expected: 0 },
        { initial: undefined, expected: 0 },
        { initial: 0, expected: 0 },
        { initial: 90, expected: 90 },
        { initial: -180, expected: -180 },
      ].forEach((testCase) =>
        it(`should convert angle="${testCase.initial}" to ${testCase.expected}`, function (done) {
          const initialCircle = buildCircle({ angle: testCase.initial });

          const svg = initialCircle.toSVG();

          fabric.loadSVGFromString(svg, (results) => {
            const result = results[0];
            expect(result.angle).toBe(testCase.expected);
            done();
          });
        })
      );
    });

    ['flipX', 'flipY'].forEach((flipProp) => {
      describe(flipProp, function () {
        [
          { initial: null, expected: false },
          { initial: undefined, expected: false },
          { initial: false, expected: false },
          { initial: true, expected: true },
        ].forEach((testCase) =>
          it(`should convert ${flipProp}="${testCase.initial}" to ${testCase.expected}`, function (done) {
            const initialCircle = buildCircle({ [flipProp]: testCase.initial });

            const svg = initialCircle.toSVG();

            fabric.loadSVGFromString(svg, (results) => {
              const result = results[0];
              expect(result[flipProp]).toBe(testCase.expected);
              done();
            });
          })
        );
      });
    });
  });
});
