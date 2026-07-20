import { TestBed } from '@angular/core/testing';
import { UserAppDataResolverService } from './userappdata-resolve.service';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';

describe('UserAppDataResolverService', () => {
  let stateServiceMock: { isUserSettingsLoaded$: Observable<boolean> };
  let subject: UserAppDataResolverService;

  beforeEach(() => {
    jest.resetAllMocks();
    stateServiceMock = { isUserSettingsLoaded$: EMPTY };

    TestBed.configureTestingModule({
      providers: [UserAppDataResolverService, { provide: StateService, useValue: stateServiceMock }],
    });

    subject = TestBed.inject(UserAppDataResolverService);
  });

  it('should be created', () => {
    // COVERAGE_ONLY
    expect(subject).toBeTruthy();
  });

  describe('resolve', () => {
    it('should emit true when isUserSettingsLoaded$ emits true', () => {
      const loaded$ = new BehaviorSubject<boolean>(false);
      stateServiceMock.isUserSettingsLoaded$ = loaded$.asObservable();

      const emits: boolean[] = [];
      subject.resolve().subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(0);

      loaded$.next(true);

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });

    it('should not emit when isUserSettingsLoaded$ emits false', () => {
      const loaded$ = new BehaviorSubject<boolean>(false);
      stateServiceMock.isUserSettingsLoaded$ = loaded$.asObservable();

      const emits: boolean[] = [];
      subject.resolve().subscribe((result) => emits.push(result));

      loaded$.next(false);

      expect(emits.length).toEqual(0);
    });

    it('should complete after the first true emission when multiple true values are emitted', () => {
      const loaded$ = new BehaviorSubject<boolean>(true);
      stateServiceMock.isUserSettingsLoaded$ = loaded$.asObservable();

      const emits: boolean[] = [];
      let completed = false;
      subject.resolve().subscribe({
        next: (result) => emits.push(result),
        complete: () => {
          completed = true;
        },
      });

      loaded$.next(true);

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
      expect(completed).toBe(true);
    });
  });
});
