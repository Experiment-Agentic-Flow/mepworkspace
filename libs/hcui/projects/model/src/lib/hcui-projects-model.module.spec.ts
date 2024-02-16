import { TestBed } from '@angular/core/testing';
import { HcuiProjectsModelModule } from './hcui-projects-model.module';

describe('HcuiProjectsModelModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiProjectsModelModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiProjectsModelModule).toBeDefined();
  });
});
