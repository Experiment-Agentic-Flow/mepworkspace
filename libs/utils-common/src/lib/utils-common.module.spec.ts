import { async, TestBed } from '@angular/core/testing';
import { UtilsCommonModule } from './utils-common.module';

xdescribe('UtilsCommonModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [UtilsCommonModule.forRoot(null)]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(UtilsCommonModule).toBeDefined();
  });
});
