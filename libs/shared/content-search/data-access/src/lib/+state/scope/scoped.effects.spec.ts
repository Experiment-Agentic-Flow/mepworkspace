import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { createAction } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { mapTo } from 'rxjs/operators';
import { createActionWithScope } from './scope.actions';
import { ScopeService } from './scope.service';
import { ScopedEffects } from './scoped.effects';

const mockAction = createAction('[TESTING] MOCK_ACTION');
@Injectable()
class MockEffects extends ScopedEffects {
  constructor(actions$: Actions, scopeService: ScopeService) {
    super(actions$, scopeService);
  }

  mockEffect$ = this.createScopedEffect(() => 
    this.scopeActions$.pipe(mapTo(mockAction))
  );
}

describe('Scoped Effects', () => {
  let actions$: ReplaySubject<any>;
  const scopeKey = 'scope-key';

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const scopeService = MockService(ScopeService, {
      registeredScope$: of(scopeKey),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ScopeService, useFactory: () => scopeService },
        MockEffects,
        provideMockActions(() => actions$.asObservable()),
      ],
    });
  });

  it('should provide a the scope key as a unique key for identification', () => {
    const scopeService = TestBed.inject(ScopeService);
    const subject = TestBed.inject(MockEffects);
    const key = subject.ngrxOnIdentifyEffects();

    expect(key).toEqual(scopeService.scopeKey);
  });

  it('should unsubscribe effects when the service is destroyed', () => {
    const subject = TestBed.inject(MockEffects);
    const resolved$ = subject.ngrxOnRunEffects(subject.mockEffect$);
    const emits = [];
    resolved$.subscribe(r => emits.push(r));

    actions$.next(<any>{ scopeKey: scopeKey });
    
    subject.ngOnDestroy();
    actions$.next(<any>{ scopeKey: scopeKey });

    expect(emits.length).toEqual(1);
  });

  it('should provide a scoped action stream that filter actions to those with the same scope', () => {
    const subject = TestBed.inject(MockEffects);
    const emits = [];
    subject.mockEffect$.subscribe(r => emits.push(r));

    actions$.next(<any>{ scopeKey: 'other-scope-key' });
    actions$.next(<any>{ scopeKey: scopeKey });

    expect(emits.length).toEqual(1);
  })

  it('should map actions on the stream to be scoped action for the current scope', () => {
    const subject = TestBed.inject(MockEffects);
    const emits = [];
    subject.mockEffect$.subscribe(r => emits.push(r));

    actions$.next(<any>{ scopeKey: scopeKey });

    expect(emits[0]).toEqual(createActionWithScope(scopeKey, emits[0]));
  })
});
