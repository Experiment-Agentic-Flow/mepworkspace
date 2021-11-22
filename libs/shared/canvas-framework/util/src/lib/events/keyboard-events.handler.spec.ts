import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { KeyboardEventsHandler } from './keyboard-events.handler';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsHandler', () => {
  let service: KeyboardEventsHandler;
  beforeEach(() => {
    ActiveCanvas.canvas = <any>{
      getSelectionElement() {
        return { id: '1232' };
      },
    };

    ActiveCanvas.foregroundCanvas = <any>{
      getSelectionElement() {
        return { id: '1232' };
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        KeyboardEventsHandler,
        { provide: KeyboardEventsProcessor, useFactory: () => MockService(KeyboardEventsProcessor) },
      ],
    });
    service = TestBed.inject(KeyboardEventsHandler);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('bindDocumentEvents', () => {
    describe('mouseDown event', () => {
      it('should bind to the document mouseDown event', () => {
        spyOn(service, 'toggleListeningToKeyboardEvents').and.returnValue();

        service.bindDocumentEvents();

        document.dispatchEvent(new MouseEvent('mousedown'));

        expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalled();
      });
    });

    describe('keyDown event', () => {
      it('should Call onKeyDown if toggleListeningToKeyboardEvents is true and active element is body', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyDown');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(processorSpy).toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is false ', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyDown');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(processorSpy).not.toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is true but the active element is not Body ', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyDown');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(processorSpy).not.toHaveBeenCalled();
      });
    });

    describe('keyUp event', () => {
      it('should Call onKeyUp if toggleListeningToKeyboardEvents is true and active element is body', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyUp');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keyup'));

        expect(processorSpy).toHaveBeenCalled();
      });

      it('should not Call onKeyUp if toggleListeningToKeyboardEvents is false ', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyUp');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keyup'));

        expect(processorSpy).not.toHaveBeenCalled();
      });

      it('should not Call onKeyUp if toggleListeningToKeyboardEvents is true but the active element is not Body ', () => {
        const keyboardProcessor = TestBed.inject(KeyboardEventsProcessor);
        const processorSpy = spyOn(keyboardProcessor, 'onKeyUp');
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keyup'));

        expect(processorSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('unbindDocumentEvents', () => {
    it('should set listening keyboard events to false', () => {
      service.bindDocumentEvents();

      spyOn(service, 'toggleListeningToKeyboardEvents');
      service.unbindDocumentEvents();

      expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });

    it('should set listening keyboard events to false even if the document events were not bound', () => {
      spyOn(service, 'toggleListeningToKeyboardEvents');
      service.unbindDocumentEvents();

      expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });
  });
});
