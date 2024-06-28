import { TestBed } from '@angular/core/testing';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as AnnotationsActions from '../annotations.actions';
import { PublishEventEffects } from './publish-event.effects';

describe('PublishEventEffects', () => {
  let actions$: Observable<any>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EffectsModule.forRoot([])],
      providers: [PublishEventEffects, provideMockActions(() => actions$)],
    });
  });

  describe('cloneAndUnlinkAnnotationsSuccess$', () => {
    it('should dispatch AnnotationEvents.cloneAndUnlinkAnnotationsSuccess action', () => {
      actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotationsSuccess() });

      const expectedAction = hot('a', { a: AnnotationEvents.cloneAndUnlinkAnnotationsSuccess() });

      const publishEventEffects = TestBed.inject(PublishEventEffects);
      expect(publishEventEffects.cloneAndUnlinkAnnotationsSuccess$).toBeObservable(expectedAction);
    });
  });
});
