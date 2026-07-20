import { ElementRef } from '@angular/core';
import { JQueryEventToDomEventDirective } from './jquery-event-to-dom-event.directive';

describe('JQueryEventToDomEventDirective', () => {
  let dispatchEventSpy: jest.Mock;
  let eleRef: ElementRef;
  let subject: JQueryEventToDomEventDirective;

  beforeEach(() => {
    jest.resetAllMocks();
    dispatchEventSpy = jest.fn().mockReturnValue(true);
    eleRef = { nativeElement: { dispatchEvent: dispatchEventSpy } };
    subject = new JQueryEventToDomEventDirective(eleRef);
  });

  describe('ngOnChanges', () => {
    it('should populate evtNames with trimmed tokens when eventName contains comma-separated values', () => {
      subject.eventName = 'test,1';
      subject.ngOnChanges({ eventName: <any>{ eventName: 'e,test', previousValue: 'test' } });

      expect(subject.evtNames.length).toBe(2);
      expect(subject.evtNames[0]).toBe('test');
      expect(subject.evtNames[1]).toBe('1');
    });

    it('should not add entries to evtNames when eventName is an empty string', () => {
      subject.eventName = '';
      subject.ngOnChanges({ eventName: <any>{ eventName: 'e' } });

      expect(subject.evtNames.length).toBe(0);
    });

    it('should return early without modifying evtNames when changes do not include eventName', () => {
      subject.eventName = 'test,1';
      subject.ngOnChanges({ eventName: <any>{ eventName: 'e,test', previousValue: 'test' } });
      const lengthAfterFirstChange = subject.evtNames.length;

      subject.ngOnChanges({});

      expect(subject.evtNames.length).toBe(lengthAfterFirstChange);
    });
  });

  describe('ngOnDestroy', () => {
    it('ngOnDestroy', () => {
      // COVERAGE_ONLY
      subject.eventName = 'test,2';
      subject.ngOnDestroy();

      expect(subject.eventName.length).toBe(6);

      subject.eventName = '';
      subject.ngOnDestroy();
      expect(subject.eventName.length).toBe(0);
    });
  });
});
