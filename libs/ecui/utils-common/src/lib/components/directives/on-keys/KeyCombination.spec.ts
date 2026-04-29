import { KeyCombination } from './KeyCombination';

describe('KeyCombination', () => {
  describe('parse', () => {
    it('should return the number of parsed combinations when parsing multiple combinations', () => {
      expect(KeyCombination.parse('Control+a,Shift+s,Alt+d').length).toBe(3);
    });
  });

  describe('isMatch', () => {
    it('should return true when the event matches the key combination', () => {
      const key = new KeyCombination("Enter", false, false, false);
      const event = new KeyboardEvent("keyup", { key: "Enter", ctrlKey: false, altKey: false, shiftKey: false});
      expect(key.isMatch(event)).toBe(true);
    });
  });
});
