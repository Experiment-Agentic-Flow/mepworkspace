import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { OutsideClickService } from './outside-click.service';

describe('OutsideClickService', () => {
  let service: OutsideClickService;

  beforeEach(() => {
    jest.spyOn(window, 'addEventListener').mockImplementation();
    jest.spyOn(window, 'removeEventListener').mockImplementation();

    TestBed.configureTestingModule({
      imports: [],
      providers: [OutsideClickService],
    });
    service = TestBed.inject(OutsideClickService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('listenToOutsideClick', () => {
    it('should call callback when html element is outside the target and is connected and not a body element', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      expect(window.addEventListener).not.toHaveBeenCalled();
      tick();

      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: htmlElementContainer });
      expect(callback).toHaveBeenCalled();
    }));

    it('should not call callback when html element is inside the target', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      service.listenToOutsideClick(() => htmlElementContainer, callback);

      tick();
      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: insideHtmlElement });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should not call callback when html element is not connected', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: htmlElementContainer });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should not call callback when html element is a body element', fakeAsync(() => {
      const htmlElementContainer = document.body;
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: htmlElementContainer });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should remove same event listener that was previously added', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      const result = service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: htmlElementContainer });

      result.remove();
      tick();
      expect(window.removeEventListener).toHaveBeenCalledTimes(1);
      expect(window.removeEventListener).toHaveBeenCalledWith('click', listener);
    }));

    it('should remove the event listener even after being requested before it was added', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      const result = service.listenToOutsideClick(() => insideHtmlElement, callback);

      result.remove();
      tick(); // add eventListener is called after tick

      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      expect(window.removeEventListener).toHaveBeenCalledTimes(1);
      expect(window.removeEventListener).toHaveBeenCalledWith('click', listener);
      const addCallOrder = (window.addEventListener as jest.Mock).mock.invocationCallOrder[0];
      const removeCallOrder = (window.removeEventListener as jest.Mock).mock.invocationCallOrder[0];
      expect(addCallOrder).toBeLessThan(removeCallOrder);
    }));

    it('should call callback when html element is undefined', fakeAsync(() => {
      const htmlElementContainer = document.createElement('body');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jest.fn();

      service.listenToOutsideClick(() => undefined, callback);

      tick();
      const listener = (window.addEventListener as jest.Mock).mock.lastCall[1];
      listener({ target: htmlElementContainer });
      expect(callback).toHaveBeenCalled();
    }));
  });
});
