import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';
import { WpFormTagsComponent } from './form-tags.component';

describe('WpFormTagsComponent', () => {
  beforeEach(() => {
    const tagsFacadeMock = MockService(TagsFacade, {
      loading$: new BehaviorSubject(false).asObservable(),
      tags$: new BehaviorSubject([]).asObservable(),
      getTags: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: TagsFacade, useValue: tagsFacadeMock }],
    });
  });

  it('should create', () => {
    const subject = TestBed.runInInjectionContext(() => new WpFormTagsComponent());
    expect(subject).toBeTruthy();
  });
});
