import { TestBed } from "@angular/core/testing";
import { AssembliesActions, AssembliesFacade } from "@hcworkspace/shared/estimating/custom-assemblies/data-access";
import { MockService } from "ng-mocks";
import { of, Subject } from "rxjs";
import { provideMockActions } from '@ngrx/effects/testing';
import { AssemblyItemsResolverService } from "./assembly-items-resolver.service"
import { Assembly } from '@hcworkspace/shared/estimating/custom-assemblies/model';

import { HttpClientTestingModule } from "@angular/common/http/testing";
import { Store } from "@ngrx/store";
import { StateService as ProjecFeatureStateServiceInterface } from '../application-services/state.service';

describe('AssemblyItemsResolverService', () =>{
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = <any>{
    loadAssemblyItems() {}
  };

  const selectedAssembly: Assembly = {
    id: "10",
    assemblyDescription: "10",
    assetName: "10",
    createdDate: "10",
    createdBy: "10",
    modifiedDate: "10",
    modifiedBy: "10",
    path: "10"
  }

  beforeEach(() =>{
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyItemsResolverService,
        {
          provide: ProjecFeatureStateServiceInterface,
          useFactory: () => MockService(ProjecFeatureStateServiceInterface),
        },
        { provide: Store, useFactory: () => storeStub },
        { provide: AssembliesFacade, useFactory: () => MockService(AssembliesFacade, projectsFacadeStub) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: AssemblyItemsResolverService = TestBed.inject(AssemblyItemsResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadAssemblyItems on the projects facade', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    assembliesFacade.selectedAssembly$ = of(selectedAssembly);
    const loadAssemblyItemsSpy = spyOn(assembliesFacade, 'loadAssemblyItems');

    const emits = [];
    const service = TestBed.inject(AssemblyItemsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(loadAssemblyItemsSpy).toHaveBeenCalledWith("10");
  });

  it('should not call loadAssemblyItems on the projects facade when selectedAssembly$ is null', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    assembliesFacade.selectedAssembly$ = of(null);
    const loadAssemblyItemsSpy = spyOn(assembliesFacade, 'loadAssemblyItems');

    const emits = [];
    const service = TestBed.inject(AssemblyItemsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(loadAssemblyItemsSpy).not.toHaveBeenCalled();
  });

  it('should emit true when assembly items are loaded succesfuly', () => {
    const service = TestBed.inject(AssemblyItemsResolverService);
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    assembliesFacade.selectedAssembly$ = of(selectedAssembly);
    
    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    actions$.next(AssembliesActions.loadAssemblyItemsSuccess);

    expect(emits[0]).toEqual(true);
	});

  it('should emit false when assembly items are not loaded succesfuly', () => {
    const service = TestBed.inject(AssemblyItemsResolverService);
    const assembliesFacade = TestBed.inject(AssembliesFacade);

    assembliesFacade.selectedAssembly$ = of(selectedAssembly);
    
    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    actions$.next(AssembliesActions.loadAssemblyItemsFailure);

    expect(emits[0]).toEqual(false);
	});
});