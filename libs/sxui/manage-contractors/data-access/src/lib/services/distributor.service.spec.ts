import { DistributorService } from './distributor.service';
import { TestBed } from '@angular/core/testing';


describe('DistributorServiceTsService', () => {
  let service: DistributorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DistributorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
