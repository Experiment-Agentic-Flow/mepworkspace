import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { SharedTakeoffEffects } from './shared-takeoff.effects';

describe('SharedTakeoffEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedTakeoffEffects,
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject: SharedTakeoffEffects = TestBed.inject(SharedTakeoffEffects);

    expect(subject).toBeTruthy();
  });
});
