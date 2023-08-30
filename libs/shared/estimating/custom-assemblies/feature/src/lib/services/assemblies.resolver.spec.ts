import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesResolver } from './assemblies.resolver';
import { MockService } from 'ng-mocks';
import { provideMockActions } from '@ngrx/effects/testing';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TypedAction } from '@ngrx/store/src/models';

describe('AssembliesResolver', () => {
  let resolver: AssembliesResolver;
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
    state.accessCraftTableEnabled$ = EMPTY;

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
    resolver = TestBed.inject(AssembliesResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  [
    { accessCraftTableEnabled: true, rootFoldersLoaded: true, expected: true },
    { accessCraftTableEnabled: false, rootFoldersLoaded: false, expected: false },
    { accessCraftTableEnabled: false, rootFoldersLoaded: true, expected: false },
  ].forEach((testCase) => {
    it(`should return ${testCase.expected} if have access is ${testCase.accessCraftTableEnabled} to craft table and loaded root folders is on ${testCase.rootFoldersLoaded}`, (done) => {
      state.accessCraftTableEnabled$ = of(testCase.accessCraftTableEnabled);
      assembliesFacade.isRootFoldersLoaded$ = of(testCase.rootFoldersLoaded);

      resolver.resolve().subscribe((item) => {
        expect(item).toBe(testCase.expected);
        done();
      });
    });
  });

  it('should call get root folders when have access to Craft Table and root folders are not loaded', () => {
    state.accessCraftTableEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = of(false);

    resolver.resolve();

    expect(assembliesFacade.getRootFolders as jasmine.Spy).toHaveBeenCalled();
  });

  it('should provide true on load root folders successful', () => {
    state.accessCraftTableEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);

    let hasLoaded = false;
    resolver.resolve().subscribe(() => (hasLoaded = true));
    actions$.next(AssembliesActions.getRootFoldersSuccess({ folders: [{folderName: 'name', hasItems: true, id: 'id', parentId: 'id', path: ''}] }));
    (assembliesFacade.isRootFoldersLoaded$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load root folders failure', () => {
    state.accessCraftTableEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);

    let hasError = false;
    resolver.resolve().subscribe(
      () => {},
      () => {
        hasError = true;
      }
    );

    //Act
    actions$.next(AssembliesActions.getRootFoldersFailure({ error: 'error' }));

    // Assert
    expect(hasError).toEqual(true);
  });
  
  [undefined, []].forEach(folders => {
    it('should provide error on folders empty', () => {
      state.accessCraftTableEnabled$ = of(true);
      assembliesFacade.isRootFoldersLoaded$ = new BehaviorSubject<boolean>(false);
      
      let hasError = false;
      resolver.resolve().subscribe(
      () => {},
      () => {
        hasError = true;
      }
      );
      
      //Act
      actions$.next(AssembliesActions.getRootFoldersSuccess({ folders }));
      
      // Assert
      expect(hasError).toEqual(true);
      expect(assembliesFacade.loadFoldersEmpty).toHaveBeenCalledWith();
    });
  })
});
