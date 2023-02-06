import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { LibraryTakeoffEffects } from './library-takeoff.effects';

describe('LibraryTakeoffEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LibraryTakeoffEffects,
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject: LibraryTakeoffEffects = TestBed.inject(LibraryTakeoffEffects);

    expect(subject).toBeTruthy();
  });
});
