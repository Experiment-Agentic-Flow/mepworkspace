/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MarkTextPipe } from './mark-text.pipe';
import { BrowserModule } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';

describe('Pipe: markText', () => {
  let pipe: MarkTextPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BrowserModule]
    });
    pipe = new MarkTextPipe();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('create an instance', () => {
    pipe = new MarkTextPipe();
    expect(pipe).toBeTruthy();
  });

  it('providing no value returns fallback', () => {
    expect(pipe.transform('some text', '')).toBe('some text');
  });

  it('find no regex match', () => {
    expect(pipe.transform('some text', 'qqq')).toBe('some text');
  });

  it('find no regex match for a word with special characters', () => {
    expect(pipe.transform('some text', 'some\\')).toBe('some text');
  });

  it('find match', () => {
    expect(pipe.transform('Trimble', 'tri')).toBe('<strong>Tri</strong>mble');
  });
});
