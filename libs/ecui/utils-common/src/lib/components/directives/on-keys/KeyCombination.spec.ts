import { KeyCombination } from './KeyCombination';

describe('KeyCombination', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('parse', () => {
    it('should return the correct number of combinations when parsing multiple comma-separated combinations', () => {
      expect(KeyCombination.parse('Control+a,Shift+s,Alt+d').length).toBe(3);
    });

    it('should parse a plain key without modifiers when given a single key string', () => {
      const [combo] = KeyCombination.parse('Enter');
      const event = new KeyboardEvent('keyup', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      expect(combo.isMatch(event)).toBe(true);
    });

    it('should parse the Control modifier correctly when given Control+a', () => {
      const [combo] = KeyCombination.parse('Control+a');
      const matchingEvent = new KeyboardEvent('keyup', { key: 'a', ctrlKey: true, altKey: false, shiftKey: false });
      const nonMatchingEvent = new KeyboardEvent('keyup', { key: 'a', ctrlKey: false, altKey: false, shiftKey: false });
      expect(combo.isMatch(matchingEvent)).toBe(true);
      expect(combo.isMatch(nonMatchingEvent)).toBe(false);
    });

    it('should parse the Shift modifier correctly when given Shift+s', () => {
      const [combo] = KeyCombination.parse('Shift+s');
      const matchingEvent = new KeyboardEvent('keyup', { key: 's', ctrlKey: false, altKey: false, shiftKey: true });
      const nonMatchingEvent = new KeyboardEvent('keyup', { key: 's', ctrlKey: false, altKey: false, shiftKey: false });
      expect(combo.isMatch(matchingEvent)).toBe(true);
      expect(combo.isMatch(nonMatchingEvent)).toBe(false);
    });

    it('should parse the Alt modifier correctly when given Alt+d', () => {
      const [combo] = KeyCombination.parse('Alt+d');
      const matchingEvent = new KeyboardEvent('keyup', { key: 'd', ctrlKey: false, altKey: true, shiftKey: false });
      const nonMatchingEvent = new KeyboardEvent('keyup', { key: 'd', ctrlKey: false, altKey: false, shiftKey: false });
      expect(combo.isMatch(matchingEvent)).toBe(true);
      expect(combo.isMatch(nonMatchingEvent)).toBe(false);
    });

    it('should parse all modifier keys correctly when given Control+Alt+Shift+z', () => {
      const [combo] = KeyCombination.parse('Control+Alt+Shift+z');
      const matchingEvent = new KeyboardEvent('keyup', { key: 'z', ctrlKey: true, altKey: true, shiftKey: true });
      const nonMatchingEvent = new KeyboardEvent('keyup', { key: 'z', ctrlKey: true, altKey: false, shiftKey: true });
      expect(combo.isMatch(matchingEvent)).toBe(true);
      expect(combo.isMatch(nonMatchingEvent)).toBe(false);
    });
  });

  describe('isMatch', () => {
    it('should return true when the event key and all modifiers match the combination', () => {
      const key = new KeyCombination('Enter', false, false, false);
      const event = new KeyboardEvent('keyup', { key: 'Enter', ctrlKey: false, altKey: false, shiftKey: false });
      expect(key.isMatch(event)).toBe(true);
    });

    it('should return true when the event matches a combination with all modifier keys active', () => {
      const key = new KeyCombination('z', true, true, true);
      const event = new KeyboardEvent('keyup', { key: 'z', ctrlKey: true, altKey: true, shiftKey: true });
      expect(key.isMatch(event)).toBe(true);
    });

    it('should return false when the event key differs from the combination key', () => {
      const key = new KeyCombination('Enter', false, false, false);
      const event = new KeyboardEvent('keyup', { key: 'Escape', ctrlKey: false, altKey: false, shiftKey: false });
      expect(key.isMatch(event)).toBe(false);
    });

    it('should return false when the event ctrlKey state does not match the combination', () => {
      const key = new KeyCombination('a', true, false, false);
      const event = new KeyboardEvent('keyup', { key: 'a', ctrlKey: false, altKey: false, shiftKey: false });
      expect(key.isMatch(event)).toBe(false);
    });

    it('should return false when the event altKey state does not match the combination', () => {
      const key = new KeyCombination('a', false, true, false);
      const event = new KeyboardEvent('keyup', { key: 'a', ctrlKey: false, altKey: false, shiftKey: false });
      expect(key.isMatch(event)).toBe(false);
    });

    it('should return false when the event shiftKey state does not match the combination', () => {
      const key = new KeyCombination('a', false, false, true);
      const event = new KeyboardEvent('keyup', { key: 'a', ctrlKey: false, altKey: false, shiftKey: false });
      expect(key.isMatch(event)).toBe(false);
    });
  });
});
