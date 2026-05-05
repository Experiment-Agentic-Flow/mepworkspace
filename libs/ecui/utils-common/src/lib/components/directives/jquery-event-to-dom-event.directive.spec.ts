import { ElementRef } from '@angular/core';
import { JQueryEventToDomEventDirective } from './jquery-event-to-dom-event.directive';

describe('JQueryEventToDomEventDirective', () => {
  describe('ngOnChanges', () => {
    it('ngOnChanges', () => {
      const eleRef: ElementRef = { nativeElement: { dispatchEvent: () => {} } };
      const subject = new JQueryEventToDomEventDirective(eleRef);
      subject.eventName = 'test,1';
      subject.ngOnChanges({ eventName: <any>{ eventName: 'e,test', previousValue: 'test' } });
      expect(subject.evtNames.length).toBe(2);
      expect(subject.evtNames[0]).toBe('test');
      expect(subject.evtNames[1]).toBe('1');

      // Else part
      subject.eventName = '';
      subject.ngOnChanges({ eventName: <any>{ eventName: 'e' } });
      subject.ngOnChanges({});
      expect(subject.evtNames.length).toBe(2);
    });
  });

  describe('ngOnDestroy', () => {
    it('ngOnDestroy', () => { // COVERAGE_ONLY
      const eleRef: ElementRef = { nativeElement: { dispatchEvent: () => {} } };
      const subject = new JQueryEventToDomEventDirective(eleRef);
      subject.eventName = 'test,2';
      subject.ngOnDestroy();

      expect(subject.eventName.length).toBe(6);

      // Else part
      subject.eventName = '';
      subject.ngOnDestroy();
      expect(subject.eventName.length).toBe(0);
    });
  });
});
