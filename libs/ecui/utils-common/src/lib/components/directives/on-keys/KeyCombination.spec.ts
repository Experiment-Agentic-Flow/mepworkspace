import { KeyCombination } from './KeyCombination';

describe('KeyCombination', () => {
  it('parse', () => {
    expect(KeyCombination.parse('Control+a,Shift+s,Alt+d').length).toBe(3);
  });

  it('parse', () => {
    const key = new KeyCombination("Enter", false, false, false);
    const event = new KeyboardEvent("keyup", { key: "Enter", ctrlKey: false, altKey: false, shiftKey: false});
    expect(key.isMatch(event)).toBe(true);
  });
});
