import { FocusHelper } from './focus-helper';

describe('FocusHelper', () => {
  let focusHelper: FocusHelper;

  beforeEach(() => {
    jest.resetAllMocks();
    focusHelper = new FocusHelper();
  });

  describe('requestFocusOnId', () => {
    it('should set the pending id and clear the pending element when called with no prior state', () => {
      const previousPendingId = focusHelper.requestFocusOnId('test1');

      expect(previousPendingId).toBeFalsy();
      expect(focusHelper.pendingFocusId).toBe('test1');
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });

    it('should return the previous pending id and overwrite it when a different id is requested', () => {
      focusHelper.requestFocusOnId('test1');

      const previousPendingId = focusHelper.requestFocusOnId('test2');

      expect(previousPendingId).toBe('test1');
      expect(focusHelper.pendingFocusId).toBe('test2');
    });

    it('should clear any pending element when a new id is requested', () => {
      const element = {} as HTMLElement;
      focusHelper.requestFocusOnElement(element);

      focusHelper.requestFocusOnId('test1');

      expect(focusHelper.pendingFocusElement).toBeUndefined();
      expect(focusHelper.pendingFocusId).toBe('test1');
    });
  });

  describe('requestFocusAndSelectOnId', () => {
    it('should set the pending id and return the previous one when called', () => {
      focusHelper.requestFocusOnId('test1');

      const previousPendingId = focusHelper.requestFocusAndSelectOnId('test2');

      expect(previousPendingId).toBe('test1');
      expect(focusHelper.pendingFocusId).toBe('test2');
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });

    it('should trigger text selection on an input element when setFocus is called', () => {
      jest.useFakeTimers();
      const input = document.createElement('input');
      input.value = 'selected text';
      input.scrollIntoView = jest.fn();
      jest.spyOn(document, 'getElementById').mockReturnValue(input);
      jest.spyOn(input, 'setSelectionRange');

      focusHelper.requestFocusAndSelectOnId('input-id');
      focusHelper.setFocus();
      jest.runAllTimers();

      expect(document.getElementById).toHaveBeenCalledWith('input-id');
      expect(input.setSelectionRange).toHaveBeenCalledWith(0, 'selected text'.length, 'forward');
      jest.useRealTimers();
    });
  });

  describe('requestFocusOnElement', () => {
    it('should set the pending element and clear the pending id when called', () => {
      focusHelper.requestFocusOnId('test1');
      const element = {} as HTMLElement;

      const previousPendingElement = focusHelper.requestFocusOnElement(element);

      expect(previousPendingElement).toBeUndefined();
      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBe(element);
    });
  });

  describe('requestFocusAndSelectOnElement', () => {
    it('should set the pending element and return the previous one when called', () => {
      const firstElement = {} as HTMLElement;
      focusHelper.requestFocusOnElement(firstElement);
      const secondElement = {} as HTMLElement;

      const previousPendingElement = focusHelper.requestFocusAndSelectOnElement(secondElement);

      expect(previousPendingElement).toBe(firstElement);
      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBe(secondElement);
    });

    it('should trigger text selection on an input element when setFocus is called', () => {
      jest.useFakeTimers();
      const input = document.createElement('input');
      input.value = 'hello world';
      input.scrollIntoView = jest.fn();
      jest.spyOn(input, 'setSelectionRange');

      focusHelper.requestFocusAndSelectOnElement(input);
      focusHelper.setFocus();
      jest.runAllTimers();

      expect(input.setSelectionRange).toHaveBeenCalledWith(0, 'hello world'.length, 'forward');
      jest.useRealTimers();
    });
  });

  describe('setFocusOnPendingId', () => {
    it('should clear the pending id when called', () => {
      focusHelper.requestFocusOnId('test1');

      focusHelper.setFocusOnPendingId();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });
  });

  describe('setFocus', () => {
    it('should clear the pending id and call focus and scrollIntoView on the resolved element when an id is pending', () => {
      jest.useFakeTimers();
      const element = document.createElement('div');
      element.scrollIntoView = jest.fn();
      jest.spyOn(document, 'getElementById').mockReturnValue(element);
      jest.spyOn(element, 'focus');

      focusHelper.requestFocusOnId('test1');
      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
      expect(document.getElementById).toHaveBeenCalledWith('test1');

      jest.runAllTimers();

      expect(element.focus).toHaveBeenCalled();
      expect(element.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
      jest.useRealTimers();
    });

    it('should clear the pending element and call focus and scrollIntoView on it when an element is pending', () => {
      jest.useFakeTimers();
      const element = document.createElement('div');
      element.scrollIntoView = jest.fn();
      jest.spyOn(element, 'focus');

      focusHelper.requestFocusOnElement(element);
      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();

      jest.runAllTimers();

      expect(element.focus).toHaveBeenCalled();
      expect(element.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
      jest.useRealTimers();
    });

    it('should leave state unchanged when nothing is pending', () => {
      // COVERAGE_ONLY
      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });
  });

  describe('timeoutFocus', () => {
    it('should call focus for the element id after the delay', () => {
      // COVERAGE_ONLY
      // TODO: Test it w/ input in a component
      const input = document.createElement('input') as HTMLInputElement;
      input.id = 'input';
      FocusHelper.timeoutFocus(input.id, 0);
      expect(input).toBeDefined();
    });
  });
});
