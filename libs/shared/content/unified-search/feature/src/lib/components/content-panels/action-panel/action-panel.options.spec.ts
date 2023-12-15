import { ActionsOptions } from './action-panel.options';

describe('ActionOptions', () => {
  it('should configure the create new item to be hidden by default', () => {
    const subject = new ActionsOptions();

    expect(subject.createNewItem.isVisible).toBeFalsy();
  });

  it('should configure the link search item to be hidden by default', () => {
    const subject = new ActionsOptions();

    expect(subject.linkSearchItem.isVisible).toBeFalsy();
  });
});
