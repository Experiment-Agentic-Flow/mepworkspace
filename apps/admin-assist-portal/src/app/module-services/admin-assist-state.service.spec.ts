import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SummaryCounters } from '../models/summary-counters.model';
import { DistributorsSummary } from '../models/distributors-summary.model';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';
import { AdminAssistStateService } from './admin-assist-state.service';
import * as AdminAssistActions from '../+state/admin-assist/admin-assist.actions';

describe('AdminAssistStateService', () => {
  let mockDistributorsSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 }
    ] as Array<SummaryCounters>
  } as DistributorsSummary;

  beforeEach(() => {
    const adminAssistFacadeStub = {
      get distributorsSummary$() {
        return of(mockDistributorsSummary);
      },
      get isLoadDistributorsSummaryFailure$() {
        return of(new AdminAssistActions.LoadDistributorsSummaryFailure({ error: 'error' }));
      },
      getDistributorsSummary: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        AdminAssistStateService,
        { provide: AdminAssistFacade, useFactory: () => adminAssistFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AdminAssistStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide the distributorsSummary from facade', () => {
    const subject = TestBed.inject(AdminAssistStateService);
    const emits = [];
    subject.distributorsSummary$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(mockDistributorsSummary);
  });

  it('should emit LoadDistributorsSummaryFailure action', () => {
    const emits = [];
    const subject = TestBed.inject(AdminAssistStateService);
    const action = new AdminAssistActions.LoadDistributorsSummaryFailure({ error: 'error' });

    subject.isLoadDistributorsSummaryFailure$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(action);
  });

  it('should call getDistributorsSummary operation from AdminAssistFacade', () => {
    const adminAssistFacade = TestBed.inject(AdminAssistFacade);
    jest.spyOn(adminAssistFacade, 'getDistributorsSummary');

    const subject = TestBed.inject(AdminAssistStateService);
    subject.getDistributorsSummary();

    expect(adminAssistFacade.getDistributorsSummary).toHaveBeenCalled();
  });
});