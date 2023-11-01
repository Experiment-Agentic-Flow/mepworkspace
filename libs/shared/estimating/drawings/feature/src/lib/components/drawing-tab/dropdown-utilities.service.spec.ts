import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DropdownUtilitiesService } from './dropdown-utilities.service';

describe('DropdownUtilitiesService', () => {
  let service: DropdownUtilitiesService;

  beforeEach(() => {
    spyOn(window, 'addEventListener');
    spyOn(window, 'removeEventListener');

    TestBed.configureTestingModule({
      imports: [],
      providers: [DropdownUtilitiesService],
    });
    service = TestBed.inject(DropdownUtilitiesService);
  });

  describe('listenToOutsideClick', () => {
    it('should call callback when html element is outside the target and is connected and not a body element', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      expect(window.addEventListener).not.toHaveBeenCalled();
      tick();

      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: htmlElementContainer });
      expect(callback).toHaveBeenCalled();
    }));

    it('should not call callback when html element is inside the target', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      service.listenToOutsideClick(() => htmlElementContainer, callback);

      tick();
      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: insideHtmlElement });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should not call callback when html element is not connected', fakeAsync(() => {
      const htmlElementContainer = document.createElement('div');
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: htmlElementContainer });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should not call callback when html element is a body element', fakeAsync(() => {
      const htmlElementContainer = document.createElement('body');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: htmlElementContainer });
      expect(callback).not.toHaveBeenCalled();
    }));

    it('should remove same event listener that was previously added', fakeAsync(() => {
      const htmlElementContainer = document.createElement('body');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      const result = service.listenToOutsideClick(() => insideHtmlElement, callback);

      tick();
      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: htmlElementContainer });

      result.remove();
      tick();
      expect(window.removeEventListener).toHaveBeenCalledOnceWith('click', listener);
    }));

    it('should remove the event listener even after being requested before it was added', fakeAsync(() => {
      const htmlElementContainer = document.createElement('body');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      const result = service.listenToOutsideClick(() => insideHtmlElement, callback);

      result.remove();
      tick(); // add eventListener is called after tick

      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      expect(window.removeEventListener).toHaveBeenCalledOnceWith('click', listener);
      expect(window.addEventListener).toHaveBeenCalledBefore(window.removeEventListener);
    }));

    it('should call callback when html element is undefined', fakeAsync(() => {
      const htmlElementContainer = document.createElement('body');
      document.body.appendChild(htmlElementContainer);
      const insideHtmlElement = document.createElement('div');
      htmlElementContainer.append(insideHtmlElement);
      const callback = jasmine.createSpy();

      service.listenToOutsideClick(() => undefined, callback);

      tick();
      const listener = (window.addEventListener as jasmine.Spy).calls.mostRecent().args[1];
      listener({ target: htmlElementContainer });
      expect(callback).toHaveBeenCalled();
    }));
  });
});
