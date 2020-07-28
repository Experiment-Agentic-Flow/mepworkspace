import { TestBed, inject } from '@angular/core/testing';

import { PicklistsetupestimateResolveService } from './picklistsetupestimate-resolve.service';
import { SystemsetupResolveService } from './systemsetup-resolve.service';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { of, Observable, Subject, BehaviorSubject } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, ItemService, PicklistsFacade, PicklistsActionTypes, PicklistsLoadedForTenant, PicklistsLoadErrorForTenant } from '@hcworkspace/persist';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
let picklistSetupEstimateService: PicklistsetupestimateResolveService;
let storeStub: Store<any>;
describe('PicklistsetupestimateResolveService', () => {
  
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    const pickListsFacade: PicklistsFacade = <any>{
      loadPicklistsForTenant() { },
      loadedPicklistsForTenant$: new BehaviorSubject(false)
    };


    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        PicklistsetupestimateResolveService,
        { provide: Store, useFactory: () => storeStub },
        { provide: PicklistsFacade, useFactory: () => pickListsFacade },
        { provide: ItemService, useValue: {} },
        provideMockActions(() => actions$)
      ]
    });
    picklistSetupEstimateService = TestBed.get(PicklistsetupestimateResolveService);
  });

  it('should be created', inject([PicklistsetupestimateResolveService], (service: PicklistsetupestimateResolveService) => {
    expect(service).toBeTruthy();
  }));

  it('should provide true on action PicklistsLoadedForTenant', () => {
    // Arrange
    const picklistFacadeStub = TestBed.get(PicklistsFacade);
    let hasLoaded = false;
    picklistSetupEstimateService.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new PicklistsLoadedForTenant(<any>{}));
    picklistFacadeStub.loadedPicklistsForTenant$.next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action PicklistsLoadErrorForTenant', () => {
    // Arrange
    let hasError = false;
    picklistSetupEstimateService.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new PicklistsLoadErrorForTenant(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
