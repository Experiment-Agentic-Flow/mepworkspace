import { SharedMepCivicAddressModule } from './shared-mep-civic-address.module';
import { waitForAsync, TestBed } from '@angular/core/testing';

describe('SharedMepCivicAddressModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedMepCivicAddressModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedMepCivicAddressModule).toBeDefined();
  });
});
