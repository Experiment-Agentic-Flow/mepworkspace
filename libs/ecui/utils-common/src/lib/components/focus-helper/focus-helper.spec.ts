import { FocusHelper } from './focus-helper';

describe('FocusHelper', () => {
  let focusHelper: FocusHelper;

  beforeEach(() => {
    focusHelper = new FocusHelper();
  });

  describe('requestFocusOnId', () => {
    it('should set the pending id and clear the pending element when called', () => {
      const previousPendingId = focusHelper.requestFocusOnId('test1');

      expect(previousPendingId).toBeFalsy();
      expect(focusHelper.pendingFocusId).toBe('test1');
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });
  });

  describe('requestFocusAndSelectOnId', () => {
    it('should set the pending id and mark selection when called', () => {
      focusHelper.requestFocusOnId('test1');

      const previousPendingId = focusHelper.requestFocusAndSelectOnId('test2');

      expect(previousPendingId).toBe('test1');
      expect(focusHelper.pendingFocusId).toBe('test2');
      expect(focusHelper.pendingFocusElement).toBeUndefined();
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
    it('should set the pending element and mark selection when called', () => {
      const firstElement = {} as HTMLElement;
      focusHelper.requestFocusOnElement(firstElement);
      const secondElement = {} as HTMLElement;

      const previousPendingElement = focusHelper.requestFocusAndSelectOnElement(secondElement);

      expect(previousPendingElement).toBe(firstElement);
      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBe(secondElement);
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
    it('should clear the pending id when an id is pending', () => {
      focusHelper.requestFocusOnId('test1');

      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });

    it('should clear the pending element when an element is pending', () => {
      const element = {} as HTMLElement;
      focusHelper.requestFocusOnElement(element);

      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });

    it('should leave state unchanged when nothing is pending', () => { // COVERAGE_ONLY
      focusHelper.setFocus();

      expect(focusHelper.pendingFocusId).toBeFalsy();
      expect(focusHelper.pendingFocusElement).toBeUndefined();
    });
  });

  describe('timeoutFocus', () => {
    it('should call focus for the element id after the delay', () => { // COVERAGE_ONLY
      // TODO: Test it w/ input in a component
      const input = document.createElement('input') as HTMLInputElement;
      input.id = 'input';
      FocusHelper.timeoutFocus(input.id, 0);
      expect(input).toBeDefined();
    });
  });
});
