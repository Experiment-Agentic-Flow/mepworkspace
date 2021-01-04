import { async, TestBed } from '@angular/core/testing';
import { HcuiItemManagerDataAccessModule } from './hcui-item-manager-data-access.module';

describe('HcuiItemManagerDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HcuiItemManagerDataAccessModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiItemManagerDataAccessModule).toBeDefined();
  });
});
