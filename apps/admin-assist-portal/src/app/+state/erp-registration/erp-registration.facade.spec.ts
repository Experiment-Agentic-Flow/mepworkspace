import { EMPTY, ReplaySubject } from 'rxjs';
import * as ErpRegistrationActions from './erp-registration.actions';
import { TestBed } from '@angular/core/testing';
import { ErpRegistrationFacade } from './erp-registration.facade';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { LoadDistributorErpRegistration } from './erp-registration.actions';
import { erpRegistrationQuery } from './erp-registration.selector';

describe('ErpRegistrationFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject();

    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [ErpRegistrationFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  it(`should dispatch 'LoadDistributorErpRegistration' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(ErpRegistrationFacade);
    component.getDistributorErpRegistration('fake-id');
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadDistributorErpRegistration('fake-id'));
  });

  it('should provide the distributorErpRegistration object from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === erpRegistrationQuery.getDistributorErpRegistration ? hot('a', { a: 'fake response' }) : hot('-')
      );

    const component = TestBed.inject(ErpRegistrationFacade);
    expect(component.distributorErpRegistration$).toBeObservable(hot('a', { a: 'fake response' }));
  });

  it('should capture load distributor erp registration failure action', () => {
    const subject = TestBed.inject(ErpRegistrationFacade);
    const emits = [];
    subject.isLoadDistributorErpRegistrationFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new ErpRegistrationActions.LoadDistributorErpRegistrationFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new ErpRegistrationActions.LoadDistributorErpRegistrationFailure({ error: 'error' }));
  });
});
