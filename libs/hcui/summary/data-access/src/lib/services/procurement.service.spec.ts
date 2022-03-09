import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProcurementService } from './procurement.service';
import { SummaryDataAccessConfig } from '../config/summary.config';

describe('Procurement Service', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProcurementService, { provide: SummaryDataAccessConfig, useValue: {} }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProcurementService);
    expect(subject).toBeTruthy();
  });
});
