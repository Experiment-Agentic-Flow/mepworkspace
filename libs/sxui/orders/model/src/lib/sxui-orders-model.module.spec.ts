import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiOrdersModelModule } from './sxui-orders-model.module';

describe('SxuiOrdersModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SxuiOrdersModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SxuiOrdersModelModule).toBeDefined();
  });
});
