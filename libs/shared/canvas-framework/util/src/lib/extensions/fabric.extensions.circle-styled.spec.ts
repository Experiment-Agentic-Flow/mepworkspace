import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { MockService } from 'ng-mocks';
import {CanvasRenderer} from '../renderers/canvas-renderer';
import {PointStyleRenderer} from '../renderers/point-style-renderer';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';

const validRadius = 20;
const validColorFill = 'rgb(255,105,180)';
const validColorStroke = 'rgb(0,0,0)';
const validWidth = 4;

function buildCircle(propertiesExtension) {
  const properties = Object.assign({
    circleStyle: 'circle',
    radius: validRadius,
    fill: validColorFill,
    strokeWidth: validWidth,
    stroke: validColorStroke,
  }, propertiesExtension);
  return new fabric.Circle(properties);
}

describe('FabricExtensionsCircleStyled', () => {
  let fabricExtensionsCircleStyled: FabricExtensionsCircleStyled;
  let toastService: ToastService;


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

  const pointStyleRendererStub = {
    render(){},
    _render(){}
  }
  beforeEach(() => {
    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    fabricExtensionsCircleStyled = TestBed.configureTestingModule({
      providers: [
        { provide: FabricExtensionsCircleStyled },
        { provide: PointStyleRenderer, useFactory: () => pointStyleRendererStub },
        { provide: CanvasRenderer },
      ],
    }).inject(FabricExtensionsCircleStyled);

    fabricExtensionsCircleStyled.initializeExtension();
  });

  describe('_render()', () => {
    ['circle', null, undefined].forEach(cs => it(`should render circle if circleStyle is ${cs}`, function () {
      const pointStyleRenderer = TestBed.inject(PointStyleRenderer) as PointStyleRenderer;
      const properties = {circleStyle: cs};
      const fabricCircle = buildCircle(properties);
      spyOn(pointStyleRenderer, 'render');
      fabricCircle._render(ctx);

      expect(pointStyleRenderer.render).toHaveBeenCalled();
    }));
  });
});
