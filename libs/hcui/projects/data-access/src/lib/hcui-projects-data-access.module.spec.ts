import { TestBed, waitForAsync } from '@angular/core/testing';
import { HcuiProjectsDataAccessModule } from './hcui-projects-data-access.module';

describe('HcuiProjectsDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProjectsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiProjectsDataAccessModule).toBeDefined();
  });
});
