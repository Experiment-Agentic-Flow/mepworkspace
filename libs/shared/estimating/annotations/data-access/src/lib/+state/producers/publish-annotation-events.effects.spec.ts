import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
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
});
