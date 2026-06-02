import { ElementRef } from '@angular/core';
import { SizeToParentDirective } from './size-to-parent.directive';

describe(SizeToParentDirective.name, () => {
  let setStyleSpy: jest.Mock;

  beforeEach(() => {
    jest.resetAllMocks();
    setStyleSpy = jest.fn();
  });

  const createDirective = (parent: any) => {
    const renderer: any = { parentNode: jest.fn().mockReturnValue(parent), setStyle: setStyleSpy };
    const nativeElement = {};
    const eleRef = new ElementRef(nativeElement);
    return { subject: new SizeToParentDirective(renderer, eleRef), nativeElement };
  };

  describe('initialization', () => {
    it('should apply parent height and width styles when initialized', () => {
      const parent = { offsetHeight: 200, offsetWidth: 300 };
      const { subject, nativeElement } = createDirective(parent);

      subject.ngAfterViewInit();

      expect(setStyleSpy).toHaveBeenCalledWith(nativeElement, 'height', '200px');
      expect(setStyleSpy).toHaveBeenCalledWith(nativeElement, 'width', '300px');
      expect(subject._lastHeight).toBe(200);
      expect(subject._lastWidth).toBe(300);
    });
  });

  describe('size change detection', () => {
    it('should not apply any styles when the parent has not been initialized', () => {
      const { subject } = createDirective({ offsetHeight: 100, offsetWidth: 100 });

      subject.ngDoCheck();

      expect(setStyleSpy).not.toHaveBeenCalled();
      expect(subject._lastHeight).toBeUndefined();
      expect(subject._lastWidth).toBeUndefined();
    });

    it('should update height and width styles when parent dimensions change after initialization', () => {
      const parent = { offsetHeight: 200, offsetWidth: 300 };
      const { subject, nativeElement } = createDirective(parent);
      subject.ngAfterViewInit();
      setStyleSpy.mockClear();

      parent.offsetHeight = 400;
      parent.offsetWidth = 500;
      subject.ngDoCheck();

      expect(setStyleSpy).toHaveBeenCalledWith(nativeElement, 'height', '400px');
      expect(setStyleSpy).toHaveBeenCalledWith(nativeElement, 'width', '500px');
      expect(subject._lastHeight).toBe(400);
      expect(subject._lastWidth).toBe(500);
    });

    it('should not update styles when parent dimensions have not changed since last check', () => {
      const parent = { offsetHeight: 200, offsetWidth: 300 };
      const { subject } = createDirective(parent);
      subject.ngAfterViewInit();
      setStyleSpy.mockClear();

      subject.ngDoCheck();

      expect(setStyleSpy).not.toHaveBeenCalled();
    });
  });
});
