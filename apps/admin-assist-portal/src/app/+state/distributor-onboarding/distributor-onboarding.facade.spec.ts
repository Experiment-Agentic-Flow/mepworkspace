import { TestBed } from '@angular/core/testing';
import { EMPTY, ReplaySubject } from 'rxjs';
import { DistributorOnboardingFacade } from './distributor-onboarding.facade';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler } from 'jasmine-marbles';
import {
  CreateIntegration,
  CreateIntegrationFailure,
  CreateIntegrationSuccess,
  OpenCreateIntegrationModal,
} from './distributor-onboarding.actions';
import { IntegrationCreated } from '../../models/distributor-onboarding-service/responses/integration-created.model';

describe('DistributorOnboardingFacade', () => {
  let actions$: ReplaySubject<any>;

  const mockIntegrationCreated = {
    integrationId: '12345',
  } as IntegrationCreated;

  beforeEach(() => {
    actions$ = new ReplaySubject();
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [
        DistributorOnboardingFacade,
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it(`should dispatch 'OpenCreateIntegrationModal' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.openCreateIntegrationModal(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new OpenCreateIntegrationModal(undefined));
  });

  it(`should dispatch 'CreateIntegration' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.createIntegration(undefined);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new CreateIntegration(undefined));
  });

  it('should capture the open modal action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [];
    subject.openCreateIntegrationModal$.subscribe((event) => emits.push(event));

    actions$.next(new OpenCreateIntegrationModal(undefined));

    expect(emits[0]).toEqual(new OpenCreateIntegrationModal(undefined));
  });

  it('should capture create integration failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [];
    subject.isCreateIntegrationFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new CreateIntegrationFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new CreateIntegrationFailure({ error: 'error' }));
  });

  it('should capture create integration success action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [];
    subject.isCreateIntegrationSuccess$.subscribe((success) => emits.push(success));

    actions$.next(new CreateIntegrationSuccess(mockIntegrationCreated));

    expect(emits[0]).toEqual(new CreateIntegrationSuccess(mockIntegrationCreated));
  });
});
