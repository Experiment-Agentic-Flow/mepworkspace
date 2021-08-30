import { async, TestBed } from '@angular/core/testing';
import { HcuiProjectsDataAccessModule } from './hcui-projects-data-access.module';

describe('HcuiProjectsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiProjectsDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiProjectsDataAccessModule).toBeDefined();
  });
});
