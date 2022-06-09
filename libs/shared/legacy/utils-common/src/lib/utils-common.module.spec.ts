import { waitForAsync, TestBed } from '@angular/core/testing';
import { UtilsCommonModule } from './utils-common.module';

xdescribe('UtilsCommonModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [UtilsCommonModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(UtilsCommonModule).toBeDefined();
  });
});
