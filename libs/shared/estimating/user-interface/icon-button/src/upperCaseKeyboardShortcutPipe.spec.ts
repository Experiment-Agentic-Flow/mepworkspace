import { UpperCaseKeyboardShortcutPipe } from './upperCaseKeyboardShortcutPipe';
describe('UpperCaseKeyboardShortcutPipe', () => {
  let pipe: UpperCaseKeyboardShortcutPipe;

  beforeEach(() => {
    pipe = new UpperCaseKeyboardShortcutPipe();
  });

  it('should capitalize each part and convert ctrl to Control', () => {
    expect(pipe.transform('ctrl+alt+del')).toBe('Control+Alt+Del');
    expect(pipe.transform('alt+tab')).toBe('Alt+Tab');
    expect(pipe.transform('ctrl')).toBe('Control');
    expect(pipe.transform('shift')).toBe('Shift');
    expect(pipe.transform('meta+z')).toBe('Meta+Z');
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform('a')).toBe('A');
    expect(pipe.transform('1')).toBe('1');
  });
});
