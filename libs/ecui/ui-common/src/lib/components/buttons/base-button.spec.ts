import { BaseButton } from './base-button';

describe(BaseButton.name, () => {
  let baseButton: BaseButton;

  beforeEach(() => {
    jest.resetAllMocks();
    baseButton = new BaseButton();
    baseButton.id = 'btn';
  });

  describe('component creation', () => {
    it('should create with default text', () => {
      // COVERAGE_ONLY
      expect(baseButton).toBeTruthy();
    });
  });

  describe('onKeyUp', () => {
    it('should emit onButton event exactly once with the event when Space key is pressed', () => {
      const event = new KeyboardEvent('keyup', { key: ' ' });
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(event);
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit).toHaveBeenCalledWith(event);
    });

    it('should emit onButton event exactly once with the event when Enter key is pressed', () => {
      const event = new KeyboardEvent('keyup', { key: 'Enter' });
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(event);
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit).toHaveBeenCalledWith(event);
    });

    it('should not emit onButton event when a non-activating key such as Tab is pressed', () => {
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.onKeyUp(new KeyboardEvent('keyup', { key: 'Tab' }));
      expect(emit).not.toHaveBeenCalled();
    });
  });

  describe('onKeyPress', () => {
    it('should stop propagation and prevent default when Enter key is pressed', () => {
      const event = new KeyboardEvent('keypress', { key: 'Enter' });
      const stopPropagation = jest.spyOn(event, 'stopPropagation');
      const preventDefault = jest.spyOn(event, 'preventDefault');
      baseButton.onKeyPress(event);
      expect(stopPropagation).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalledTimes(1);
    });

    it('should stop propagation and prevent default when Space key is pressed', () => {
      const event = new KeyboardEvent('keypress', { key: ' ' });
      const stopPropagation = jest.spyOn(event, 'stopPropagation');
      const preventDefault = jest.spyOn(event, 'preventDefault');
      baseButton.onKeyPress(event);
      expect(stopPropagation).toHaveBeenCalledTimes(1);
      expect(preventDefault).toHaveBeenCalledTimes(1);
    });

    it('should not stop propagation or prevent default when a non-activating key such as Tab is pressed', () => {
      const event = new KeyboardEvent('keypress', { key: 'Tab' });
      const stopPropagation = jest.spyOn(event, 'stopPropagation');
      const preventDefault = jest.spyOn(event, 'preventDefault');
      baseButton.onKeyPress(event);
      expect(stopPropagation).not.toHaveBeenCalled();
      expect(preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('buttonClicked', () => {
    it('should emit onButton event exactly once with the provided event when buttonClicked is called', () => {
      const event = new MouseEvent('click');
      const emit = jest.spyOn(baseButton.onButton, 'emit');
      baseButton.buttonClicked(event);
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit).toHaveBeenCalledWith(event);
    });
  });
});
