import { ReportsStateService } from './reports-state.service';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';

describe('ReportsStateService', () => {
  let service: ReportsStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ReportsStateService,
      ],
    });
    service = TestBed.inject(ReportsStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have environmentType set to environment.type', () => {
    expect(service.environmentType).toEqual(environment.type);
  });

});
