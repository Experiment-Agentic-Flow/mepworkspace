import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

describe('KeyboardEventExtensions', () => {
  it('isArrowKey() success', () => {
    const subject = new KeyboardEvent('isArrowKey', { key: 'ArrowLeft' });
    expect(subject.isArrowKey()).toBe(false);
  });

  it('check event key is ArrowKey', () => {
    const subject = new KeyboardEvent('isArrowKey', { key: 'ArrowLeft' });

    spyOnProperty(subject, 'keyCode').and.returnValue(37);
    expect(subject.isArrowKey()).toBe(true);
  });
});
