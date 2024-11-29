import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import * as AnnotationsActions from '../annotations.actions';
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

  describe('annotationClonedAndUnlinked$', () => {
    it('should dispatch AnnotationEvents.annotationClonedAndUnlinked action', () => {
      actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotationsSuccess() });

      const expectedAction = hot('a', { a: AnnotationEvents.annotationClonedAndUnlinked() });

      const publishAnnotationEventEffects = TestBed.inject(PublishAnnotationEventsEffects);
      expect(publishAnnotationEventEffects.annotationClonedAndUnlinked$).toBeObservable(expectedAction);
    });
  });

  describe('syncAnnotationGroupLinked$', () => {
    it('should dispatch AnnotationEvents.annotationGroupLinked action', () => {
      const linkItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        itemDescription: 'itemDescription',
      };
      actions$ = hot('a', {
        a: AnnotationCommands.syncLinkedAnnotationGroup(
          linkItem.estimateLineItemId,
          linkItem.annotationGroupId,
          linkItem.itemDescription
        ),
      });

      const expectedAction = hot('a', { a: AnnotationEvents.annotationGroupLinked() });

      const publishAnnotationEventEffects = TestBed.inject(PublishAnnotationEventsEffects);
      expect(publishAnnotationEventEffects.syncAnnotationGroupLinked$).toBeObservable(expectedAction);
    });
  });

  describe('syncDeletedAnnotationGroup$', () => {
    it('should dispatch AnnotationEvents.annotationGroupDeleted action', () => {
      actions$ = hot('a', { a: AnnotationCommands.syncDeletedAnnotationGroup(['deletedAnnotationGroupId1']) });

      const expectedAction = hot('a', { a: AnnotationEvents.annotationGroupDeleted() });

      const publishAnnotationEventEffects = TestBed.inject(PublishAnnotationEventsEffects);
      expect(publishAnnotationEventEffects.syncDeletedAnnotationGroup$).toBeObservable(expectedAction);
    });
  });
});
