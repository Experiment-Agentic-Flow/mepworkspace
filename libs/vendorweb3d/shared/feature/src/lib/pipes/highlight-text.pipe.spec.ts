import { HighlightTextPipe } from './highlight-text.pipe';

describe('HighlightTextPipe', () => {
  const pipe = new HighlightTextPipe();

  it('should wrap the search term in <b> tags (case-insensitive)', () => {
    expect(pipe.transform('Angular Search', 'ang')).toBe('<b>Ang</b>ular Search');
    expect(pipe.transform('Angular Search', 'search')).toBe('Angular <b>Search</b>');
    expect(pipe.transform('Angular Angular', 'angular')).toBe('<b>Angular</b> <b>Angular</b>');
  });

  it('should escape special regex characters in search', () => {
    expect(pipe.transform('a+b', 'a+b')).toBe('<b>a+b</b>');
  });

  it('should return original text if search is empty', () => {
    expect(pipe.transform('Some text', '')).toBe('Some text');
    expect(pipe.transform('Some text', '   ')).toBe('Some text');
  });

  it('should return original text if search not found', () => {
    expect(pipe.transform('Angular', 'xyz')).toBe('Angular');
  });
});
