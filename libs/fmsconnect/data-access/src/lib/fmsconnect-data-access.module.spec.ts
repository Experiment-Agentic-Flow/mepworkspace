import { async, TestBed } from '@angular/core/testing';
import { FmsconnectDataAccessModule } from './fmsconnect-data-access.module';

describe('FmsconnectDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FmsconnectDataAccessModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(FmsconnectDataAccessModule).toBeDefined();
  });
});
