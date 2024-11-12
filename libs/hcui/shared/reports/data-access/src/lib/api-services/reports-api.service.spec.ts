import { TestBed } from '@angular/core/testing';

import { ReportsApiService } from './reports-api.service';
import { ReportsFacade } from '../+state/reports.facade';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

describe('ReportsApiService', () => {
  let service: ReportsApiService;
  let reportsFacade: ReportsFacade;

  beforeEach(() => {
    reportsFacade = MockService(ReportsFacade, {
      closeoutFinalPrice$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        ReportsApiService,
        { provide: ReportsFacade, useValue: reportsFacade,},
      ],
    });
    service = TestBed.inject(ReportsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call setCloseoutFinalPrice', () => {
    const spy = jest.spyOn(reportsFacade, 'setCloseoutFinalPrice');
    
    service.setCloseoutFinalPrice(10);

    expect(spy).toHaveBeenCalledWith(10);
  });
});
