import { TestBed } from '@angular/core/testing';

import { TakeoffResolverService } from './takeoff-resolver.service';
import { of } from 'rxjs';
import { ActivatedRouteSnapshot } from '@angular/router';

import { PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { StateService } from '@hcworkspace/hcui/legacy/takeoff/data-access';

describe('TakeoffResolverService', () => {
  let service: TakeoffResolverService;

  beforeEach(() => {
    const picklistsFacadeStub: PicklistsFacade = <any>{
      loadFlatSystems() {},
      loadedFlatSystems$: of(),
    };
    const takeoffStateService: StateService = <any>{
      hideSystems$: of(false),
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffResolverService,
        { provide: PicklistsFacade, useFactory: () => picklistsFacadeStub },
        { provide: StateService, useFactory: () => takeoffStateService },
      ],
    });

    service = TestBed.inject(TakeoffResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load flat systems when hideSystems$ is false', () => {
    const picklistsFacade = TestBed.inject(PicklistsFacade);
    const loadFlatSystemsSpy = spyOn(picklistsFacade, 'loadFlatSystems');

    const route: ActivatedRouteSnapshot = <any>{};

    service.resolve(route, <any>{});
    expect(loadFlatSystemsSpy).toHaveBeenCalled();
  });

  it('should not load flat systems when hideSystems$ is true', () => {
    const picklistsFacade = TestBed.inject(PicklistsFacade);
    const loadFlatSystemsSpy = spyOn(picklistsFacade, 'loadFlatSystems');
    const takeoffStateService = TestBed.inject(StateService);
    takeoffStateService.hideSystems$ = of(true);

    const route: ActivatedRouteSnapshot = <any>{};

    service.resolve(route, <any>{});
    expect(loadFlatSystemsSpy).not.toHaveBeenCalled();
  });
});
