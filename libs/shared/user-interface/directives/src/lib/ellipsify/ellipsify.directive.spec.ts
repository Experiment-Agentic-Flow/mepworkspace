import { ElementRef } from '@angular/core';
import { MepEllipsifyDirective } from './ellipsify.directive';

describe('MepEllipsifyDirective', () => {
  const elementRefStub = {
    nativeElement: {
      offsetWidth: 0,
      scrollWidth: 0,
      textContent: '',
    },
  } as ElementRef;

  const rendererStub = {
    setStyle() {},
    setProperty() {},
    setAttribute(domElement: any, attribute: string, textContent: string) {},
    removeAttribute(domElement: any, attribute: string) {},
  };

  it('should create an instance', () => {
    const directive = new MepEllipsifyDirective(elementRefStub, rendererStub as any);
    directive.ngAfterViewInit();
    expect(directive).toBeTruthy();
  });

  it('should hide tooltip when offsetWidth is greater than scroll width', () => {
    elementRefStub.nativeElement.offsetWidth = 15;
    elementRefStub.nativeElement.scrollWidth = 5;
    elementRefStub.nativeElement.textContent = 'test tooltip';
    const removeAttributeSpy = jest.spyOn(rendererStub, 'removeAttribute');
    const directive = new MepEllipsifyDirective(elementRefStub as any, rendererStub as any);
    directive.ngAfterViewInit();

    expect(removeAttributeSpy).toHaveBeenCalledWith(elementRefStub.nativeElement, 'title');
  });

  it('should show tooltip when offsetWidth is less than scroll width', () => {
    elementRefStub.nativeElement.offsetWidth = 10;
    elementRefStub.nativeElement.scrollWidth = 20;
    elementRefStub.nativeElement.textContent = 'test tooltip';
    const setAttributeSpy = jest.spyOn(rendererStub, 'setAttribute');

    const directive = new MepEllipsifyDirective(elementRefStub as any, rendererStub as any);
    directive.ngAfterViewInit();

    expect(setAttributeSpy).toHaveBeenCalledWith(elementRefStub.nativeElement, 'title', 'test tooltip');
  });

  it('should show tooltip when offsetWidth is the same as the scroll width', () => {
    elementRefStub.nativeElement.offsetWidth = 50;
    elementRefStub.nativeElement.scrollWidth = 50;
    elementRefStub.nativeElement.textContent = 'test tooltip';
    const setAttributeSpy = jest.spyOn(rendererStub, 'setAttribute');

    const directive = new MepEllipsifyDirective(elementRefStub as any, rendererStub as any);
    directive.ngAfterViewInit();

    expect(setAttributeSpy).toHaveBeenCalledWith(elementRefStub.nativeElement, 'title', 'test tooltip');
  });
});
