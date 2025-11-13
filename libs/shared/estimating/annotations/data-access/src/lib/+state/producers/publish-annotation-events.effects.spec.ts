import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import { PublishAnnotationEventsEffects } from './publish-annotation-events.effects';

describe('PublishAnnotationEventsEffects', () => {
  let actions$: Observable<any>;
  let effects: PublishAnnotationEventsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PublishAnnotationEventsEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(PublishAnnotationEventsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('syncDeletedAnnotationGroups$', () => {
    it('should dispatch AnnotationEvents.annotationGroupDeleted action', () => {
      actions$ = hot('a', { a: AnnotationCommands.syncDeletedAnnotationGroups(['deletedAnnotationGroupId1']) });

      const expectedAction = hot('a', { a: AnnotationEvents.annotationGroupDeleted() });

      const publishAnnotationEventEffects = TestBed.inject(PublishAnnotationEventsEffects);
      expect(publishAnnotationEventEffects.syncDeletedAnnotationGroups$).toBeObservable(expectedAction);
    });
  });
});
