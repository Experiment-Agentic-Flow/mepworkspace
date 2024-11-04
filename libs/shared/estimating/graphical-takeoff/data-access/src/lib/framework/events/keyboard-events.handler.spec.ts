import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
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
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);
        service.bindDocumentEvents();

        document.dispatchEvent(new Event('paste'));

        expect(keyboardEventsProcessor.onPaste).toHaveBeenCalled();
      });

      it('should not call keyboardEventsProcessor.onPaste on paste event if toggleListeningToKeyboardEvents is false', () => {
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new Event('paste'));

        expect(keyboardEventsProcessor.onPaste).not.toHaveBeenCalled();
      });

      it('should not call keyboardEventsProcessor.onPaste on paste event if toggleListeningToKeyboardEvents is true but the active element is not Body', () => {
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new Event('paste'));

        expect(keyboardEventsProcessor.onPaste).not.toHaveBeenCalled();
      });
    });

    describe('mouseDown event', () => {
      it('should bind to the document mouseDown event', () => {
        jest.spyOn(service, 'toggleListeningToKeyboardEvents').mockReturnValue();

        service.bindDocumentEvents();

        document.dispatchEvent(new MouseEvent('mousedown'));

        expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalled();
      });
    });

    describe('keyDown event', () => {
      it('should Call onKeyDown if toggleListeningToKeyboardEvents is true and active element is body', () => {
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is false ', () => {
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'BODY' });
        service.toggleListeningToKeyboardEvents(false);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).not.toHaveBeenCalled();
      });

      it('should not Call onKeyDown if toggleListeningToKeyboardEvents is true but the active element is not Body ', () => {
        jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'INPUT' });
        service.toggleListeningToKeyboardEvents(true);

        service.bindDocumentEvents();
        document.dispatchEvent(new KeyboardEvent('keydown'));

        expect(keyboardEventsProcessor.onKeyDown).not.toHaveBeenCalled();
      });
    });

    describe('keyUp event', () => {
      [true, false].forEach((listenToKeyboardEventsValue) => {
        it('should Call onKeyUp and pass correct value for listenToKeyboardEventsValue', () => {
          jest.spyOn(document, 'activeElement', 'get').mockReturnValue(<any>{ tagName: 'BODY' });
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

      jest.spyOn(service, 'toggleListeningToKeyboardEvents');
      service.unbindDocumentEvents();

      expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });

    it('should set listening keyboard events to false even if the document events were not bound', () => {
      jest.spyOn(service, 'toggleListeningToKeyboardEvents');
      service.unbindDocumentEvents();

      expect(service.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });
  });
});
