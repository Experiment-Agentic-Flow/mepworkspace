import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { KeyboardEventsHandler } from './keyboard-events.handler';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsHandler', () => {
  let service: KeyboardEventsHandler;
  let keyboardEventsProcessor: KeyboardEventsProcessor;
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

    keyboardEventsProcessor = MockService(KeyboardEventsProcessor);
    spyOnAllFunctions(keyboardEventsProcessor);

    TestBed.configureTestingModule({
      imports: [],
      providers: [KeyboardEventsHandler, { provide: KeyboardEventsProcessor, useValue: keyboardEventsProcessor }],
    });
    service = TestBed.inject(KeyboardEventsHandler);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('bindDocumentEvents', () => {
    describe('paste event', () => {
      it('should call keyboardEventsProcessor.onPaste on paste event if toggleListeningToKeyboardEvents is true and active element is body', () => {
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);
        service.bindDocumentEvents();

        document.dispatchEvent(new ClipboardEvent('paste'));

        expect(keyboardEventsProcessor.onPaste).toHaveBeenCalled();
      });

      it('should not call keyboardEventsProcessor.onPaste on paste event if toggleListeningToKeyboardEvents is false', () => {
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new ClipboardEvent('paste'));

        expect(keyboardEventsProcessor.onPaste).not.toHaveBeenCalled();
      });

      it('should not call keyboardEventsProcessor.onPaste on paste event if toggleListeningToKeyboardEvents is true but the active element is not Body', () => {
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new ClipboardEvent('paste'));

        expect(keyboardEventsProcessor.onPaste).not.toHaveBeenCalled();
      });
    });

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
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is false ', () => {
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).not.toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is true but the active element is not Body ', () => {
        spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).not.toHaveBeenCalled();
      });
    });

    describe('keyUp event', () => {
      [true, false].forEach((listenToKeyboardEventsValue) => {
        it('should Call onKeyUp and pass correct value for listenToKeyboardEventsValue', () => {
          spyOnProperty(document, 'activeElement').and.returnValue(<any>{ tagName: 'BODY' });
          service.toggleListeningToKeyboardEvents(listenToKeyboardEventsValue);
          const keyupEvent = new KeyboardEvent('keyup');
          service.bindDocumentEvents();
          document.dispatchEvent(keyupEvent);

          expect(keyboardEventsProcessor.onKeyUp).toHaveBeenCalledWith(keyupEvent, listenToKeyboardEventsValue);
        });
      });
    });

    describe('blur event', () => {
      it('should Call resetActiveEvents', () => {
        service.bindDocumentEvents();
        window.dispatchEvent(new Event('blur'));

        expect(keyboardEventsProcessor.turnOffKeyboardOverrides).toHaveBeenCalled();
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
