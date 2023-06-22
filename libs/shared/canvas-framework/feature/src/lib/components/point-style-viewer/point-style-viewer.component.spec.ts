import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PointStyleRenderer } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { PointStyleViewerComponent } from './point-style-viewer.component';

describe('PointStyleViewerComponent', () => {
  let component: PointStyleViewerComponent;
  let fixture: ComponentFixture<PointStyleViewerComponent>;
  let canvasElement: HTMLCanvasElement;

  let pointStyleRenderer: PointStyleRenderer;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;
    canvasElement = undefined;

    pointStyleRenderer = MockService(PointStyleRenderer);
    spyOnAllFunctions(pointStyleRenderer);

    spyOn(window, 'requestAnimationFrame').and.callFake((func) => func(undefined) as any);

    await TestBed.configureTestingModule({
      declarations: [PointStyleViewerComponent],

      providers: [{ provide: PointStyleRenderer, useValue: pointStyleRenderer }],
    }).compileComponents();
  });

  function createComponent(
    options: {
      circleStyle?: string;
      symbolPointId?: string;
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

  it('should set given canvas width and height', function () {
    createComponent({ width: 22, height: 33 });
    expect(canvasElement.width).toBe(22);
    expect(canvasElement.height).toBe(33);
  });

  it('should render (happy)', function () {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
    });

    expect(pointStyleRenderer.render).toHaveBeenCalled();
    let args = (pointStyleRenderer.render as jasmine.Spy).calls.mostRecent().args;
    expect(args[0].ctx).toBe(canvasElement.getContext('2d'));
    expect(args[1].circleStyle).toBe('symbolPoint');
    expect(args[1].symbolPointId).toBe('sp-id');
    expect(args[1].size).toBeCloseTo(19, 1);
    expect(args[1].fill).toBe('black');
    expect(args[1].stroke.color).toBe('black');
    expect(args[1].stroke.width).toBeCloseTo(0.9, 1);

    // should re-render on cache miss:

    (pointStyleRenderer.render as jasmine.Spy).calls.reset();
    spyOn(args[0].ctx, 'clearRect');

    args[1].cacheMissCallback();

    expect(args[0].ctx.clearRect).toHaveBeenCalledBefore(pointStyleRenderer.render);
    expect(args[0].ctx.clearRect).toHaveBeenCalledWith(-11, -16.5, 22, 33);

    args = (pointStyleRenderer.render as jasmine.Spy).calls.mostRecent().args;
    expect(args[0].ctx).toBe(canvasElement.getContext('2d'));
    expect(args[1].circleStyle).toBe('symbolPoint');
    expect(args[1].symbolPointId).toBe('sp-id');
    expect(args[1].size).toBeCloseTo(19, 1);
    expect(args[1].fill).toBe('black');
    expect(args[1].stroke.color).toBe('black');
    expect(args[1].stroke.width).toBeCloseTo(0.9, 1);
  });

  it('should render (given stroke width)', function () {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
      strokeWidth: 7,
    });

    expect(pointStyleRenderer.render).toHaveBeenCalled();
    const args = (pointStyleRenderer.render as jasmine.Spy).calls.mostRecent().args;
    expect(args[1].size).toBeCloseTo(14.8, 1);
    expect(args[1].stroke.width).toBeCloseTo(5.2, 1);
  });

  it('should render (given stroke width and radius)', function () {
    createComponent({
      circleStyle: 'symbolPoint',
      symbolPointId: 'sp-id',
      width: 22,
      height: 33,
      strokeWidth: 4,
      radius: 4,
    });

    expect(pointStyleRenderer.render).toHaveBeenCalled();
    const args = (pointStyleRenderer.render as jasmine.Spy).calls.mostRecent().args;
    expect(args[1].size).toBeCloseTo(13.3, 1);
    expect(args[1].stroke.width).toBeCloseTo(6.7, 1);
  });
});
