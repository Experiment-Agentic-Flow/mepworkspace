import { TestBed } from '@angular/core/testing';
import { searchPropertyPipe } from './searchProperty.pipe';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

class MockDomSanitizer {
  bypassSecurityTrustHtml(value: string): SafeHtml {
    return `SafeHtml(${value})` as SafeHtml;
  }
}

describe('searchPropertyPipe', () => {
  let pipe: searchPropertyPipe;
  let sanitizer: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: DomSanitizer, useClass: MockDomSanitizer }],
    });
    sanitizer = TestBed.inject(DomSanitizer);
    pipe = new searchPropertyPipe(sanitizer);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should handle empty list', () => {
    const transformed = pipe.transform('', 'abc');
    expect(transformed).toBe('abc');
  });

  it('should handle empty search text', () => {
    const transformed = pipe.transform('abc', '');
    expect(transformed).toBe('abc');
  });

  it('should highlight the search text(with special character) and sanitize the HTML', () => {
    spyOn(sanitizer, 'bypassSecurityTrustHtml').and.callThrough();

    const property = 'This is a test string with special character (';
    const searchText = 'r (';
    const expectedResult = `SafeHtml(This is a test string with special characte<span style='background-color:#337ab7;color:white'>r (</span>)`;

    const result = pipe.transform(property, searchText);
    expect(result).toBe(expectedResult);
    expect(sanitizer.bypassSecurityTrustHtml).toHaveBeenCalledWith(
      "This is a test string with special characte<span style='background-color:#337ab7;color:white'>r (</span>"
    );
  });

  it('should highlight the search text and sanitize the HTML', () => {
    spyOn(sanitizer, 'bypassSecurityTrustHtml').and.callThrough();

    const property = 'This is a test string';
    const searchText = 'test';
    const expectedResult = `SafeHtml(This is a <span style='background-color:#337ab7;color:white'>test</span> string)`;

    const result = pipe.transform(property, searchText);
    expect(result).toBe(expectedResult);
    expect(sanitizer.bypassSecurityTrustHtml).toHaveBeenCalledWith(
      "This is a <span style='background-color:#337ab7;color:white'>test</span> string"
    );
  });
});
