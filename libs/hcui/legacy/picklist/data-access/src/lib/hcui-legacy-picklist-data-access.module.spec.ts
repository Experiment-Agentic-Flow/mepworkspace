import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiLegacyPicklistDataAccessModule } from './hcui-legacy-picklist-data-access.module';

describe('HcuiLegacyPicklistDataAccessModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyPicklistDataAccessModule.forRoot(<any>{})],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyPicklistDataAccessModule).toBeDefined();
  });
});
