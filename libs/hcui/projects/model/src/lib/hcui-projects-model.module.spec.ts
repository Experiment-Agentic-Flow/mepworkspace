import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiProjectsModelModule } from './hcui-projects-model.module';

describe('HcuiProjectsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProjectsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiProjectsModelModule).toBeDefined();
  });
});
