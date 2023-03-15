import { MepEllipsifyDirective } from './ellipsify.directive';

describe('MepEllipsifyDirective', () => {
  const elementRefStub = {
    nativeElement: { offsetWidth: 0, scrollWidth: 0 },
  };

  const rendererStub = {
    setStyle() {},
    setProperty() {},
    setAttribute() {},
    removeAttribute() {},
  };

  it('should create an instance', () => {
    const directive = new MepEllipsifyDirective(elementRefStub, rendererStub as any);
    directive.ngAfterViewInit();
    expect(directive).toBeTruthy();
  });

  it('should show tooltip when ellipsis is shown', () => {
    elementRefStub.nativeElement.offsetWidth = 0;
    elementRefStub.nativeElement.scrollWidth = 0;
    const removeAttributeSpy = spyOn(rendererStub, 'removeAttribute');
    const directive = new MepEllipsifyDirective(elementRefStub as any, rendererStub as any);
    directive.ngAfterViewInit();

    expect(removeAttributeSpy).toHaveBeenCalled();
  });

  it('should hide tooltip when ellipsis is not shown', () => {
    elementRefStub.nativeElement.offsetWidth = 10;
    elementRefStub.nativeElement.scrollWidth = 20;
    const setAttributeSpy = spyOn(rendererStub, 'setAttribute');
    const directive = new MepEllipsifyDirective(elementRefStub as any, rendererStub as any);
    directive.ngAfterViewInit();

    expect(setAttributeSpy).toHaveBeenCalled();
  });
});
