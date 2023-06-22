import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { AssembliesTakeoffResolver } from './assemblies-takeoff.resolver';

describe('AssembliesTakeoffResolver', () => {
  let resolver: AssembliesTakeoffResolver;
  let assembliesFacade: AssembliesFacade;
  let state: StateService;

  beforeEach(() => {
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
      ],
    });
    resolver = TestBed.inject(AssembliesTakeoffResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  [
    { isAssembliesTakeoffEnabled: true, rootFoldersLoaded: true },
    { isAssembliesTakeoffEnabled: false, rootFoldersLoaded: false },
    { isAssembliesTakeoffEnabled: false, rootFoldersLoaded: true },    
  ].forEach((testCase) => {
    it(`should return true if have access is ${testCase.isAssembliesTakeoffEnabled} to takeoff assemblies and loaded root folders is on ${testCase.rootFoldersLoaded}`, (done) => {
      state.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
      assembliesFacade.isRootFoldersLoaded$ = of(testCase.rootFoldersLoaded);

      resolver.resolve().subscribe((item) => {
        expect(item).toBe(true);
        done();
      });
    });
  });

  it('should call get root folders when have access to takeoff assemblies and root folders are not loaded and return true', (done) => {
    state.isAssembliesTakeoffEnabled$ = of(true);
    assembliesFacade.isRootFoldersLoaded$ = of(false);
    
    resolver.resolve().subscribe((item) => {
      expect(item).toBe(true);
      done();
    });
    expect(assembliesFacade.getRootFolders as jasmine.Spy).toHaveBeenCalled();
  });
});
