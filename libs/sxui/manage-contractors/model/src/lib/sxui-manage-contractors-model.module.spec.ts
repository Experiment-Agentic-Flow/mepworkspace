import { TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiManageContractorsModelModule } from './sxui-manage-contractors-model.module';

describe('SxuiManageContractorsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SxuiManageContractorsModelModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SxuiManageContractorsModelModule).toBeDefined();
  });
});
