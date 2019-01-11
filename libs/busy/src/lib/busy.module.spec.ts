import { async, TestBed } from '@angular/core/testing';
import { BusyModule } from './busy.module';

describe('BusyModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [BusyModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(BusyModule).toBeDefined();
  });
});
