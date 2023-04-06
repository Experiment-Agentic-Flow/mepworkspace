import { TestBed, waitForAsync } from '@angular/core/testing';
import { FmsConnectModelModule } from './fmsconnect-model.module';

describe('FmsConnectModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FmsConnectModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(FmsConnectModelModule).toBeDefined();
  });
});
