import { TestBed } from '@angular/core/testing';
import { SafeHtml } from '@angular/platform-browser';
import { HighlightPipe } from './highlight.pipe';

describe('HighlightPipe', () => {
  let pipe: HighlightPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    pipe = TestBed.runInInjectionContext(() => new HighlightPipe());
  });

  function toHtml(result: SafeHtml | string): string {
    return (result as any).changingThisBreaksApplicationSecurity ?? String(result);
  }

  describe('when search is empty or whitespace only', () => {
    it('should return the original text when search is an empty string', () => {
      expect(pipe.transform('hello world', '')).toBe('hello world');
    });

    it('should return the original text when search is undefined', () => {
      expect(pipe.transform('hello world', undefined as unknown as string)).toBe('hello world');
    });

    it('should return the original text when search is whitespace only', () => {
      expect(pipe.transform('hello world', '   ')).toBe('hello world');
    });

    it('should escape HTML entities in text when no search term is given', () => {
      expect(pipe.transform('a < b & c > d', '')).toBe('a &lt; b &amp; c &gt; d');
    });
  });

  describe('when search term has no match in the text', () => {
    it('should return the text without any mark tags', () => {
      const result = toHtml(pipe.transform('hello world', 'xyz'));
      expect(result).not.toContain('<mark');
    });

    it('should escape HTML entities in non-matching text', () => {
      const result = toHtml(pipe.transform('Outlet <20A>', 'xyz'));
      expect(result).toBe('Outlet &lt;20A&gt;');
    });
  });

  describe('when search term matches', () => {
    it('should wrap the matched portion in a mark tag', () => {
      const result = toHtml(pipe.transform('hello world', 'world'));
      expect(result).toContain('<mark');
      expect(result).toContain('</mark>');
    });

    it('should match case insensitive', () => {
      const result = toHtml(pipe.transform('Hello World', 'hello'));
      expect(result).toContain('<mark');
    });

    it('should be the same case inside the tags', () => {
      const result = toHtml(pipe.transform('Hello World', 'hello'));
      expect(result).toContain('>Hello<');
    });

    it('should highlight all occurrences of the search term', () => {
      const result = toHtml(pipe.transform('cap and cap', 'cap'));
      const markCount = (result.match(/<mark/g) ?? []).length;
      expect(markCount).toBe(2);
    });
  });
});
