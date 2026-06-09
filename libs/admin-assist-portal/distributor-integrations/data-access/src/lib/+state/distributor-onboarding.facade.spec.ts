import { EMPTY, ReplaySubject } from "rxjs";
import * as DistributorOnboardingActions from './distributor-onboarding.actions';
import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { provideMockActions } from "@ngrx/effects/testing";
import { DistributorOnboardingFacade } from "./distributor-onboarding.facade";
import { GenerateIntegrationsReport, LoadIntegrations } from "./distributor-onboarding.actions";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { distributorOnboardingQuery } from "./distributor-onboarding.selectors";

describe('Distributor Onboarding Facade', () => {
  let actions$: ReplaySubject<any>;

  let mockReports = [
    {
      distributorName: 'Test Distributor 1',
      distributorId: '123',
      tsDistributorId: 123,
      integrationType: 'Type A',
      currentStage: 'Completed',
      totalActiveTime: 120,
      totalHoldTime: 30,
      totalElapsedTime: 150,
      lastUpdateBy: 'Admin User',
      isOnHold: false
    } as Report,
    {
      distributorName: 'Test Distributor 2',
      distributorId: '456',
      tsDistributorId: 456,
      integrationType: 'Type B',
      currentStage: 'In Progress',
      totalActiveTime: 100,
      totalHoldTime: 20,
      totalElapsedTime: 120,
      lastUpdateBy: 'Admin User',
      isOnHold: true
    } as Report
  ] as Array<Report>;

  beforeEach(() => {
    actions$ = new ReplaySubject();

    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [DistributorOnboardingFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  it(`should dispatch 'LoadIntegrations' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.getIntegrations();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new LoadIntegrations());
  });

  it(`should dispatch 'GenerateIntegrationsReport' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(DistributorOnboardingFacade);
    component.generateIntegrationsReport(undefined as any);
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new GenerateIntegrationsReport(undefined as any));
  });

  it('should provide integrations from the store session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === distributorOnboardingQuery.getIntegrations ? hot('a', { a: 'integrations' }) : hot('-')
      );

    const component = TestBed.inject(DistributorOnboardingFacade);
    expect(component.integrations$).toBeObservable(hot('a', { a: 'integrations' }));
  });

  it('should capture integrations report array from action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.integrationsReport$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.GenerateIntegrationsReportSuccess({ report: mockReports }));

    expect(emits[0]).toEqual({ report: mockReports });
  });

  it('should capture load integrations failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isLoadIntegrationsFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.LoadIntegrationsFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.LoadIntegrationsFailure({ error: 'error' }));
  });

  it('should capture generate integrations report failure action', () => {
    const subject = TestBed.inject(DistributorOnboardingFacade);
    const emits = [] as any[];
    subject.isGenerateIntegrationsReportFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new DistributorOnboardingActions.GenerateIntegrationsReportFailure({ error: 'error' }));

    expect(emits[0]).toEqual(new DistributorOnboardingActions.GenerateIntegrationsReportFailure({ error: 'error' }));
  });
});