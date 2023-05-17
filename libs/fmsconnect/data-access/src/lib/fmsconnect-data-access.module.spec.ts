import { waitForAsync, TestBed } from '@angular/core/testing';
import { FmsconnectDataAccessModule } from './fmsconnect-data-access.module';

describe('FmsconnectDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FmsconnectDataAccessModule.forRoot()],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(FmsconnectDataAccessModule).toBeDefined();
  });
});
