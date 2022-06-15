import { TestBed } from '@angular/core/testing';

import { SystemSetupEstimateResolver } from './systemsetupestimate.resolver';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, BehaviorSubject, Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { PicklistsFacade, PicklistsLoaded, PicklistsLoadError } from '@hcworkspace/hcui/legacy/picklist/data-access';

describe('SystemSetupEstimateResolver', () => {
  let storeStub: Store<any>;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    const picklistFacadeStub: PicklistsFacade = <any>{
      loadAll() {},
      loaded$: new BehaviorSubject(false),
    };

    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() {},
      pipe() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SystemSetupEstimateResolver,
        { provide: Store, useFactory: () => storeStub },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: SystemSetupEstimateResolver = TestBed.inject(SystemSetupEstimateResolver);
    expect(service).toBeTruthy();
  });

  it('should provide true on action PicklistsLoaded', () => {
    // Arrange
    const service = TestBed.inject(SystemSetupEstimateResolver);
    const picklistFacadeStub = TestBed.inject(PicklistsFacade);
    let hasLoaded = false;
    service.resolve().subscribe(() => {
      hasLoaded = true;
    });

    // Act
    actions$.next(new PicklistsLoaded(<any>{}));
    (picklistFacadeStub.loaded$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action PicklistsLoadError', () => {
    // Arrange
    const service = TestBed.inject(SystemSetupEstimateResolver);
    let hasError = false;
    service.resolve().subscribe(
      () => {},
      () => {
        hasError = true;
      }
    );

    // Act
    actions$.next(new PicklistsLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
