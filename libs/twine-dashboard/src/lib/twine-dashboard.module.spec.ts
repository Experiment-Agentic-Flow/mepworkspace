import { async, TestBed } from '@angular/core/testing';
import { TwineDashboardModule } from './twine-dashboard.module';

describe('TwineDashboardModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineDashboardModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineDashboardModule).toBeDefined();
  });
});
