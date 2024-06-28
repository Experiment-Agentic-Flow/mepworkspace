import { TestBed } from '@angular/core/testing';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as AnnotationsActions from '../annotations.actions';
import { PublishEventEffects } from './publish-event.effects';

describe('PublishEventEffects', () => {
  let actions$: Observable<any>;
  let effects: PublishEventEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PublishEventEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(PublishEventEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('annotationClonedAndUnlinked$', () => {
    it('should dispatch AnnotationEvents.annotationClonedAndUnlinked action', () => {
      actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotationsSuccess() });

      const expectedAction = hot('a', { a: AnnotationEvents.annotationClonedAndUnlinked() });

      const publishEventEffects = TestBed.inject(PublishEventEffects);
      expect(publishEventEffects.annotationClonedAndUnlinked$).toBeObservable(expectedAction);
    });
  });
});
