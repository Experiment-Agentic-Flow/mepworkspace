import { ElementRef, Renderer2 } from '@angular/core';
import { SizeToParentDirective } from './size-to-parent.directive';

export class MockElementRef extends ElementRef {
  nativeElement = {};
}

// TODO: figure out why get error: Can't resolve all parameters for ElementRef
describe(SizeToParentDirective.name, () => {

  describe('ngAfterViewInit', () => {
    it('should set the initial size and update the tracked size when the parent changes', () => {
      const str = {
        nativeElement: {},
        style: { width: '', minWidth: '' },
        readOnly: false,
        offsetLeft: '',
        offsetHeight: '20',
        offsetWidth: '10',
        focus: false
      };
      const eleRef = new ElementRef(str);
      const he: any = { offsetHeight: '20', offsetWidth: '10' };
      const renderer2: any = { parentNode: () => he, setStyle: () => null };
      let subject = new SizeToParentDirective(renderer2, eleRef);
      subject.ngAfterViewInit();

      subject.ngDoCheck();

      expect(subject._lastHeight).toBe(he.offsetHeight);
      expect(subject._lastWidth).toBe(he.offsetWidth);

      const ele: any = { offsetHeight: '10', offsetWidth: '20' };
      const renderer: any = { parentNode: () => ele, setStyle: () => null };
      subject = new SizeToParentDirective(renderer, eleRef);
      subject.ngAfterViewInit();

      subject._lastHeight = 15;
      subject._lastWidth = 25;

      subject.ngDoCheck();

      expect(subject._lastHeight).toBe(ele.offsetHeight);
      expect(subject._lastWidth).toBe(ele.offsetWidth);
    });
  });

  describe('ngDoCheck', () => {
    it('should return early when the parent is unavailable', () => {
      const eleRef = new ElementRef(undefined);
      const he: any = { offsetHeight: '20', offsetWidth: '10' };
      const renderer2: any = { parentNode: () => he, setStyle: () => null };
      const subject = new SizeToParentDirective(renderer2, eleRef);

      subject.ngDoCheck();

      expect(subject._lastHeight).toBeUndefined();
      expect(subject._lastWidth).toBeUndefined();
    });
  });

});
