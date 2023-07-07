import { RelationshipManagerService } from './relationship-manager.service';
import { TestBed } from '@angular/core/testing';


describe('DistributorService', () => {
  let service: RelationshipManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RelationshipManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
