import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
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
    TypedAction<'[Assemblies] Get Root Lists Success'> | TypedAction<'[Assemblies] Get Root Lists Failure'>
  >;

  beforeEach(() => {
    actions$ = new Subject();

    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.isRootListsLoaded$ = EMPTY;

    state = MockService(StateService);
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

  // [
  //   { accessCraftTableEnabled: true, rootListsLoaded: true, expected: true },
  //   { accessCraftTableEnabled: false, rootListsLoaded: false, expected: false },
  //   { accessCraftTableEnabled: false, rootListsLoaded: true, expected: false },
  // ].forEach((testCase) => {
  //   it(`should return ${testCase.expected} if have access is ${testCase.accessCraftTableEnabled} to craft table and loaded root lists is on ${testCase.rootListsLoaded}`, (done) => {
  //     state.accessCraftTableEnabled$ = of(testCase.accessCraftTableEnabled);
  //     assembliesFacade.isRootListsLoaded$ = of(testCase.rootListsLoaded);

  //     resolver.resolve().subscribe((item) => {
  //       expect(item).toBe(testCase.expected);
  //       done();
  //     });
  //   });
  // });

  // it('should call get root lists when have access to Craft Table and root lists are not loaded', () => {
  //   state.accessCraftTableEnabled$ = of(true);
  //   assembliesFacade.isRootListsLoaded$ = of(false);
  //   jest.spyOn(assembliesFacade, 'getRootLists');

  //   resolver.resolve();

  //   expect(assembliesFacade.getRootLists).toHaveBeenCalled();
  // });

  // it('should provide true on load root lists successful', () => {
  //   state.accessCraftTableEnabled$ = of(true);
  //   assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);

  //   let hasLoaded = false;
  //   resolver.resolve().subscribe(() => (hasLoaded = true));
  //   actions$.next(AssembliesActions.getRootListsSuccess({ lists: [{listName: 'name', hasItems: true, id: 'id', parentId: 'id', path: ''}] }));
  //   (assembliesFacade.isRootListsLoaded$ as BehaviorSubject<boolean>).next(true);

  //   expect(hasLoaded).toEqual(true);
  // });

  // it('should provide error on load root lists failure', () => {
  //   state.accessCraftTableEnabled$ = of(true);
  //   assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);

  //   let hasError = false;
  //   resolver.resolve().subscribe(
  //     () => {},
  //     () => {
  //       hasError = true;
  //     }
  //   );

  //   //Act
  //   actions$.next(AssembliesActions.getRootListsFailure({ error: 'error' }));

  //   // Assert
  //   expect(hasError).toEqual(true);
  // });
  
  // it('should provide error on lists empty', () => {
  //   state.accessCraftTableEnabled$ = of(true);
  //   assembliesFacade.isRootListsLoaded$ = new BehaviorSubject<boolean>(false);
  //   jest.spyOn(assembliesFacade, 'loadListsEmpty');
      
  //   let hasError = false;
  //   resolver.resolve().subscribe(
  //     () => { },
  //     () => {
  //       hasError = true;
  //     }
  //   );
      
  //   //Act
  //   actions$.next(AssembliesActions.getRootListsSuccess({ lists: [] }));
      
  //   // Assert
  //   expect(hasError).toEqual(true);
  //   expect(assembliesFacade.loadListsEmpty).toHaveBeenCalledWith();
  // });
});
