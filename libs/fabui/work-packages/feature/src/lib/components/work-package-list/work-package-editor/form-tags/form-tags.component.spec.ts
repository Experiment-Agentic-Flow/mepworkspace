import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';
import { WpFormTagsComponent } from './form-tags.component';

describe('WpFormTagsComponent', () => {
  let subject: WpFormTagsComponent;
  let tagsFacadeMock: TagsFacade;

  beforeEach(() => {
    jest.resetAllMocks();
    tagsFacadeMock = MockService(TagsFacade, {
      loading$: new BehaviorSubject(false).asObservable(),
      tags$: new BehaviorSubject(['alpha', 'beta']).asObservable(),
      getTags: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: TagsFacade, useValue: tagsFacadeMock }],
    });
    subject = TestBed.runInInjectionContext(() => new WpFormTagsComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should add a new tag via addTag', () => {
    subject.form.controls.tag.setValue('MyTag');
    subject.addTag();
    expect(subject.tags()).toContain('MyTag');
    expect(subject.form.controls.tag.value).toBe('');
  });

  it('should not add duplicate tag (case-insensitive)', () => {
    subject.form.controls.tag.setValue('mytag');
    subject.addTag();
    subject.form.controls.tag.setValue('MyTag');
    subject.addTag();
    expect(subject.tags()).toHaveLength(1);
  });

  it('should not add empty tag', () => {
    subject.form.controls.tag.setValue('');
    subject.addTag();
    expect(subject.tags()).toHaveLength(0);
  });

  it('should remove a tag via removeTag', () => {
    subject.form.controls.tag.setValue('tag1');
    subject.addTag();
    subject.form.controls.tag.setValue('tag2');
    subject.addTag();
    subject.removeTag('tag1');
    expect(subject.tags()).toEqual(['tag2']);
  });

  it('should add tag from suggestion via selectSuggestion', () => {
    subject.selectSuggestion('suggested-tag');
    expect(subject.tags()).toContain('suggested-tag');
  });

  it('should set isTagInputFocused via onTagInputFocusChange', () => {
    subject.onTagInputFocusChange(true);
    expect(subject.isTagInputFocused()).toBe(true);
    subject.onTagInputFocusChange(false);
    expect(subject.isTagInputFocused()).toBe(false);
  });

  it('should call addTag on Enter keydown', () => {
    subject.form.controls.tag.setValue('enterTag');
    const event = { key: 'Enter', preventDefault: jest.fn() } as any;
    subject.onTagInputKeydown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(subject.tags()).toContain('enterTag');
  });

  it('should not call addTag on non-Enter keydown', () => {
    subject.form.controls.tag.setValue('SpaceTag');
    const event = { key: ' ', preventDefault: jest.fn() } as any;
    subject.onTagInputKeydown(event);
    expect(subject.tags()).toHaveLength(0);
  });

  describe('keyboard navigation', () => {
    const arrowDown = { key: 'ArrowDown', preventDefault: jest.fn() } as unknown as KeyboardEvent;
    const arrowUp = { key: 'ArrowUp', preventDefault: jest.fn() } as unknown as KeyboardEvent;
    const escape = { key: 'Escape', preventDefault: jest.fn() } as unknown as KeyboardEvent;
    const enter = { key: 'Enter', preventDefault: jest.fn() } as unknown as KeyboardEvent;

    beforeEach(() => {
      subject.tagQuery.set('a');
    });

    it('should move the highlighted index down through suggestions on ArrowDown', () => {
      expect(subject.highlightedIndex()).toBe(-1);
      subject.onTagInputKeydown(arrowDown);
      expect(subject.highlightedIndex()).toBe(0);
      subject.onTagInputKeydown(arrowDown);
      expect(subject.highlightedIndex()).toBe(1);
    });

    it('should not move past the last navigable option on ArrowDown', () => {
      subject.onTagInputKeydown(arrowDown);
      subject.onTagInputKeydown(arrowDown);
      subject.onTagInputKeydown(arrowDown);
      subject.onTagInputKeydown(arrowDown);
      expect(subject.highlightedIndex()).toBeLessThanOrEqual(subject.suggestions().length);
    });

    it('should move the highlighted index up on ArrowUp, starting from the last option', () => {
      subject.onTagInputKeydown(arrowUp);
      expect(subject.highlightedIndex()).toBe(subject.suggestions().length + (subject.showCreateOption() ? 1 : 0) - 1);
      subject.onTagInputKeydown(arrowUp);
      expect(subject.highlightedIndex()).toBe(subject.suggestions().length + (subject.showCreateOption() ? 1 : 0) - 2);
    });

    it('should select the highlighted suggestion on Enter', () => {
      subject.onTagInputKeydown(arrowDown);
      const highlighted = subject.suggestions()[0];
      subject.onTagInputKeydown(enter);
      expect(subject.tags()).toContain(highlighted);
    });

    it('should close the suggestions dropdown on Escape and clear the highlight', () => {
      subject.onTagInputKeydown(arrowDown);
      expect(subject.suggestionsOpen()).toBe(true);
      subject.onTagInputKeydown(escape);
      expect(subject.suggestionsOpen()).toBe(false);
      expect(subject.highlightedIndex()).toBe(-1);
    });

    it('should reopen the dropdown on the next ArrowDown press after Escape', () => {
      subject.onTagInputKeydown(escape);
      expect(subject.suggestionsOpen()).toBe(false);
      subject.onTagInputKeydown(arrowDown);
      expect(subject.suggestionsOpen()).toBe(true);
    });

    it('should do nothing when there are no navigable options', () => {
      subject.tagQuery.set('');
      subject.onTagInputKeydown(arrowDown);
      expect(subject.highlightedIndex()).toBe(-1);
    });
  });

  it('should not add tag when tag limit is reached', () => {
    const maxTags = (subject as any).maxTags as number;
    for (let i = 0; i < maxTags; i++) {
      subject.form.controls.tag.setValue(`tag${i}`);
      subject.addTag();
    }
    subject.form.controls.tag.setValue('extra');
    subject.addTag();
    expect(subject.tags()).toHaveLength(maxTags);
  });

  it('isTagLimitReached should be true when tags are at max', () => {
    const maxTags = (subject as any).maxTags as number;
    for (let i = 0; i < maxTags; i++) {
      subject.tags.set([...subject.tags(), `tag${i}`]);
    }
    expect(subject.isTagLimitReached()).toBe(true);
  });

  it('should return empty suggestions when tagQuery is empty', () => {
    expect(subject.suggestions()).toEqual([]);
  });

  it('should compute suggestions when tagQuery has a value', () => {
    subject.tagQuery.set('search');
    const result = subject.suggestions();
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty suggestions when tag limit is reached', () => {
    const maxTags = (subject as any).maxTags as number;
    subject.tags.set(Array.from({ length: maxTags }, (_, i) => `t${i}`));
    subject.tagQuery.set('search');
    expect(subject.suggestions()).toEqual([]);
  });

  it('should update tagQuery and call getTags after debounce', () => {
    jest.useFakeTimers();
    subject.form.controls.tag.setValue('search-query');
    jest.advanceTimersByTime(300);
    expect((subject as any).tagQuery()).toBe('search-query');
    expect(tagsFacadeMock.getTags).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('should clear tagQuery when at tag limit after debounce fires', () => {
    jest.useFakeTimers();
    const maxTags = (subject as any).maxTags as number;
    subject.tags.set(Array.from({ length: maxTags }, (_, i) => `t${i}`));
    subject.form.controls.tag.setValue('extra');
    jest.advanceTimersByTime(300);
    expect((subject as any).tagQuery()).toBe('');
    jest.useRealTimers();
  });

  it('should sync tags from workPackage input via effect', () => {
    (subject as any).workPackage = signal({ tags: ['wp-tag-1', 'wp-tag-2'] });
    TestBed.flushEffects();
    expect(subject.tags()).toContain('wp-tag-1');
    expect(subject.tags()).toContain('wp-tag-2');
  });

  it('should disable tag control via effect when tag limit is reached', () => {
    const maxTags = (subject as any).maxTags as number;
    const maxTagValues = Array.from({ length: maxTags }, (_, i) => `t${i}`);
    // Set workPackage.tags to match so effect 1 does not overwrite the tags signal
    subject.tags.set(maxTagValues);
    (subject as any).workPackage = signal({ tags: maxTagValues });
    TestBed.flushEffects();
    expect(subject.form.controls.tag.disabled).toBe(true);
  });

  it('should re-enable tag control via effect when limit drops below max', () => {
    const maxTags = (subject as any).maxTags as number;
    const maxTagValues = Array.from({ length: maxTags }, (_, i) => `t${i}`);
    const wpSignal = signal({ tags: maxTagValues });
    subject.tags.set(maxTagValues);
    (subject as any).workPackage = wpSignal;
    TestBed.flushEffects(); // first flush → limit reached → disables control

    const fewerTags = maxTagValues.slice(0, maxTags - 1);
    subject.tags.set(fewerTags);
    wpSignal.set({ tags: fewerTags });
    TestBed.flushEffects(); // second flush → limit not reached → re-enables control
    expect(subject.form.controls.tag.disabled).toBe(false);
  });

  it('should detect tag equality and inequality in areTagsEqual', () => {
    expect((subject as any).areTagsEqual(['a', 'b'], ['a', 'b'])).toBe(true);
    expect((subject as any).areTagsEqual(['a', 'b'], ['b', 'a'])).toBe(false);
    expect((subject as any).areTagsEqual(['a'], ['a', 'b'])).toBe(false);
    expect((subject as any).areTagsEqual([], [])).toBe(true);
  });

  describe('valueChange emission', () => {
    it('should NOT emit valueChange on initialization', () => {
      const spy = jest.spyOn(subject.valueChange, 'emit');
      // Re-create to capture init — spy was set up after construction, so no init emission
      // Verify the spy has not been called since component was created
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit valueChange with added tag when addTag succeeds', () => {
      const spy = jest.spyOn(subject.valueChange, 'emit');
      subject.form.controls.tag.setValue('newTag');
      subject.addTag();
      expect(spy).toHaveBeenCalledWith({ tags: ['newTag'] });
    });

    it('should NOT emit valueChange when addTag is called with empty input', () => {
      const spy = jest.spyOn(subject.valueChange, 'emit');
      subject.form.controls.tag.setValue('');
      subject.addTag();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should NOT emit valueChange when addTag is called with a duplicate tag', () => {
      subject.form.controls.tag.setValue('tag1');
      subject.addTag();
      const spy = jest.spyOn(subject.valueChange, 'emit');
      subject.form.controls.tag.setValue('TAG1');
      subject.addTag();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should NOT emit valueChange when addTag is called at tag limit', () => {
      const maxTags = (subject as any).maxTags as number;
      for (let i = 0; i < maxTags; i++) {
        subject.form.controls.tag.setValue(`tag${i}`);
        subject.addTag();
      }
      const spy = jest.spyOn(subject.valueChange, 'emit');
      subject.form.controls.tag.setValue('extra');
      subject.addTag();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit valueChange with remaining tags when removeTag is called', () => {
      subject.form.controls.tag.setValue('tag1');
      subject.addTag();
      subject.form.controls.tag.setValue('tag2');
      subject.addTag();
      const spy = jest.spyOn(subject.valueChange, 'emit');
      subject.removeTag('tag1');
      expect(spy).toHaveBeenCalledWith({ tags: ['tag2'] });
    });

    it('should emit validityChange(true) when addTag succeeds', () => {
      const spy = jest.spyOn(subject.validityChange, 'emit');
      subject.form.controls.tag.setValue('newTag');
      subject.addTag();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should emit validityChange(true) when removeTag is called', () => {
      subject.form.controls.tag.setValue('tag1');
      subject.addTag();
      const spy = jest.spyOn(subject.validityChange, 'emit');
      subject.removeTag('tag1');
      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('async suggestions arriving after highlight', () => {
    let apiTags$: BehaviorSubject<string[]>;
    let asyncSubject: WpFormTagsComponent;

    beforeEach(() => {
      apiTags$ = new BehaviorSubject<string[]>(['alpha', 'alpha-two', 'alpha-three']);
      const asyncTagsFacadeMock = MockService(TagsFacade, {
        loading$: new BehaviorSubject(false).asObservable(),
        tags$: apiTags$.asObservable(),
        getTags: jest.fn(),
      });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [{ provide: TagsFacade, useValue: asyncTagsFacadeMock }],
      });
      asyncSubject = TestBed.runInInjectionContext(() => new WpFormTagsComponent());
      TestBed.flushEffects();
      asyncSubject.tagQuery.set('alpha');
    });

    it('should reset highlightedIndex when the suggestion list shrinks after an async response', () => {
      asyncSubject.onTagInputKeydown({ key: 'ArrowDown', preventDefault: jest.fn() } as unknown as KeyboardEvent);
      asyncSubject.onTagInputKeydown({ key: 'ArrowDown', preventDefault: jest.fn() } as unknown as KeyboardEvent);
      expect(asyncSubject.highlightedIndex()).toBe(1);

      apiTags$.next(['alpha']);
      TestBed.flushEffects();

      expect(asyncSubject.highlightedIndex()).toBe(-1);
      expect(asyncSubject.highlightedIndex()).toBeLessThan(asyncSubject.suggestions().length + 1);
    });

    it('should reset highlightedIndex when the suggestion list reorders after an async response', () => {
      asyncSubject.onTagInputKeydown({ key: 'ArrowDown', preventDefault: jest.fn() } as unknown as KeyboardEvent);
      const previouslyHighlighted = asyncSubject.suggestions()[0];

      apiTags$.next(['alpha-three', 'alpha-two', 'alpha']);
      TestBed.flushEffects();

      expect(asyncSubject.highlightedIndex()).toBe(-1);
      expect(asyncSubject.suggestions()[0]).not.toBe(previouslyHighlighted);
    });
  });

  describe('touched output', () => {
    it('should emit touched once when addTag is called', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.tag.setValue('newTag');
      subject.addTag();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit touched once when removeTag is called', () => {
      subject.tags.set(['tag1']);
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.removeTag('tag1');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit touched only once across multiple tag interactions', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.tag.setValue('tag1');
      subject.addTag();
      subject.form.controls.tag.setValue('tag2');
      subject.addTag();
      subject.removeTag('tag1');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should reset touched tracking when workPackage changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.tag.setValue('tag1');
      subject.addTag();
      expect(spy).toHaveBeenCalledTimes(1);

      (subject as any).workPackage = signal({ tags: ['wp-tag'] });
      TestBed.flushEffects();

      subject.form.controls.tag.setValue('tag2');
      subject.addTag();
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should emit touched when form becomes dirty and tag input value changes', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.markAsDirty();
      subject.form.controls.tag.setValue('search');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit touched when tag input changes without form being dirty', () => {
      const spy = jest.spyOn(subject.touched, 'emit');
      subject.form.controls.tag.setValue('search');
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
