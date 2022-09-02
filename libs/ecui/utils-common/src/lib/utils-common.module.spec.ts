import { waitForAsync, TestBed } from '@angular/core/testing';
import { UtilsConfig } from './config/models/utils-config';
import { UtilsCommonModule } from './utils-common.module';

describe('UtilsCommonModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [UtilsCommonModule.forRoot(null)]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(UtilsCommonModule).toBeDefined();
    UtilsCommonModule.forRoot({} as UtilsConfig);
  });
});
