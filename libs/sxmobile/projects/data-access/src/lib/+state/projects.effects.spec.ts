import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsEffects } from './projects.effects';
import { SxmobileProjectsFacade } from './projects.facade';

describe('ProjectsEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: SxmobileProjectsEffects;

  beforeEach(() => {
    const sxmobileProjectsFacadeStub = {};
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SxmobileProjectsEffects,
        { provide: SxmobileProjectsFacade, useFactory: () => sxmobileProjectsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SxmobileProjectsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(SxmobileProjectsEffects);
    expect(effects).toBeTruthy();
  });
});
