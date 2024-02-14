import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { AssembliesTakeoffResolver } from './assemblies-takeoff.resolver';
import { TypedAction } from '@ngrx/store/src/models';
import { provideMockActions } from '@ngrx/effects/testing';

describe('AssembliesTakeoffResolver', () => {
  let resolver: AssembliesTakeoffResolver;
  let assembliesFacade: AssembliesFacade;
  let state: StateService;
  let actions$: Subject<
    TypedAction<'[Assemblies] Get Root Lists Success'> | TypedAction<'[Assemblies] Get Root Lists Failure'>
  >;

  beforeEach(() => {
    actions$ = new Subject();

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.isRootListsLoaded$ = EMPTY;

    state = MockService(StateService);
    state.isAssembliesTakeoffEnabled$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        {
          provide: StateService,
          useValue: state,
        },
        provideMockActions(() => actions$),
      ],
    });
    resolver = TestBed.inject(AssembliesTakeoffResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  // [
  //   { isAssembliesTakeoffEnabled: true, rootListsLoaded: true, expected: true },
  //   { isAssembliesTakeoffEnabled: false, rootListsLoaded: false, expected: false },
  //   { isAssembliesTakeoffEnabled: false, rootListsLoaded: true, expected: false },
  // ].forEach((testCase) => {
  //   it(`should return ${testCase.expected} if have access is ${testCase.isAssembliesTakeoffEnabled} to takeoff assemblies and loaded root lists is on ${testCase.rootListsLoaded}`, (done) => {
  //     state.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
  //     assembliesFacade.isRootListsLoaded$ = of(testCase.rootListsLoaded);

  //     resolver.resolve().subscribe((item) => {
  //       expect(item).toBe(testCase.expected);
  //       done();
  //     });
  //   });
  // });

  // it('should call get root lists when have access to takeoff assemblies and root lists are not loaded', () => {
  //   state.isAssembliesTakeoffEnabled$ = of(true);
  //   assembliesFacade.isRootListsLoaded$ = of(false);
  //   jest.spyOn(assembliesFacade, 'getRootLists');

  //   resolver.resolve();

  //   expect(assembliesFacade.getRootLists).toHaveBeenCalled();
  // });

  it('should provide true if root lists are loaded successful', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = false;
    resolver.resolve().subscribe(() => (hasLoaded = true));
    actions$.next(AssembliesActions.getRootListsSuccess({ lists: [] }));

    expect(hasLoaded).toEqual(true);
  });

  it('should provide false if root lists do not exists', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = true;
    resolver.resolve().subscribe(() => (hasLoaded = false));
    actions$.next(AssembliesActions.getRootListsSuccess({ lists: [] }));

    expect(hasLoaded).toEqual(false);
  });

  it('should provide false on load root lists failure', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = true;
    resolver.resolve().subscribe(() => (hasLoaded = false));
    actions$.next(AssembliesActions.getRootListsFailure({ error: 'error' }));

    expect(hasLoaded).toEqual(false);
  });
});
