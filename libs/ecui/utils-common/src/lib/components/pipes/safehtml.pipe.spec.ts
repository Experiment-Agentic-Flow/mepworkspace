import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { SafeHtmlPipe } from './safehtml.pipe';

describe('SafeHtmlPipe', () => {
  it('SafeHtmlPipe transform', () => {
    const subject = new SafeHtmlPipe(TestBed.inject(DomSanitizer));
    expect(subject).toBeDefined();
    expect(subject.transform("Click <span style='color: #007bff'>+Add</span> to create a new Item")).toBeDefined();
  });
});
