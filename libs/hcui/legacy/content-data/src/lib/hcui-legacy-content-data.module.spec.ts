import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiLegacyContentDataModule } from './hcui-legacy-content-data.module';

describe('HcuiLegacyContentDataModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyContentDataModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyContentDataModule).toBeDefined();
  });
});
