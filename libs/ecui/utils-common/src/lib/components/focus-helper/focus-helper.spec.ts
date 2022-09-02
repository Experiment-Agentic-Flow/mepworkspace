import { FocusHelper } from './focus-helper';

describe('FocusHelper', () => {
  let focusHelper: FocusHelper;
  beforeEach(() => { focusHelper = new FocusHelper() });

  it('should requestFocusOnId etc then setFocus()', () => {
    const prev = focusHelper.requestFocusOnId('test1');
    expect(prev).toBeFalsy();
    expect(focusHelper.pendingFocusId).toBe('test1');

    focusHelper.requestFocusAndSelectOnId('test2');
    expect(focusHelper.pendingFocusId).toBe('test2');

    focusHelper.setFocus();
    expect(focusHelper.pendingFocusId).toBeFalsy();

    const element = {} as HTMLElement;
    focusHelper.requestFocusOnElement(element);
    expect(focusHelper.pendingFocusId).toBeFalsy();
    expect(focusHelper.pendingFocusElement).toBe(element);

    focusHelper.requestFocusAndSelectOnElement(element);
    expect(focusHelper.pendingFocusElement).toBe(element);

    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper.setFocusOnPendingId();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper = new FocusHelper();
    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper.requestFocusOnId('test1');

    const element1 = {} as HTMLTextAreaElement;
    focusHelper.requestFocusOnElement(element1);
    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper.requestFocusAndSelectOnElement(element1);
    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper.requestFocusOnElement(element);
    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    focusHelper.requestFocusAndSelectOnElement(element);
    focusHelper.setFocus();
    expect(focusHelper.pendingFocusElement).toBeFalsy();

    // TODO: Test it w/ input in a component
    const input = document.createElement('input') as HTMLInputElement;
    input.id = 'input';
    FocusHelper.timeoutFocus(input.id, 0);
    expect(input).toBeDefined();
  });
});
