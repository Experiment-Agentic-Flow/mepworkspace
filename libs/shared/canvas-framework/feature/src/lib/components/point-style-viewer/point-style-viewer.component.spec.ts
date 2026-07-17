import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PointStyleRenderer, SvgRenderer } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { PointStyleViewerComponent } from './point-style-viewer.component';

describe('PointStyleViewerComponent', () => {
  let component: PointStyleViewerComponent;
  let fixture: ComponentFixture<PointStyleViewerComponent>;
  let canvasElement: HTMLCanvasElement;

  let pointStyleRenderer: PointStyleRenderer;
  let svgRenderer: SvgRenderer;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;
    canvasElement = undefined;

    pointStyleRenderer = MockService(PointStyleRenderer);
    spyOnAllFunctions(pointStyleRenderer);

    svgRenderer = MockService(SvgRenderer);
    spyOnAllFunctions(svgRenderer);

    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((func) => func(undefined) as any);

    await TestBed.configureTestingModule({
      imports: [PointStyleViewerComponent],
      providers: [
        { provide: PointStyleRenderer, useValue: pointStyleRenderer },
        { provide: SvgRenderer, useValue: svgRenderer },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent(
    options: {
      circleStyle?: string;
      symbolPointId?: string;
      svgContent?: string;
      fill?: string;
      strokeColor?: string;
      strokeWidth?: number;
      radius?: number;
      width?: number;
      height?: number;
    } = {}
  ) {
    fixture = TestBed.createComponent(PointStyleViewerComponent);
    component = fixture.componentInstance;

    Object.entries(options).forEach(([key, value]) => {
      component[key] = value;
    });
    fixture.detectChanges();

    canvasElement = (fixture.nativeElement as HTMLElement).firstChild as HTMLCanvasElement;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set default canvas width and height', () => {
    createComponent();
    expect(canvasElement.width).toBe(44);
    expect(canvasElement.height).toBe(44);
  });

  it('should set given canvas width and height', () => {
    createComponent({ width: 22, height: 33 });
    expect(canvasElement.width).toBe(22);
    expect(canvasElement.height).toBe(33);
  });

  it('should render circle styled (happy)', () => {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
    });

    expect(svgRenderer.renderFromString).not.toHaveBeenCalled();
    expect(pointStyleRenderer.render).toHaveBeenCalled();
    let args = (pointStyleRenderer.render as jest.Mock).mock.lastCall;
    expect(args[0].ctx).toBe(canvasElement.getContext('2d'));
    expect(args[1].circleStyle).toBe('symbolPoint');
    expect(args[1].symbolPointId).toBe('sp-id');
    expect(args[1].size).toBeCloseTo(19, 1);
    expect(args[1].fill).toBe('black');
    expect(args[1].stroke.color).toBe('black');
    expect(args[1].stroke.width).toBeCloseTo(0.95, 1);

    // should re-render on cache miss:

    (pointStyleRenderer.render as jest.Mock).mockClear();
    jest.spyOn(args[0].ctx, 'clearRect').mockImplementation();

    args[1].cacheMissCallback();

    expect(args[0].ctx.clearRect).toHaveBeenCalledBefore(pointStyleRenderer.render as jest.Mock);
    expect(args[0].ctx.clearRect).toHaveBeenCalledWith(-11, -16.5, 22, 33);

    args = (pointStyleRenderer.render as jest.Mock).mock.lastCall;
    expect(args[0].ctx).toBe(canvasElement.getContext('2d'));
    expect(args[1].circleStyle).toBe('symbolPoint');
    expect(args[1].symbolPointId).toBe('sp-id');
    expect(args[1].size).toBeCloseTo(19, 1);
    expect(args[1].fill).toBe('black');
    expect(args[1].stroke.color).toBe('black');
    expect(args[1].stroke.width).toBeCloseTo(0.95, 1);
  });

  it('should render circle styled (given stroke width)', () => {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
      strokeWidth: 7,
    });

    expect(svgRenderer.renderFromString).not.toHaveBeenCalled();
    expect(pointStyleRenderer.render).toHaveBeenCalled();
    const args = (pointStyleRenderer.render as jest.Mock).mock.lastCall;
    expect(args[1].size).toBeCloseTo(14.8, 1);
    expect(args[1].stroke.width).toBeCloseTo(5.2, 1);
  });

  it('should render circle styled (given stroke width and radius)', () => {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
      strokeWidth: 4,
      radius: 4,
    });

    expect(svgRenderer.renderFromString).not.toHaveBeenCalled();
    expect(pointStyleRenderer.render).toHaveBeenCalled();
    const args = (pointStyleRenderer.render as jest.Mock).mock.lastCall;
    expect(args[1].size).toBeCloseTo(13.3, 1);
    expect(args[1].stroke.width).toBeCloseTo(6.7, 1);
  });

  it('should render given svg content', () => {
    createComponent({
      svgContent: '<svg>test</svg>',
      width: 222,
      height: 333,
    });

    expect(pointStyleRenderer.render).not.toHaveBeenCalled();

    expect(svgRenderer.setCanvasContext).toHaveBeenCalledWith(canvasElement.getContext('2d'));
    expect(svgRenderer.setCanvasContext).toHaveBeenCalledBefore(svgRenderer.renderFromString as jest.Mock);

    let args = (svgRenderer.renderFromString as jest.Mock).mock.lastCall;
    expect(args[0]).toBe('<svg>test</svg>');
    expect(args[1]).toBeCloseTo(219, 1);
    expect(args[2]).toBe('black');
    expect(args[3]).toBe('black');
  });

  describe('ngOnChanges', () => {
    it('should render on changes if svgContent is set', () => {
      createComponent({
        circleStyle: 'symbolPoint',
        symbolPointId: 'sp-id',
        width: 22,
        height: 33,
        svgContent: '<svg>test</svg>',
      });

      (pointStyleRenderer.render as jest.Mock).mockClear();
      (svgRenderer.setCanvasContext as jest.Mock).mockClear();
      (svgRenderer.renderFromString as jest.Mock).mockClear();

      component.circleStyle = 'symbolPoint2';
      component.symbolPointId = 'sp-id2';
      component.strokeColor = 'red';
      component.fill = 'blue';
      component.strokeWidth = 5;
      component.radius = 4;

      component.ngOnChanges();

      expect(svgRenderer.renderFromString).toHaveBeenCalledOnce();
      expect(svgRenderer.setCanvasContext).toHaveBeenCalledOnce();
      expect(pointStyleRenderer.render).not.toHaveBeenCalled();
    });

    it('should render circle style if svgContent is not set', () => {
      createComponent({
        circleStyle: 'symbolPoint',
        symbolPointId: 'sp-id',
        width: 22,
        height: 33,
      });

      (pointStyleRenderer.render as jest.Mock).mockClear();
      (svgRenderer.setCanvasContext as jest.Mock).mockClear();
      (svgRenderer.renderFromString as jest.Mock).mockClear();

      component.ngOnChanges();

      expect(svgRenderer.renderFromString).not.toHaveBeenCalled();
      expect(svgRenderer.setCanvasContext).not.toHaveBeenCalled();
      expect(pointStyleRenderer.render).toHaveBeenCalledOnce();
    });
  });
});
