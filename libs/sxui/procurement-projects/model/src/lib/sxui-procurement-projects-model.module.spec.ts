import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiProcurementProjectsModelModule } from './sxui-procurement-projects-model.module';

describe('SxuiProcurementProjectsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SxuiProcurementProjectsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SxuiProcurementProjectsModelModule).toBeDefined();
  });
});
