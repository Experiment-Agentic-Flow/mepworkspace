import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import { LibraryTakeoffEffects } from './library-takeoff.effects';

describe('LibraryTakeoffEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const mockStateService = {
      contentProviders$: of([]),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LibraryTakeoffEffects,
        { provide: LibraryTakeoffDataAccessStateService, useValue: mockStateService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffEffects);
    expect(subject).toBeTruthy();
  });
});
