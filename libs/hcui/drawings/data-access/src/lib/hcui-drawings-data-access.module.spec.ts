import { async, TestBed } from '@angular/core/testing';
import { HcuiDrawingsDataAccessModule } from './hcui-drawings-data-access.module';

describe('HcuiDrawingsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiDrawingsDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiDrawingsDataAccessModule).toBeDefined();
  });
});
