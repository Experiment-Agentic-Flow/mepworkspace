import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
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
    TypedAction<'[Assemblies] Get Root Folders Success'> | TypedAction<'[Assemblies] Get Root Folders Failure'>
  >;

  beforeEach(() => {
    actions$ = new Subject();

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.isRootFoldersLoaded$ = EMPTY;

    state = MockService(StateService);
    spyOnAllFunctions(state);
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

  [
    { isAssembliesTakeoffEnabled: true, rootFoldersLoaded: true, expected: true },
    { isAssembliesTakeoffEnabled: false, rootFoldersLoaded: false, expected: false },
    { isAssembliesTakeoffEnabled: false, rootFoldersLoaded: true, expected: false },
  ].forEach((testCase) => {
    it(`should return ${testCase.expected} if have access is ${testCase.isAssembliesTakeoffEnabled} to takeoff assemblies and loaded root folders is on ${testCase.rootFoldersLoaded}`, (done) => {
      state.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
      assembliesFacade.isRootFoldersLoaded$ = of(testCase.rootFoldersLoaded);

      resolver.resolve().subscribe((item) => {
        expect(item).toBe(testCase.expected);
        done();
      });
    });
  });

  it('should call get root folders when have access to takeoff assemblies and root folders are not loaded', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = of(false);

    resolver.resolve();

    expect(assembliesFacade.getRootFolders as jasmine.Spy).toHaveBeenCalled();
  });

  it('should provide true if root folders are loaded successful', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = false;
    resolver.resolve().subscribe(() => (hasLoaded = true));
    actions$.next(AssembliesActions.getRootFoldersSuccess({ folders: [] }));

    expect(hasLoaded).toEqual(true);
  });

  it('should provide false if root folders do not exists', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = true;
    resolver.resolve().subscribe(() => (hasLoaded = false));
    actions$.next(AssembliesActions.getRootFoldersSuccess({ folders: [] }));

    expect(hasLoaded).toEqual(false);
  });

  it('should provide false on load root folders failure', () => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = true;
    resolver.resolve().subscribe(() => (hasLoaded = false));
    actions$.next(AssembliesActions.getRootFoldersFailure({ error: 'error' }));

    expect(hasLoaded).toEqual(false);
  });
});
